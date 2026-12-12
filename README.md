# RL Arcade

[Launch instructions](BRIDGE.md) · [Standalone HTML](20261212_rl_arcade.html)

Play reinforcement learning tasks from an agent’s point of view, inspect observations and rewards, and replay recorded trajectories.

| Mode | How to start | What runs |
|---|---|---|
| Full local app | Install [uv](https://docs.astral.sh/uv/), then open **Play RL Arcade.command** on macOS or **Play RL Arcade.cmd** on Windows. | The Python bridge uses installed Gymnasium, MinAtar, EnvPool and ALE environments. |
| Browser only | Download and open the standalone HTML, or serve it as a static site. | Four browser models plus trajectory replay for all supported suites. |

Reopen the launcher if the local URL expires. The connected app uses the environment's own frames. See [BRIDGE.md](BRIDGE.md) for backend versions and observation formats.

## Playing

The keyboard indicator beside the speed control shows the last game key the page received, including the difference between **D** and **→**. Selecting a game, clicking Play or turning on Step mode focuses the game controls. Click the scene or the keyboard indicator to restore focus. In Search, letters filter the list. Press Escape to return to the game.

| Key | Effect |
|---|---|
| WASD or arrows | Move, apply torque or operate a thruster |
| Space | Jump in Procgen platformers, fire or serve where supported, or fire the LunarLander main engine. Play or pause in the other control tasks. |
| J, K, L, Q | In Ninja, throw ahead, high, up or low. J also fires backwards in StarPilot. |
| X | Neutral action where supported in the pixel suites |
| Enter or P | Play or pause |
| Esc, R, F | Pause, restart, fullscreen |
| Period | Advance one step |
| 0–9, Shift + 0–9 | Select an action directly by its integer ID, including diagonal or combined commands |
| Left or right arrow during replay | Move by one transition |
| Slash, question mark | Search games, show controls and action IDs |

**Step mode** advances once per press. In continuous play, release movement keys to coast where possible. CartPole has two pushes and keeps the last one selected. It starts at quarter speed for human reaction time. Speed only changes pacing. Switch **Agent view** on to see the observation vector in place of the drawing. The mini plots show up to 120 recent observations with independent vertical scales.

The toolbar shows the controls that matter in the current game. Open **Actions** for all IDs, their backend names, effects and key combinations, plus links to the sources. **None** means there is no separate effect assigned to that input. You can still send its ID. The note below the scene identifies the installed package, target pacing and sticky action setting. Replays use the recorded observations and never resample actions.

- **Procgen** uses [EnvPool's adaptation of OpenAI Procgen 0.10.7](https://envpool.readthedocs.io/en/latest/env/procgen.html) in the packaged launcher. D sends ID 7. In CoinRun, Climber, Jumper and Ninja, D plus Space or W sends ID 8. The camera may follow the player. In CaveFlyer, D turns and W applies thrust. The letters in [Procgen's names for actions 9–14](https://github.com/openai/procgen/blob/0.10.7/procgen/env.py#L142-L159) are independent of WASD in this app.
- **Atari** uses the [Arcade Learning Environment](https://ale.farama.org/environments/) through ale-py. W and S move the right paddle up and down in Pong. Breakout needs a serve after each life. VideoCheckers accepts diagonal pairs or Q/E/Z/C. Backgammon and VideoCheckers start in Step mode because their action sets lack a neutral command. Labels describe the default game mode. Where an effect depends on a screen or controller, as in Solaris, Blackjack and Casino, the labels describe the joystick input.
- **MinAtar** Breakout uses A for [paddle left and D for paddle right](https://github.com/kenjyoung/MinAtar/blob/master/minatar/environments/breakout.py#L25-L40). The ball starts automatically. At 0.1×, a step occurs once per second. The toolbar shows pending inputs. **Requested** and **Applied** show which action the app sent and which one the game used. The six IDs remain available in every game.

The browser sends one action per transition. Separate taps between ticks are queued in order. Hold a key to repeat it, or pause to clear the queue. Games with combined movement and fire receive that action when both keys are held. Otherwise, tapping fire during movement sends one special command, then movement resumes. Step mode preserves rapid presses in order while the server replies. The number keys can always request the exact combined ID in one step.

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

## Local files

For static hosting on GitHub Pages, copy `20261212_rl_arcade.html` to `index.html` in the publishing directory. The file includes its scripts, styles, font and notices. The page opens recordings in the browser. It only looks for a Python bridge when served from localhost or 127.0.0.1. Keep episode files out of the published directory.

The build command `python3 build.py` assembles the standalone HTML from the JS, stylesheet, font and template. The packaged launcher reads this HTML beside bridge.py. The installed environments supply their own observations. The bundled [Planck 1.4.2](https://www.npmjs.com/package/planck/v/1.4.2) library retains its MIT notice. [Space Grotesk](https://fontsource.org/fonts/space-grotesk) is included under the SIL Open Font License in FONT-LICENSE.txt.

## Browser checks on December 12, 2026

To check keyboard focus, open Acrobot in Step mode. Press D, A and → in turn. The counter should advance once per key and the action IDs should be 2, 0 and 2. Search for “d” and verify that the counter stays put. After Escape, D should send 2 again. Switch to MinAtar Breakout and verify D and → both request 3, even when a sticky action changes the applied ID.

Chrome on Apple silicon opened all 4 Gymnasium, 5 MinAtar, 16 Procgen and 104 registered single-player ALE v5 entries. Each reset showed its expected stickiness and one row per action in the Actions dialog. In MinAtar Breakout at 0.1×, a D tap followed by an A tap before the next tick sent IDs 3 then 1. Holding D for four steps moved the paddle from column 4 to 8 in that check. All four connected Gymnasium games retained their agent vectors and native frames after export and reimport. These interface checks cover representative inputs. Full playthroughs, numerical parity, every Atari game mode and Windows remain unverified.
