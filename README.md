# SEMT20003: Methods of Artificial Intelligence — Study Hub

**[Launch the Live Study Hub →](https://theo7c.github.io/methods_of_ai/)**  
Live site: `https://theo7c.github.io/methods_of_ai/`

An interactive, zero-to-exam 10-day revision web application and structured study-note collection for **SEMT20003: Methods of Artificial Intelligence** (University of Bristol).

---

## What's Inside

- **4-Tab Day Workspace**
  - **📖 Notes** — Zero-prerequisite intuition, KaTeX-rendered derivations, inline embedded YouTube walkthroughs placed directly inside the sections they explain, collapsible extended notes & extra worked numerical examples, interactive self-checklists, and inline concept checks.
  - **🧪 Interactive & Code** — 9 interactive visualizers paired with runnable Python/PyTorch examples (running in-browser via Pyodide + NumPy PyTorch-compat, or locally against real CPU PyTorch) and day-scoped course lab notebooks with progressive hints when run locally.
  - **📝 Practice** — End-of-day drills modeled on the 3 exam parts: **Part I** (1–3 multi-select MCQs), **Part II** (PyTorch coding & bug hunts), and **Part III** (by-hand analytic math).
  - **⚡ TL;DR** — High-yield formula, tensor-shape, and trap sheets for Days 1–8.
- **Collapsible Right-Hand Approach Sidebar** — Step-by-step recommended study order for every day with persistent checkboxes and one-click jump links straight to each video, section, or lab.
- **Exam Prep & Active Recall Suite**
  - **Exam Countdown & Pacing** — Set your target exam date for a live header countdown and daily pacing status.
  - **Review Mistakes (Leitner SRS)** — Spaced-repetition queue across boxes 1–5 (`0/1/2/4/7`-day intervals) targeting missed and due questions.
  - **Random Mixed Mock Generator** — Stratified 10/20/30-MCQ timed drills across Days 1–8 under exam rules.
  - **Formula Flashcards** — KaTeX flashcards with *Again / Hard / Good / Easy* SRS scheduling.
  - **A4 Handwritten Cheat Sheet Blueprint** — Printable checklist covering the allowed double-sided handwritten A4 exam sheet.
  - **Keyboard Shortcuts & Offline PWA** — `1`–`4` / `A`–`D` to select options, `Enter` to check/submit, `N` for next, `Space` to flip flashcards, `/` to search, plus share-code/QR progress transfer and offline service-worker support.

---

## 10-Day Study Roadmap

| Day | Topic | Interactive Lab / Visualizer |
|---|---|---|
| **1** | Foundations, Linear Algebra & Linear Regression | Normal Equation Solver |
| **2** | Classification, Sigmoid, Softmax & Cross-Entropy | Sigmoid, Log-Sigmoid Stability & Softmax |
| **3** | Gradient Descent & Backpropagation | 1D GD Convergence & 2-Layer Backprop |
| **4** | Python & PyTorch: Tensors, Broadcasting & Devices | Broadcasting & Shape Explorer |
| **5** | Neural Networks, ReLU Regions & PyTorch Loops | Shallow ReLU Regions & Parameter Counter |
| **6** | Optimization: Minibatch SGD, Momentum, RMSProp & Adam | Optimizer Trajectory Explorer |
| **7** | Overfitting, Generalization, Regularization & Metrics | Double Descent, Focal Loss & Confusion Matrix |
| **8** | Convolutional Neural Networks (CNNs) & ResNets | 2D Convolution & Pooling Grid Stepper |
| **9** | Mock Exam 1 + LLMs Overview *(Non-Examinable)* | 2-Hour Exam Pacing Timer |
| **10** | Mock Exam 2 & Final A4 Cheat Sheet Audit | 2-Hour Exam Pacing Timer |

---

## Repository Structure

```text
.
├── index.html              # Root redirect to study_hub/
├── study_hub/              # Self-contained web app (HTML/CSS/JS, KaTeX, visualizers, PyTorch shim, PWA)
├── study_notes/            # Markdown study guides (Days 1–8), 10-day plan & A4 cheat sheet guide
├── start_study_hub.py      # Local HTTP server + Python/PyTorch code-execution runner
├── start_study_hub.bat     # Windows double-click launcher
├── build_deploy.py         # Static GitHub Pages bundle builder (outputs dist/)
└── DEPLOY_GITHUB_PAGES.md  # GitHub Pages deployment guide
```

> **Note on University Course Materials:** Official University of Bristol lecture slides, exercise sheets, lab notebooks, and past papers (`course_materials/`) are intentionally excluded from this public repository via `.gitignore`. Enrolled students can unlock and open them directly from the **Reference PDFs** / **Course Lab Notebooks** links using their `@bristol.ac.uk` OneDrive account.

---

## Running Locally (Optional)

The live GitHub Pages site runs Python/PyTorch snippets directly in your browser via Pyodide. If you want to run code cells against **real CPU PyTorch** locally or execute `.ipynb` course notebooks in-page:

1. *(Optional)* Create a virtual environment with CPU PyTorch:
   ```bash
   python -m venv .venv
   # Windows (PowerShell):
   .venv\Scripts\Activate.ps1
   # macOS / Linux:
   # source .venv/bin/activate

   pip install -r requirements-dev.txt
   ```
2. Launch the local Study Hub server (`http://127.0.0.1:8000/study_hub/`):
   - **Windows:** Double-click `start_study_hub.bat`
   - **Command line:**
     ```bash
     python start_study_hub.py
     # Or without opening a browser tab automatically:
     python start_study_hub.py --no-browser
     ```

> **Security Note:** The local server binds strictly to `127.0.0.1` and only accepts same-origin `application/json` requests to its code-execution endpoint.

---

## Building & Deploying

To build the static deployment bundle in `dist/`:

```bash
python build_deploy.py
```

See [DEPLOY_GITHUB_PAGES.md](DEPLOY_GITHUB_PAGES.md) for GitHub Pages setup details.
