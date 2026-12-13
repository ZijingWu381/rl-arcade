# Contributing to RL Arcade

You can help by checking a control, sharing a small replay example, improving setup instructions or adding support for another environment.

## Report a problem or propose an environment

[Open an issue](https://github.com/ZijingWu381/rl-arcade/issues/new). For a bug, include the game ID, browser and operating system, whether you used the standalone file or the Python bridge, and the shortest steps that reproduce it. Describe what you expected and what you saw.

For a control issue, include the key, control mode, speed if applicable, and any requested and applied action IDs shown. For a new suite, a link to the upstream implementation and an example of its observation and action spaces help others evaluate the integration.

Use a small synthetic example for replay issues. Leave private trajectories, credentials, ROMs and other game assets out of issues and commits.

## Find the relevant files

| Change | Start here |
| --- | --- |
| Keybindings and action meanings | [controls.js](controls.js), [semantics.js](semantics.js) and the three `atari-*.js` files |
| Installed environments | [bridge.py](bridge.py), [catalog.js](catalog.js) and the [local API](BRIDGE.md#episode-boundaries-and-data) |
| Browser models | [classic.js](classic.js) and [lander.js](lander.js) |
| Recording and playback | [play.js](play.js), [replay.js](replay.js) and the [trajectory format](README.md#replaying-an-agent) |
| Layout and rendering | [app.html](app.html), [style.css](style.css), [display.js](display.js) and [art.js](art.js) |

## Send a pull request

1. Fork the repository, clone your fork and create a branch for the change.
2. Edit the sources. After changing the web interface or bundled notices, run `python3 build.py` from the repository root. Include the regenerated `20261212_rl_arcade.html` in your commit. The build uses only the Python standard library.
3. [Run the app](README.md#run-locally) in the affected mode. For gameplay changes, try both **Step mode** and **Real-time RL**, then check restart, export and reimport. Check the action IDs and rewards at the same step in the original recording and replay.
4. Open a pull request against `main`. Explain the change, what you checked and any limitations. For changes to game behavior, link the relevant upstream source or manual.

Keep agent observations separate from display overlays. Apply stochastic actions in the environment only. A recording with observations should replay the same frames without sampling again.
