#!/bin/zsh
set -eu
cd "$(dirname "$0")"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v uv >/dev/null; then
  echo "For the full library, install uv from https://docs.astral.sh/uv/ and reopen this launcher."
  echo "Opening the four standalone games now."
  open ./20261212_rl_arcade.html
  exit 0
fi
echo "Starting RL Arcade. The first launch prepares an isolated environment for the game libraries."
echo "Keep this window open while playing. Press Control-C to stop."
exec uv run --script bridge.py --port 0 --open
