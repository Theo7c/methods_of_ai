# SEMT20003: Methods of Artificial Intelligence — Study Workspace

An organized workspace for **SEMT20003 Methods of Artificial Intelligence** (University of Bristol), containing the original course materials, structured 10-day study notes, and an interactive local **Study Hub** web app.

## Directory Structure

- **`course_materials/`** — Original lecture slides, notes, exercise sheets, solution hints, Jupyter notebooks, and past exam papers organized by topic:
  - `00_Exam_Prep/` — Exam information, past papers, retakes, and prep sheets
  - `01_Regression/` — Lecture 1: Introduction & Linear Regression
  - `02_Classification/` — Lecture 2: Linear Classification & Logistic Regression
  - `03_Gradient_Descent_Backprop/` — Lecture 3: Gradient Descent & Backpropagation
  - `04_Python_and_PyTorch/` — Lecture 4: Python & PyTorch Foundations
  - `05_Neural_Networks/` — Lecture 5: Neural Networks & MNIST Labs
  - `06_Optimization/` — Lecture 6: Optimization in AI
  - `07_Overfitting_Generalization/` — Lecture 7: Overfitting & Generalization
  - `08_CNNs/` — Lecture 8: Convolutional Neural Networks
  - `09_LLMs_Non_Examinable/` — Lecture 9: Large Language Models (non-examinable)
  - `_duplicates/` — Duplicate notebook downloads archived for reference
- **`study_notes/`** — Markdown study guides aligned with the 10-day exam preparation plan, covering concepts from first principles, PyTorch code walkthroughs, and exam-style practice.
- **`study_hub/`** — Self-contained interactive web application (HTML/CSS/JS + KaTeX) with daily lessons, TL;DR cards, inline quizzes, interactive visualizers, code walkthroughs, and timed/untimed practice.

## Key Features

- **10-Day Guided Study Plan & Exam Countdown** — Set your target exam date to see a live header countdown, per-day calendar dates, and ahead/behind pacing status.
- **TL;DR Cards & A4 Cheat Sheet** — High-yield formulas, tensor shapes, and common traps per topic alongside the printable A4 reference.
- **Review My Mistakes (Leitner SRS)** — Spaced-repetition queue across boxes 1–5 (0/1/2/4/7-day intervals) targeting missed and due questions.
- **Random Mixed Mock Generator** — Stratified 10/20/30-MCQ timed mocks across Days 1–8 under exam rules (1–3 selections, feedback after submit, per-topic breakdown).
- **Formula Flashcards** — Interactive KaTeX flashcards with Again / Hard / Good / Easy SRS ratings.
- **9 Interactive Visualizers** — Normal Equation, Classification, GD & Backprop, PyTorch Broadcasting, MLP Regions, Optimizers, Focal Loss & Double Descent, 2D Conv/Pool, and 2-Hour Exam Pacing Timer.
- **Keyboard Shortcuts** — `1`–`4` / `A`–`D` to toggle options, `Enter` to check/submit, `N` for next, and `Space` to flip flashcards.
- **Progress Share Code & QR Transfer** — Export/import compressed progress codes or `#import=` QR links (merges history safely).
- **Installable PWA** — Works offline via a service worker on HTTPS / localhost with responsive mobile layout.

## Launching the Study Hub

The Study Hub must be served over HTTP (rather than opened via `file://`) so that scripts, styles, and links to `course_materials/` load cleanly.

### Optional: Local `.venv` with Real CPU PyTorch

To run PyTorch code cells against real CPU PyTorch locally (instead of the browser Pyodide fallback):

```bash
python -m venv .venv
# Windows (PowerShell):
.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements-dev.txt
```

### Option 1: Double-click on Windows

Run `start_study_hub.bat` in the repository root.

### Option 2: Command Line (Python 3)

```bash
python start_study_hub.py
```

By default, the server binds to `127.0.0.1` on port `8000` (auto-incrementing up to `8020` if busy) and opens `http://127.0.0.1:<port>/study_hub/` in your default browser.

> **Security Note:** The local server binds strictly to `127.0.0.1` and only accepts same-origin `application/json` requests to its code-execution endpoint, rejecting cross-origin or non-JSON requests.

To start the server without opening a browser tab automatically:

```bash
python start_study_hub.py --no-browser
```

## Sharing Online for Free (GitHub Pages)

You can host the interactive Study Hub and Study Notes online for free via GitHub Pages while keeping `course_materials/` private on University of Bristol OneDrive. See [DEPLOY_GITHUB_PAGES.md](DEPLOY_GITHUB_PAGES.md) for the 5-minute setup guide.
