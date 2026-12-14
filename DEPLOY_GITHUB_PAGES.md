# Deploying the SEMT20003 Study Hub to GitHub Pages (Free, ~5 Minutes)

You can host the interactive **Study Hub** (`study_hub/`) and **Study Notes** (`study_notes/`) online for free using **GitHub Pages**, while keeping copyrighted University of Bristol `course_materials/` excluded from the public repository and static bundle.

---

## Step 1: Push to a Free GitHub Repository

1. Create a new repository on [GitHub](https://github.com/new) (public for free GitHub Pages on a standard free account).
2. In this workspace folder, run:

```bash
git init
git add .
git commit -m "Initial Study Hub"
git branch -M main
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

> [!IMPORTANT]
> `.gitignore` automatically excludes `course_materials/`, `dist/`, and `.venv/` so no copyrighted PDFs or notebooks are ever pushed to GitHub. In addition, `build_deploy.py` excludes `course_materials/`, `tests/`, `.venv/`, `requirements-dev.txt`, and `start_study_hub.*` from `dist/`, sets `staticDeploy: true` inside `dist/study_hub/config.js`, and runs a deny-list guard that fails the build if any `.pdf`, `.ipynb`, or past-paper question/solution marker is found in `dist/`.

---

## Step 2: Enable GitHub Pages

1. Open your GitHub repository → **Settings** → **Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Wait ~1 minute for the **Deploy Study Hub to GitHub Pages** workflow to finish.
4. Your Study Hub is now live at:

```text
https://<username>.github.io/<repo>/
```

Share that URL with your coursemates! Once deployed over HTTPS, the Study Hub can also be installed as a **PWA** for offline revision, and students can transfer their progress across devices using the **Share Code / QR** feature.

---

## Local Verification & Security Note

- **Local Python / PyTorch setup:** Create a `.venv` and run `pip install -r requirements-dev.txt` to enable real CPU PyTorch execution in the local runner (falling back to browser Pyodide on GitHub Pages).
- **Local server security:** `start_study_hub.py` binds strictly to `127.0.0.1` and only accepts same-origin `application/json` requests on its local execution endpoint.
