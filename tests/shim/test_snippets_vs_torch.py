"""Parity tests: run every Python/PyTorch snippet in study_hub/data and study_notes under real PyTorch and the shim."""

from __future__ import annotations

import json
import os
import pathlib
import re
import subprocess
import sys
import pytest

REPO_ROOT = pathlib.Path(__file__).resolve().parents[2]
SHIM_DIR = str(REPO_ROOT / "study_hub" / "py_shims")
DATA_FILES = [
    REPO_ROOT / "study_hub" / "data" / "days_1_to_5.js",
    REPO_ROOT / "study_hub" / "data" / "days_6_to_10.js",
]
NOTES_DIR = REPO_ROOT / "study_notes"

pytest.importorskip("torch")


def _decode_js_string(text: str, start_idx: int) -> tuple[str, int]:
    """Decode a JS string literal starting at start_idx ('\"', \"'\", or '`')."""
    quote = text[start_idx]
    i = start_idx + 1
    n = len(text)
    if quote == '"':
        # Scan to unescaped closing quote and use json.loads
        while i < n:
            ch = text[i]
            if ch == "\\":
                i += 2
                continue
            if ch == '"':
                raw = text[start_idx : i + 1]
                return json.loads(raw), i + 1
            i += 1
        raise ValueError(f"Unterminated double-quoted string at {start_idx}")
    elif quote in ("'", "`"):
        chars: list[str] = []
        escapes = {"n": "\n", "r": "\r", "t": "\t", "\\": "\\", "'": "'", '"': '"', "`": "`"}
        while i < n:
            ch = text[i]
            if ch == "\\":
                i += 1
                if i < n:
                    chars.append(escapes.get(text[i], text[i]))
                    i += 1
                continue
            if ch == quote:
                return "".join(chars), i + 1
            chars.append(ch)
            i += 1
        raise ValueError(f"Unterminated {quote} string at {start_idx}")
    raise ValueError(f"Expected quote at {start_idx}, got {quote!r}")


def _extract_js_snippets(path: pathlib.Path) -> list[tuple[str, str]]:
    """Extract (label, code) for codeExamples[].code, starterCode, and solutionCode."""
    text = path.read_text(encoding="utf-8")
    snippets: list[tuple[str, str]] = []
    # Match starterCode:, solutionCode:, or code: (inside codeExamples)
    pattern = re.compile(r"\b(starterCode|solutionCode|code)\s*:\s*([\"'`])")
    counts: dict[str, int] = {}
    for m in pattern.finditer(text):
        key = m.group(1)
        quote_pos = m.start(2)
        code, _ = _decode_js_string(text, quote_pos)
        counts[key] = counts.get(key, 0) + 1
        snippets.append((f"{path.name}:{key}#{counts[key]}", code))
    return snippets


def _extract_md_snippets() -> list[tuple[str, str]]:
    """Extract every ```python fenced block from study_notes/*.md."""
    snippets: list[tuple[str, str]] = []
    pattern = re.compile(r"```python\s*\r?\n(.*?)```", re.DOTALL)
    for md_path in sorted(NOTES_DIR.glob("*.md")):
        text = md_path.read_text(encoding="utf-8")
        for idx, m in enumerate(pattern.finditer(text), start=1):
            snippets.append((f"{md_path.name}:block#{idx}", m.group(1)))
    return snippets


def _collect_all_snippets() -> list[tuple[str, str]]:
    items: list[tuple[str, str]] = []
    for p in DATA_FILES:
        items.extend(_extract_js_snippets(p))
    items.extend(_extract_md_snippets())
    return items


ALL_SNIPPETS = _collect_all_snippets()


_WORKER_SCRIPT = """
import contextlib, io, json, sys
if sys.argv[1] == "shim":
    sys.path.insert(0, sys.argv[2])
try:
    import matplotlib
    matplotlib.use("Agg", force=True)
except Exception:
    pass
import torch  # noqa: E402

for raw in sys.stdin:
    raw = raw.strip()
    if not raw:
        continue
    code = json.loads(raw)["code"]
    stdout_buf = io.StringIO()
    ok = True
    exc_type = None
    exc_msg = ""
    try:
        if hasattr(torch, "_GRAD_ENABLED"):
            torch._GRAD_ENABLED = True
        compiled = compile(code, "<snippet>", "exec")
        ns = {"__name__": "__main__"}
        with contextlib.redirect_stdout(stdout_buf):
            exec(compiled, ns)
    except BaseException as exc:
        if isinstance(exc, KeyboardInterrupt):
            raise
        ok = False
        exc_type = type(exc).__name__
        exc_msg = str(exc)
    sys.stdout.write(json.dumps({
        "ok": ok,
        "exc_type": exc_type,
        "exc_msg": exc_msg,
        "stdout": stdout_buf.getvalue(),
    }) + "\\n")
    sys.stdout.flush()
"""


class _Worker:
    def __init__(self, mode: str):
        env = os.environ.copy()
        env["MPLBACKEND"] = "Agg"
        self.proc = subprocess.Popen(
            [sys.executable, "-c", _WORKER_SCRIPT, mode, SHIM_DIR],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            cwd=str(REPO_ROOT),
            env=env,
        )

    def run(self, code: str) -> dict:
        assert self.proc.stdin is not None and self.proc.stdout is not None
        self.proc.stdin.write(json.dumps({"code": code}) + "\n")
        self.proc.stdin.flush()
        line = self.proc.stdout.readline()
        if not line:
            stderr = self.proc.stderr.read() if self.proc.stderr else ""
            raise RuntimeError(f"Worker died (rc={self.proc.poll()}):\n{stderr}")
        return json.loads(line)

    def close(self) -> None:
        if self.proc.stdin:
            self.proc.stdin.close()
        self.proc.wait(timeout=5)


@pytest.fixture(scope="module")
def workers():
    real_w = _Worker("real")
    shim_w = _Worker("shim")
    try:
        yield real_w, shim_w
    finally:
        real_w.close()
        shim_w.close()


_SIZE_RE = re.compile(r"torch\.Size\(\[[^\]]*\]\)")


def _extract_size_lines(stdout: str) -> list[str]:
    return _SIZE_RE.findall(stdout)


@pytest.mark.parametrize("label,code", ALL_SNIPPETS, ids=[s[0] for s in ALL_SNIPPETS])
def test_snippet_parity(label: str, code: str, workers):
    real_w, shim_w = workers
    real_res = real_w.run(code)
    shim_res = shim_w.run(code)

    assert shim_res["ok"] == real_res["ok"], (
        f"[{label}] success/failure mismatch:\n"
        f"  real: ok={real_res['ok']} exc={real_res['exc_type']}: {real_res['exc_msg']}\n"
        f"  shim: ok={shim_res['ok']} exc={shim_res['exc_type']}: {shim_res['exc_msg']}"
    )

    if not real_res["ok"]:
        assert shim_res["exc_type"] == real_res["exc_type"], (
            f"[{label}] exception class mismatch:\n"
            f"  real: {real_res['exc_type']}: {real_res['exc_msg']}\n"
            f"  shim: {shim_res['exc_type']}: {shim_res['exc_msg']}"
        )
    else:
        real_sizes = _extract_size_lines(real_res["stdout"])
        shim_sizes = _extract_size_lines(shim_res["stdout"])
        assert shim_sizes == real_sizes, (
            f"[{label}] torch.Size([...]) output mismatch:\n"
            f"  real: {real_sizes}\n"
            f"  shim: {shim_sizes}"
        )
