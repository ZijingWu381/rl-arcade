# RL Arcade · installed environments

Open `20261212_rl_arcade.html` directly for the standalone pilot. It runs four browser models and replays locally. The connected app calls installed environments. The project files contain no ROMs or third-party game assets.

## Start the app

Double-click **Play RL Arcade.command** on macOS or **Play RL Arcade.cmd** on Windows. The launcher uses [uv](https://docs.astral.sh/uv/) to prepare an isolated Python 3.13 environment on the first launch. This downloads several hundred MB of packages including EnvPool assets and the ALE distribution. The launcher opens a private local port and starts the browser. Keep the terminal open while playing. Control-C stops the app.

For a fixed port, open a terminal in this folder and run

```sh
uv run --script bridge.py --port 8767
```

If you already have the packages installed, you can use that Python runtime directly.

```sh
python3 bridge.py --port 8767
```

Open [RL Arcade](http://127.0.0.1:8767/) or [MinAtar Breakout at 0.1×](http://127.0.0.1:8767/#minatar/breakout?speed=0.1) from that server. A directly opened HTML file has a different origin and cannot control the bridge. Use `--port 0 --open` for an available port. Press Ctrl+C to stop. Download any wanted replays before refreshing or closing a tab. Restart the launcher after updating the app, changing Python code or installing an environment.

The app is for interactive play. Keep research experiments in Slurm allocations. The bridge binds to IPv4 loopback only. It has no account login, so keep it private. It does not open SSH sessions, start jobs or save trajectories on the server.

## Which games appear

The [catalog](http://127.0.0.1:8767/api/catalog) lists registered titles and import issues for this interpreter when using the fixed port above. A title can still fail at reset if its native library or required game data is missing. Each suite loads independently. The HTTP server uses Python's standard library.

| Suite | Runtime and observation | Controls and defaults |
|---|---|---|
| Gymnasium | Gymnasium 1.x and its Box2D extra for LunarLander. The agent gets a vector. | [CartPole-v1](https://gymnasium.farama.org/environments/classic_control/cart_pole/#action-space), [Acrobot-v1](https://gymnasium.farama.org/environments/classic_control/acrobot/#action-space), [MountainCar-v0](https://gymnasium.farama.org/environments/classic_control/mountain_car/#action-space), [LunarLander-v3](https://gymnasium.farama.org/environments/box2d/lunar_lander/#version-history). Standard discrete actions and Gymnasium time limits. [Tang et al. §5.1](https://arxiv.org/html/2506.00592v1#S5.SS1) used LunarLander-v2 and a continual protocol with observation offsets. The bridge opens the base tasks. |
| MinAtar | [Original MinAtar](https://github.com/kenjyoung/MinAtar#quick-start). All five games return a 10 × 10 × C binary object tensor, including overlapping channels. | [Six actions](https://github.com/kenjyoung/MinAtar/blob/master/examples/human_play.py#L35-L37) with [0.1 sticky probability](https://github.com/kenjyoung/MinAtar/blob/master/minatar/environment.py#L23-L60). A requested action can differ from the action applied. |
| Procgen | The launcher uses [EnvPool](https://envpool.readthedocs.io/en/latest/env/procgen.html) with channel-last 64 × 64 RGB observations and 16 games. On this Mac the launcher supplies Qt through a private PyQt6-Qt6 runtime. A custom Python runtime with [OpenAI Procgen](https://github.com/openai/procgen#installation) installed selects Gym3 first. | [15 commands](https://github.com/openai/procgen/blob/0.10.7/procgen/env.py#L143-L160). Easy distribution, unrestricted levels. The seed sets the random stream. It does not pin a level. |
| Atari | [Gymnasium and ale-py](https://ale.farama.org/getting-started/), with game data available in that installation. Returns the unprocessed RGB observation. | Every registered single-player `ALE/*-v5` title uses its own discrete [action meanings](https://github.com/Farama-Foundation/Arcade-Learning-Environment/blob/master/src/ale/python/env.py#L409-L415). [ALE v5 registration](https://github.com/Farama-Foundation/Arcade-Learning-Environment/blob/master/src/ale/python/registration.py#L96-L119) specifies frame skip 4, sticky probability 0.25 and a reduced action set. Multiplayer-only titles use a separate interface. |

The bridge preserves the observation returned by the selected environment. For the four Gymnasium tasks it also returns the result of [`env.render()`](https://gymnasium.farama.org/api/env/#gymnasium.Env.render) with `render_mode="rgb_array"`. The scene displays that image. Agent view displays the vector. A separate training pipeline can resize, grayscale or stack frames, suppress actions or alter rewards. To inspect that pipeline exactly, replay the observations it recorded.

## Episode boundaries and data

- `GET /api/catalog` returns `games`, `issues`, `procgen_backend` and the installed package versions in `backends`. Reset replies include the current backend. MinAtar also returns the effective action IDs in `activeActions`.
- `POST /api/reset` accepts a suite and a catalog ID. For example, `{"suite":"procgen","id":"coinrun","seed":42,"difficulty":"easy"}`. Seeds are optional integers from 0 through 2147483647. Procgen also accepts `"hard"`. The result includes `session`, `seed`, `obs`, `fps` and `actions` in action ID order. The playback rate is a UI choice. Include a previous session ID when resetting to release it. At most four recently used episodes remain active.
- `POST /api/step` accepts `{"session":"…","action":0}`. It returns `obs`, `reward`, `terminated` and `truncated`. MinAtar also reports `appliedAction`. All POSTs require same-origin JSON. Calls after an episode ends need a new reset.
- The reset field `stickiness` reports the active MinAtar probability per step or ALE probability per [emulator frame](https://github.com/Farama-Foundation/Arcade-Learning-Environment/blob/v0.12.1/src/ale/environment/stella_environment.cpp#L149-L166) plus the frame skip. Gymnasium base tasks and Procgen report zero. Only the backend samples sticky actions. In ALE the applied action can change within one step, so the app only reports the requested ID.
- Gymnasium reset and step responses include `renderPng`, a base64 lossless PNG separate from `obs`. Trajectory exports store those frames in `render_png`.
- RGB observations are objects with `w`, `h` and `rgb`, a base64 encoding of the original row-major RGB bytes in height × width × 3 order. Vectors and binary tensors are nested JSON arrays.
- [Gym3](https://github.com/openai/gym3/blob/master/gym3/env.py#L18-L42) resets automatically. On a Procgen boundary the reward belongs to the outgoing episode and the image already belongs to the incoming one. The bridge flags `autoReset: true`, uses `terminated: true` for this undifferentiated boundary and ends the session. Gym3 supplies neither the terminal image nor a separate timeout flag here.
