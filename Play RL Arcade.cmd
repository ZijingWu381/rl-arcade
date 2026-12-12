@echo off
cd /d "%~dp0"
where uv >nul 2>nul
if errorlevel 1 (
  echo To play the full library install uv from https://docs.astral.sh/uv/
  start "" "20261212_rl_arcade.html"
  pause
  exit /b 0
)
echo Starting RL Arcade. Keep this window open while playing.
uv run --script bridge.py --port 0 --open
if errorlevel 1 pause
