<h1 align="center">
  <a href="https://zijingwu381.github.io/rl-arcade/"><img src="docs/brand/joystick.png" width="17%" alt=""><picture><source media="(prefers-color-scheme: dark)" srcset="docs/brand/wordmark-dark.svg"><img src="docs/brand/wordmark.svg" width="56%" alt="RL Arcade"></picture></a>
</h1>

<p align="center"><strong>Play reinforcement learning benchmarks from the agent’s point of view.</strong></p>

<p align="center">
  <a href="https://zijingwu381.github.io/rl-arcade/"><img src="docs/brand/demo.svg" alt="Play demo"></a>
  <a href="#run-locally"><img src="docs/brand/catalog.svg" alt="Local catalog of 129 games"></a>
  <a href="LICENSE"><img src="docs/brand/license.svg" alt="MIT license"></a>
</p>

<p align="center">
  <a href="#run-locally">Run locally</a> ·
  <a href="#playing">Controls</a> ·
  <a href="#replaying-an-agent">Replay format</a> ·
  <a href="CONTRIBUTING.md">Contribute</a> ·
  <a href="https://github.com/ZijingWu381/rl-arcade/issues">Issues</a>
</p>

The [demo](https://zijingwu381.github.io/rl-arcade/) runs four browser models. MinAtar, Procgen and Atari are **replay only** online. [Run locally](#run-locally) to play all four suites. Your recordings stay in the browser.

## Gameplay previews

These screenshots show the [local app](#run-locally). Every game supports both [control modes](#playing). Switch below the game without restarting your episode.

<table>
  <tr>
    <td width="50%" align="center"><strong>Step mode</strong> (default)<br>One press advances one step.</td>
    <td width="50%" align="center"><strong>Real-time RL</strong><br>Play continues while you decide.</td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="bottom">
      <a href="docs/screenshots/gymnasium-cartpole.png?raw=true"><img src="docs/screenshots/gymnasium-cartpole.png" width="100%" alt="CartPole in Step mode at step 2, waiting for the next left or right push."></a><br>
      <strong>Gymnasium</strong> · CartPole
    </td>
    <td width="50%" align="center" valign="bottom">
      <a href="docs/screenshots/minatar-breakout.png?raw=true"><img src="docs/screenshots/minatar-breakout.png" width="100%" alt="MinAtar Breakout paused at step 3 in Real-time RL. The green ball and orange trail appear above the purple paddle."></a><br>
      <strong>MinAtar</strong> · Breakout
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="bottom">
      <a href="docs/screenshots/procgen-bossfight.png?raw=true"><img src="docs/screenshots/procgen-bossfight.png" width="100%" alt="BossFight in Step mode at step 3, with the ship below the boss and the movement and fire controls visible."></a><br>
      <strong>Procgen</strong> · BossFight
    </td>
    <td width="50%" align="center" valign="bottom">
      <a href="docs/screenshots/atari-breakout.png?raw=true"><img src="docs/screenshots/atari-breakout.png" width="100%" alt="Atari Breakout paused at step 5 in Real-time RL, with the ball in play and the speed set to 1×."></a><br>
      <strong>Atari</strong> · Breakout
    </td>
  </tr>
</table>

## Run locally

### Full installation (recommended)

Play all four suites with their local engines. Install [uv](https://docs.astral.sh/uv/getting-started/installation/), then run these commands in a terminal.

```sh
git clone https://github.com/ZijingWu381/rl-arcade.git
cd rl-arcade
uv run --script bridge.py --port 0 --open
```

**Without Git**, install uv and [download the ZIP](https://github.com/ZijingWu381/rl-arcade/archive/refs/heads/main.zip). Extract it and open **Play RL Arcade.command** on macOS or **Play RL Arcade.cmd** on Windows.

The first launch downloads several hundred MB of dependencies. Keep the terminal open while playing. Press Ctrl+C to stop.

| Suite | Local engine | What the agent sees |
|---|---|---|
| Classic control and LunarLander | Gymnasium | State vector alongside a separate rendering |
| MinAtar | Original MinAtar | 10 × 10 binary object channels |
| Procgen | EnvPool's adaptation of OpenAI Procgen | 64 × 64 RGB |
| Atari | Arcade Learning Environment via ale-py | Raw RGB frames at each game's resolution |

The [Python bridge](BRIDGE.md) lists games available in your installation. It listens on your computer only. Recordings stay in the browser tab until you export them.

**Try one transition.** Select MinAtar Breakout and press **D** once in **Step mode** (the default). The requested action should be 3 (right). Compare it with the applied action to see whether the environment repeated the previous move. Open **Replay** to inspect the transition.

### Try it without Python

Open the [standalone HTML file](20261212_rl_arcade.html) on GitHub, choose **Download raw file** and open the saved file in your browser.

Play approximate versions of CartPole, MountainCar, Acrobot and LunarLander, or drag in a recorded trajectory from any supported suite. Use the full installation when exact simulator behavior matters.

## Contributing

Have a game to suggest, a control that feels wrong or a trajectory that fails to load? [Open an issue](https://github.com/ZijingWu381/rl-arcade/issues/new) or [send a pull request](CONTRIBUTING.md). Short reports with the game, action and expected observation are especially helpful.

## Playing

Choose how the environment advances using the toggle below the game.

- **Step mode** (default) waits for each decision. Press a game key or click an action to take one step. Holding a key does not repeat it. In CartPole, try **A**, take a moment to inspect the new state, then press **D**. The counter should read 2.
- **Real-time RL** keeps stepping while you decide. Select a speed, then press **Play** or a game key. Hold a key to repeat an action. CartPole starts at 0.25× and keeps the last push. Other games use a neutral action when available. Speed changes only the pacing.

Switching modes pauses the clock and keeps your current episode. Your choice carries over between games in the same tab, except that Atari games without a neutral action start in Step mode. Reloading restores Step mode. Replays have their own playback speed.

The keyboard indicator shows the last game key the page received, including the difference between **D** and **→**. Click the scene or the keyboard indicator to restore focus. In Search, letters filter the list. Press Escape to return to the game.

| Key | Effect |
|---|---|
| WASD or arrows | Move, apply torque or operate a thruster |
| Space | Jump in Procgen platformers, fire or serve where supported, or fire the LunarLander main engine. Same as Enter in the other control tasks. |
| J, K, L, Q | In Ninja, throw ahead, high, up or low. J also fires backwards in StarPilot. |
| X | Neutral action where supported in the pixel suites |
| Enter or P | Next step in Step mode. Play or pause in Real-time RL and replays. |
| Esc, R, F | Pause, restart, fullscreen |
| Period | Switch to Step mode and advance one step, or advance one replay frame |
| 0–9, Shift + 0–9 | Select an action directly by its integer ID, including diagonal or combined commands |
| Left or right arrow during replay | Move by one transition |
| Slash, question mark | Search games, show controls and action IDs |

**Next step** uses the held action. With no key held, it repeats the last push in CartPole (initially right) or sends a neutral action where available. Games without a neutral action require an explicit choice. Switch **Agent view** on to see the observation vector in place of the drawing. The mini plots show up to 120 recent observations with independent vertical scales.

The toolbar shows the controls that matter in the current game. Open **Actions** for all IDs, their backend names, effects and key combinations, plus links to the sources. **None** means there is no separate effect assigned to that input. You can still send its ID. The note below the scene identifies the installed package, sticky action setting and, in Real-time RL, target pacing. Replays use the recorded observations and never resample actions.

- **Procgen** uses [EnvPool's adaptation of OpenAI Procgen 0.10.7](https://envpool.readthedocs.io/en/latest/env/procgen.html) in the packaged launcher. D sends ID 7. In CoinRun, Climber, Jumper and Ninja, D plus Space or W sends ID 8. The camera may follow the player. In CaveFlyer, D turns and W applies thrust. The letters in [Procgen's names for actions 9–14](https://github.com/openai/procgen/blob/0.10.7/procgen/env.py#L142-L159) are independent of WASD in this app.
- **Atari** uses the [Arcade Learning Environment](https://ale.farama.org/environments/) through ale-py. W and S move the right paddle up and down in Pong. Breakout needs a serve after each life. VideoCheckers accepts diagonal pairs or Q/E/Z/C. Backgammon and VideoCheckers always start in Step mode because they have no neutral command. Labels describe the default game mode. Where an effect depends on a screen or controller, as in Solaris, Blackjack and Casino, the labels describe the joystick input.
- **MinAtar** Breakout uses A for [paddle left and D for paddle right](https://github.com/kenjyoung/MinAtar/blob/master/minatar/environments/breakout.py#L25-L40). The ball starts automatically. In Real-time RL at 0.1×, a step occurs once per second. The toolbar shows pending inputs. **Requested** and **Applied** show which action the app sent and which one the game used. The six IDs remain available in every game.

The browser sends one action per transition. Quick taps are queued in order while the server replies. Pause to clear the queue. In **Step mode**, use a number key to send a combined action in one step. Pressing two action keys separately can send two steps. In **Real-time RL**, hold both keys to move and fire together where supported. Otherwise, tapping fire during movement sends one special command, then movement resumes.

MinAtar has a [10% chance per step](https://github.com/kenjyoung/MinAtar/blob/master/minatar/environment.py#L23-L46) of reusing the previous applied action. ALE v5 uses [25% per emulator frame](https://github.com/Farama-Foundation/Arcade-Learning-Environment/blob/v0.12.1/src/ale/environment/stella_environment.cpp#L149-L166) with four frames per step. The connected engines apply these probabilities internally. The four base Gymnasium tasks and Procgen run with sticky actions off.

The four tasks come from [Tang et al. 2025 §5.1](https://arxiv.org/html/2506.00592v1#S5.SS1). The app opens the base tasks without the continual observation offsets. The connected version uses LunarLander-v3. The offline model follows the [v2 equations](https://github.com/openai/gym/blob/0.26.2/gym/envs/box2d/lunar_lander.py) with a different rigid-body solver. Browser random numbers differ from NumPy, and numerical equivalence has not been established.

## Replaying an agent

Drag a JSON file onto the page or choose **Import trajectory**. The timeline opens at reset. Play, pause, change speed, or scrub to any step. **Back to play** returns to the paused live episode. **Replays** keeps recent episodes for the current tab. Download the JSON before closing or refreshing. The library retains up to 12 recent recordings subject to a memory limit. An individual live recording stops at an estimated 124 MiB or 100,000 actions. Keep imports under 128 MiB.

The following hand-written example illustrates the format. Its numbers are illustrative.
```json
{
  "env_id": "MountainCar-v0",
  "observations": [[-0.5, 0], [-0.501, -0.001]],
  "actions": [0],
  "rewards": [-1],
  "terminated": [false],
  "truncated": [false]
}
```

Use one episode per file. For T actions supply T + 1 observations, including the reset observation. At step t + 1 the page shows the resulting observation, the action taken at t, its reward and the cumulative undiscounted return. Omit rewards if unknown. Termination and truncation flags are optional. For an exact visual replay include observations from the actual rollout.

| suite | Example env_id | Each observation |
|---|---|---|
| classic | CartPole-v1 | Flat vector in environment order. The connected app also saves the native Gymnasium rendering in `render_png`. Vector-only files use a diagram. |
| minatar | space_invaders | 10 × 10 × C binary tensor. Optional channels lists the names in order. Overlaps use color strips. |
| procgen | coinrun | 64 × 64 × 3 RGB bytes |
| atari | ALE/Pong-v5 | H × W × 3 RGB bytes. Include action_meanings in ID order for the agent's particular action set. |

Supply **suite** when the game name is ambiguous. RGB images can instead use an object with w and h and a field named rgb containing base64-encoded raw bytes in HWC order. The importer accepts JSON arrays as exported by NumPy's tolist(). Stacked, compressed-video and grayscale inputs need conversion before import. To produce the right structure for your own game, record a few steps and use the download button.

For the four Gymnasium games, `render_png` contains T + 1 base64 PNG images from `env.render()`. The agent still receives its original vector. A file without those images shows a labeled diagram, with optional `scenes` for LunarLander terrain and legs. The optional `stickiness` object records `probability`, `unit` (step or frame) and the ALE `frameskip`. Older recordings without this field show “setting not recorded.”

With just initial_observation plus actions, CartPole, MountainCar and Acrobot can reconstruct an approximate episode. This uses the browser equations and recomputes rewards. A seed alone cannot recover an external trajectory. For step-by-step observations from a wrapped agent, preserve the mapping between its inputs and raw environment data.

## Browser checks on December 12, 2026

To check keyboard focus, open Acrobot in Step mode. Press D, A and → in turn. The counter should advance once per key and the action IDs should be 2, 0 and 2. Search for “d” and verify that the counter stays put. After Escape, D should send 2 again. Switch to MinAtar Breakout and verify D and → both request 3, even when a sticky action changes the applied ID.

Chrome on Apple silicon opened all 4 Gymnasium, 5 MinAtar, 16 Procgen and 104 registered single-player ALE v5 entries. Each reset showed its expected stickiness and one row per action in the Actions dialog. During real-time play in MinAtar Breakout at 0.1×, a D tap followed by an A tap before the next tick sent IDs 3 then 1. Holding D for four steps moved the paddle from column 4 to 8 in that check. All four connected Gymnasium games retained their agent vectors and native frames after export and reimport. These interface checks cover representative inputs. Full playthroughs, numerical parity, every Atari game mode and Windows remain unverified.

## License

RL Arcade's own code and documentation use the [MIT License](LICENSE). The browser models draw on [Gym and Gymnasium](third_party/gym-MIT.txt). [Planck](planck.min.js) includes its own notices and [Space Grotesk](third_party/space-grotesk-OFL.txt) uses the SIL Open Font License. External environments, assets and games retain their respective terms. This repository includes no Atari ROMs.
