"""Local HTTP server launcher for the SEMT20003 Methods of AI Study Hub."""

from __future__ import annotations

import argparse
import functools
import http.server
import json
import mimetypes
import os
import queue
import socketserver
import subprocess
import sys
import threading
import webbrowser

HOST = "127.0.0.1"
START_PORT = 8000
MAX_PORT = 8020
MAX_BODY_BYTES = 2_000_000
SESSION_TIMEOUT_SECONDS = 30
ISOLATED_TIMEOUT_SECONDS = 15
REPO_ROOT = os.path.dirname(os.path.abspath(__file__))
RUNNER_SCRIPT = os.path.join(REPO_ROOT, "study_hub", "py_runner.py")
NO_STORE_EXTENSIONS = (".js", ".css", ".html")

sys.path.insert(0, os.path.join(REPO_ROOT, "study_hub"))
import py_runner  # noqa: E402


class SessionProcess:
    """Long-lived child Python process for a persistent notebook session."""

    def __init__(self) -> None:
        self.lock = threading.Lock()
        self._proc: subprocess.Popen[str] | None = None
        self._line_queue: queue.Queue[str | None] = queue.Queue()
        self._closed = False

    @staticmethod
    def _read_stdout(proc: subprocess.Popen[str], out_queue: queue.Queue[str | None]) -> None:
        assert proc.stdout is not None
        try:
            for line in iter(proc.stdout.readline, ""):
                out_queue.put(line)
        finally:
            out_queue.put(None)

    @staticmethod
    def _drain_stderr(proc: subprocess.Popen[str]) -> None:
        assert proc.stderr is not None
        try:
            while proc.stderr.read(4096):
                pass
        except OSError:
            pass

    def _start(self) -> None:
        self._line_queue = queue.Queue()
        proc = subprocess.Popen(
            [sys.executable, RUNNER_SCRIPT, "--session"],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            cwd=REPO_ROOT,
            bufsize=1,
        )
        self._proc = proc
        threading.Thread(target=self._read_stdout, args=(proc, self._line_queue), daemon=True).start()
        threading.Thread(target=self._drain_stderr, args=(proc,), daemon=True).start()

    def _kill_proc(self) -> None:
        proc = self._proc
        self._proc = None
        if proc is not None:
            try:
                if proc.poll() is None:
                    proc.kill()
                proc.wait(timeout=2)
            except Exception:
                pass

    def kill(self) -> None:
        self._closed = True
        self._kill_proc()

    def run(self, code: str, timeout: float = SESSION_TIMEOUT_SECONDS) -> dict:
        with self.lock:
            if self._closed:
                return {
                    "ok": False,
                    "stdout": "",
                    "stderr": "Kernel was reset.",
                    "images": [],
                    "durationMs": 0,
                    "engine": py_runner.ensure_torch_available(),
                }

            if self._proc is None or self._proc.poll() is not None:
                self._start()

            payload = json.dumps({"code": code}) + "\n"
            try:
                assert self._proc is not None and self._proc.stdin is not None
                self._proc.stdin.write(payload)
                self._proc.stdin.flush()
            except OSError:
                self._kill_proc()
                if self._closed:
                    return {
                        "ok": False,
                        "stdout": "",
                        "stderr": "Kernel was reset.",
                        "images": [],
                        "durationMs": 0,
                        "engine": py_runner.ensure_torch_available(),
                    }
                self._start()
                assert self._proc is not None and self._proc.stdin is not None
                self._proc.stdin.write(payload)
                self._proc.stdin.flush()

            try:
                line = self._line_queue.get(timeout=timeout)
            except queue.Empty:
                self._kill_proc()
                if not self._closed:
                    self._start()
                return {
                    "ok": False,
                    "stdout": "",
                    "stderr": "TimeoutError: cell exceeded 30s; kernel restarted",
                    "images": [],
                    "durationMs": int(timeout * 1000),
                    "engine": py_runner.ensure_torch_available(),
                }

            if line is None:
                rc = self._proc.poll() if self._proc is not None else None
                self._kill_proc()
                if self._closed:
                    return {
                        "ok": False,
                        "stdout": "",
                        "stderr": "Kernel was reset.",
                        "images": [],
                        "durationMs": 0,
                        "engine": py_runner.ensure_torch_available(),
                    }
                return {
                    "ok": False,
                    "stdout": "",
                    "stderr": f"Kernel process exited unexpectedly (code {rc}).",
                    "images": [],
                    "durationMs": 0,
                    "engine": py_runner.ensure_torch_available(),
                }

            return json.loads(line)


SESSION_LOCK = threading.Lock()
SESSIONS: dict[str, SessionProcess] = {}

mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("text/css", ".css")


class StudyHubHandler(http.server.SimpleHTTPRequestHandler):
    """HTTP request handler serving repo root with explicit MIME types and no-store headers."""

    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript",
        ".css": "text/css",
        ".html": "text/html",
        ".json": "application/json",
        ".svg": "image/svg+xml",
    }

    def end_headers(self) -> None:
        clean_path = self.path.split("?", 1)[0].split("#", 1)[0].lower()
        if clean_path.endswith(NO_STORE_EXTENSIONS) or clean_path.endswith("/"):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _validate_api_request(self) -> bool:
        """Enforce Host, Origin, and JSON Content-Type checks against cross-site/DNS-rebinding requests."""
        port = self.server.server_address[1]
        allowed_hosts = {f"127.0.0.1:{port}", f"localhost:{port}"}
        host = (self.headers.get("Host") or "").strip().lower()
        if host not in allowed_hosts:
            self._send_json(403, {"ok": False, "stderr": "Forbidden: invalid Host header."})
            return False

        origin = self.headers.get("Origin")
        if origin is not None:
            allowed_origins = {f"http://127.0.0.1:{port}", f"http://localhost:{port}"}
            if origin.strip().lower() not in allowed_origins:
                self._send_json(403, {"ok": False, "stderr": "Forbidden: invalid Origin header."})
                return False

        ctype = (self.headers.get("Content-Type") or "").strip().lower()
        media_type = ctype.split(";", 1)[0].strip()
        if media_type != "application/json":
            self._send_json(403, {"ok": False, "stderr": "Forbidden: Content-Type must be application/json."})
            return False

        return True

    def do_POST(self) -> None:
        clean_path = self.path.split("?", 1)[0]
        if clean_path in ("/api/run-python", "/api/reset-kernel"):
            if not self._validate_api_request():
                return

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length < 0:
            self._send_json(400, {"ok": False, "stderr": "Invalid Content-Length."})
            return
        if length > MAX_BODY_BYTES:
            self._send_json(413, {"ok": False, "stderr": "Request body exceeds 2 MB limit."})
            return

        raw = self.rfile.read(length).decode("utf-8", errors="replace")
        try:
            data = json.loads(raw) if raw.strip() else {}
        except json.JSONDecodeError:
            self._send_json(400, {"ok": False, "stderr": "Invalid JSON body."})
            return

        if clean_path == "/api/reset-kernel":
            sid = str(data.get("sessionId") or "").strip()
            session = None
            with SESSION_LOCK:
                if sid and sid in SESSIONS:
                    session = SESSIONS.pop(sid)
            if session is not None:
                session.kill()
            self._send_json(200, {"ok": True, "sessionId": sid})
            return

        if clean_path == "/api/run-python":
            code = str(data.get("code") or "")
            sid = str(data.get("sessionId") or "").strip()
            if not code.strip():
                self._send_json(200, {
                    "ok": True, "stdout": "", "stderr": "",
                    "images": [], "durationMs": 0,
                    "engine": py_runner.ensure_torch_available(),
                })
                return

            if sid:
                with SESSION_LOCK:
                    session = SESSIONS.get(sid)
                    if session is None:
                        session = SessionProcess()
                        SESSIONS[sid] = session
                res = session.run(code, timeout=SESSION_TIMEOUT_SECONDS)
                self._send_json(200, res)
                return

            try:
                proc = subprocess.run(
                    [sys.executable, RUNNER_SCRIPT],
                    input=json.dumps({"code": code}),
                    capture_output=True,
                    text=True,
                    timeout=ISOLATED_TIMEOUT_SECONDS,
                    cwd=REPO_ROOT,
                )
                if proc.returncode == 0 and proc.stdout.strip():
                    self._send_json(200, json.loads(proc.stdout))
                else:
                    self._send_json(200, {
                        "ok": False,
                        "stdout": proc.stdout,
                        "stderr": proc.stderr or f"Process exited with code {proc.returncode}",
                        "images": [],
                        "durationMs": 0,
                        "engine": py_runner.ensure_torch_available(),
                    })
            except subprocess.TimeoutExpired:
                self._send_json(200, {
                    "ok": False,
                    "stdout": "",
                    "stderr": "TimeoutError: Cell execution exceeded 15 seconds.",
                    "images": [],
                    "durationMs": 15000,
                    "engine": py_runner.ensure_torch_available(),
                })
            return

        self._send_json(404, {"ok": False, "stderr": f"Unknown API endpoint: {clean_path}"})


class ReusableThreadingTCPServer(socketserver.ThreadingTCPServer):
    """Multi-threaded TCP server with address reuse and daemon worker threads."""

    allow_reuse_address = True
    daemon_threads = True


def bind_server(host: str, start_port: int, max_port: int) -> tuple[ReusableThreadingTCPServer, int]:
    """Bind to the first available port in [start_port, max_port]."""
    handler = functools.partial(StudyHubHandler, directory=REPO_ROOT)
    last_error: OSError | None = None
    for port in range(start_port, max_port + 1):
        try:
            server = ReusableThreadingTCPServer((host, port), handler)
            return server, port
        except OSError as exc:
            last_error = exc
    raise RuntimeError(
        f"Could not bind to {host} on any port from {start_port} to {max_port}: {last_error}"
    )


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Serve the SEMT20003 Methods of AI Study Hub locally."
    )
    parser.add_argument(
        "--no-browser",
        action="store_true",
        help="Do not automatically open the Study Hub in a web browser.",
    )
    parser.add_argument(
        "--port",
        type=int,
        default=None,
        help="Bind strictly to a specific port instead of scanning 8000-8020.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    if args.port is not None:
        server, port = bind_server(HOST, args.port, args.port)
    else:
        server, port = bind_server(HOST, START_PORT, MAX_PORT)
    url = f"http://{HOST}:{port}/study_hub/"

    print(f"Serving {REPO_ROOT}")
    print(f"Study Hub URL: {url}")
    print("Press Ctrl+C to stop.")

    if not args.no_browser:
        threading.Timer(0.4, lambda: webbrowser.open(url)).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down Study Hub server.")
    finally:
        with SESSION_LOCK:
            sessions = list(SESSIONS.values())
            SESSIONS.clear()
        for session in sessions:
            session.kill()
        server.server_close()


if __name__ == "__main__":
    main()
