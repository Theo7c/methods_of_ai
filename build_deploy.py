#!/usr/bin/env python3
"""Build the static GitHub Pages deployment bundle in `dist/`."""

from __future__ import annotations

import re
import shutil
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
DIST_DIR = ROOT_DIR / "dist"


IGNORED_NAMES = {"__pycache__", ".DS_Store", "Thumbs.db", "tests", ".venv", "requirements-dev.txt"}

TEXT_EXTS = {".html", ".js", ".css", ".md", ".json", ".webmanifest", ".svg", ".txt"}

PAST_PAPER_PATTERNS = [
    re.compile(r"exam\.pdf`?\s*Q\d", re.IGNORECASE),
    re.compile(r"retake\.pdf`?\s*Q\d", re.IGNORECASE),
    re.compile(r"Exam_Prep\.pdf`?\s*Q\d", re.IGNORECASE),
    re.compile(r"\bExam\s+Q\d", re.IGNORECASE),
    re.compile(r"\bRetake(?:\s+Exam)?\s+Q\d", re.IGNORECASE),
    re.compile(r"Rubric\s+Summary", re.IGNORECASE),
    re.compile(
        r"(?:Rubric\s+Summary|Mark\s*Scheme)[^\n]{0,60}"
        r"(?:exam-solutions|retake-solutions|Exam_Prep_Solution)\.pdf",
        re.IGNORECASE,
    ),
    re.compile(
        r"(?:exam-solutions|retake-solutions|Exam_Prep_Solution)\.pdf[^\n]{0,40}"
        r"(?:Q\d|Rubric)",
        re.IGNORECASE,
    ),
]


def ignore_study_hub(_dir: str, names: list[str]) -> set[str]:
    """Ignore local-only Python runner, dev/test artifacts, and cache files when copying study_hub/."""
    ignored: set[str] = set()
    for name in names:
        if name == "py_runner.py" or name in IGNORED_NAMES or name.endswith(".pyc"):
            ignored.add(name)
    return ignored


def ignore_junk(_dir: str, names: list[str]) -> set[str]:
    """Ignore OS, dev/test, and Python cache artifacts."""
    return {name for name in names if name in IGNORED_NAMES or name.endswith(".pyc")}


def enable_static_deploy(config_path: Path) -> None:
    """Rewrite `staticDeploy: false` -> `staticDeploy: true` in dist/study_hub/config.js."""
    if not config_path.is_file():
        return
    original = config_path.read_text(encoding="utf-8")
    updated, count = re.subn(
        r"\bstaticDeploy\s*:\s*false\b",
        "staticDeploy: true",
        original,
    )
    if count > 0:
        config_path.write_text(updated, encoding="utf-8")


def scan_past_paper_markers(dist_dir: Path) -> list[str]:
    """Scan text files in dist/ for past-paper question/solution markers. Returns list of 'file:line: snippet'."""
    hits: list[str] = []
    for path in sorted(dist_dir.rglob("*")):
        if not path.is_file() or path.suffix.lower() not in TEXT_EXTS:
            continue
        rel = path.relative_to(dist_dir).as_posix()
        try:
            text = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        for lineno, line in enumerate(text.splitlines(), start=1):
            for pat in PAST_PAPER_PATTERNS:
                if pat.search(line):
                    snippet = line.strip()
                    if len(snippet) > 120:
                        snippet = snippet[:117] + "..."
                    hits.append(f"{rel}:{lineno}: {snippet}")
                    break
    return hits


def verify_dist(dist_dir: Path) -> tuple[int, int]:
    """Verify no .pdf/.ipynb, excluded directories, or past-paper markers exist in dist/."""
    forbidden_exts = {".pdf", ".ipynb"}
    forbidden_names = {"tests", ".venv", "requirements-dev.txt"}
    bad_files: list[Path] = []
    bad_dev_paths: list[Path] = []
    file_count = 0
    total_bytes = 0

    for path in dist_dir.rglob("*"):
        if path.name in forbidden_names:
            bad_dev_paths.append(path)
        if path.is_file():
            file_count += 1
            total_bytes += path.stat().st_size
            if path.suffix.lower() in forbidden_exts:
                bad_files.append(path)

    assert not bad_files, f"Forbidden files found in dist/: {[str(p) for p in bad_files]}"
    assert not bad_dev_paths, f"Dev/test files or dirs found in dist/: {[str(p) for p in bad_dev_paths]}"
    assert not (dist_dir / "course_materials").exists(), "course_materials/ must not be in dist/"
    assert not (dist_dir / "tests").exists(), "tests/ must not be in dist/"
    assert not (dist_dir / ".venv").exists(), ".venv/ must not be in dist/"
    assert not (dist_dir / "requirements-dev.txt").exists(), "requirements-dev.txt must not be in dist/"
    assert not list(dist_dir.glob("start_study_hub.*")), "start_study_hub.* must not be in dist/"
    assert (dist_dir / "index.html").is_file(), "dist/index.html is missing"
    assert (dist_dir / ".nojekyll").is_file(), "dist/.nojekyll is missing"

    marker_hits = scan_past_paper_markers(dist_dir)
    if marker_hits:
        print("ERROR: Past-paper markers found in dist/:", file=sys.stderr)
        for hit in marker_hits:
            print(f"  {hit}", file=sys.stderr)
        raise AssertionError(f"Past-paper deny-list guard failed with {len(marker_hits)} match(es)")

    return file_count, total_bytes


def main() -> int:
    if DIST_DIR.exists():
        shutil.rmtree(DIST_DIR)
    DIST_DIR.mkdir(parents=True, exist_ok=True)

    # 1. Root redirect and .nojekyll
    root_index = ROOT_DIR / "index.html"
    if not root_index.is_file():
        print("Error: root index.html not found.", file=sys.stderr)
        return 1
    shutil.copy2(root_index, DIST_DIR / "index.html")
    (DIST_DIR / ".nojekyll").write_text("", encoding="utf-8")

    # 2. Copy study_hub/ (excluding py_runner.py, __pycache__, *.pyc)
    study_hub_src = ROOT_DIR / "study_hub"
    if not study_hub_src.is_dir():
        print("Error: study_hub/ directory not found.", file=sys.stderr)
        return 1
    shutil.copytree(study_hub_src, DIST_DIR / "study_hub", ignore=ignore_study_hub)

    # 3. Enable staticDeploy in dist/study_hub/config.js while preserving oneDriveFolderUrl
    enable_static_deploy(DIST_DIR / "study_hub" / "config.js")

    # 4. Copy study_notes/
    study_notes_src = ROOT_DIR / "study_notes"
    if not study_notes_src.is_dir():
        print("Error: study_notes/ directory not found.", file=sys.stderr)
        return 1
    shutil.copytree(study_notes_src, DIST_DIR / "study_notes", ignore=ignore_junk)

    # 5. Built-in verification
    file_count, total_bytes = verify_dist(DIST_DIR)
    size_kb = total_bytes / 1024
    size_mb = total_bytes / (1024 * 1024)
    print(f"Built dist/ successfully: {file_count} files, {size_kb:.1f} KB ({size_mb:.2f} MB)")
    print("Verified: 0 .pdf files, 0 .ipynb files, 0 course_materials/ files in dist/.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
