"""Local Python/PyTorch execution helper for the SEMT20003 Study Hub."""

from __future__ import annotations

import base64
import contextlib
import io
import json
import os
import sys
import time
import traceback

SHIM_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "py_shims")


def ensure_torch_available() -> str:
    """Return engine label; add pure-NumPy torch shim if PyTorch is not installed."""
    py_ver = sys.version.split()[0]
    try:
        import torch  # type: ignore
        ver = getattr(torch, "__version__", "")
        if ver:
            return f"Python {py_ver} + PyTorch {ver}"
        return f"Python {py_ver} + NumPy PyTorch-Compat"
    except ImportError:
        if SHIM_DIR not in sys.path:
            sys.path.insert(0, SHIM_DIR)
        return f"Python {py_ver} + NumPy PyTorch-Compat"


def execute_code(code: str, namespace: dict | None = None) -> dict:
    """Execute Python code, capturing stdout, stderr, and matplotlib PNG figures."""
    engine = ensure_torch_available()
    ns = namespace if namespace is not None else {"__name__": "__main__"}

    plt = None
    try:
        import matplotlib
        matplotlib.use("Agg", force=True)
        import matplotlib.pyplot as _plt
        plt = _plt
        plt.close("all")
    except Exception:
        plt = None

    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()
    images: list[str] = []
    ok = True
    t0 = time.perf_counter()

    try:
        compiled = compile(code, "<study_hub_cell>", "exec")
        with contextlib.redirect_stdout(stdout_buf), contextlib.redirect_stderr(stderr_buf):
            exec(compiled, ns)
    except BaseException as exc:
        if isinstance(exc, KeyboardInterrupt):
            raise
        ok = False
        tb = traceback.format_exc()
        stderr_buf.write(tb)
    finally:
        if plt is not None:
            try:
                for fignum in plt.get_fignums():
                    fig = plt.figure(fignum)
                    img_buf = io.BytesIO()
                    fig.savefig(img_buf, format="png", bbox_inches="tight", dpi=120)
                    images.append(base64.b64encode(img_buf.getvalue()).decode("ascii"))
                plt.close("all")
            except Exception:
                pass

    duration_ms = int(round((time.perf_counter() - t0) * 1000))
    return {
        "ok": ok,
        "stdout": stdout_buf.getvalue(),
        "stderr": stderr_buf.getvalue(),
        "images": images,
        "durationMs": duration_ms,
        "engine": engine,
    }


def run_session_loop() -> None:
    """Run a persistent REPL loop reading JSON-line requests from stdin."""
    protocol_out = sys.stdout
    sys.stdout = sys.stderr
    ns: dict = {"__name__": "__main__"}
    while True:
        line = sys.stdin.readline()
        if not line:
            break
        stripped = line.strip()
        if not stripped:
            continue
        try:
            payload = json.loads(stripped)
        except json.JSONDecodeError as exc:
            res = {
                "ok": False,
                "stdout": "",
                "stderr": f"Invalid JSON request: {exc}",
                "images": [],
                "durationMs": 0,
                "engine": ensure_torch_available(),
            }
        else:
            res = execute_code(str(payload.get("code", "")), namespace=ns)
        protocol_out.write(json.dumps(res) + "\n")
        protocol_out.flush()


if __name__ == "__main__":
    if "--session" in sys.argv[1:]:
        run_session_loop()
    else:
        raw = sys.stdin.read()
        payload = json.loads(raw) if raw.strip() else {}
        res = execute_code(str(payload.get("code", "")))
        sys.stdout.write(json.dumps(res))
