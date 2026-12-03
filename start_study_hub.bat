@echo off
set "PYTHON_EXE=python"
if exist "%~dp0.venv\Scripts\python.exe" (
    set "PYTHON_EXE=%~dp0.venv\Scripts\python.exe"
)
"%PYTHON_EXE%" "%~dp0start_study_hub.py" %*
if errorlevel 1 (
    echo.
    echo Failed to start Study Hub. Ensure Python 3 is installed and available on PATH.
    pause
)
