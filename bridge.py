#!/usr/bin/env python3
# /// script
# requires-python = ">=3.13,<3.14"
# dependencies = [
#   "gymnasium[box2d,classic-control]==1.4.0",
#   "pillow>=10",
#   "minatar==1.0.15",
#   "ale-py==0.12.1",
#   "envpool==1.2.9",
#   "PyQt6-Qt6==6.12.1; sys_platform == 'darwin'",
# ]
# ///
"""Loopback viewer for environments already installed in this interpreter."""
import argparse
import base64
from collections import OrderedDict
from io import BytesIO
import json
import os
import sys
import sysconfig
from importlib.metadata import version
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import secrets
from threading import Lock

# Gymnasium's off-screen pygame surfaces need no desktop window on the server.
os.environ.setdefault("SDL_VIDEODRIVER", "dummy")
os.environ.setdefault("SDL_AUDIODRIVER", "dummy")

PAGE = Path(__file__).resolve().with_name("20261212_rl_arcade.html")
CLASSIC = {
    "CartPole-v1": ["LEFT", "RIGHT"],
    "Acrobot-v1": ["NEGATIVE", "NOOP", "POSITIVE"],
    "MountainCar-v0": ["LEFT", "NOOP", "RIGHT"],
    "LunarLander-v3": ["NOOP", "LEFT", "MAIN", "RIGHT"],
}
MINATAR = ["asterix", "breakout", "freeway", "seaquest", "space_invaders"]
PROCGEN = [
    "bigfish", "bossfight", "caveflyer", "chaser", "climber", "coinrun",
    "dodgeball", "fruitbot", "heist", "jumper", "leaper", "maze", "miner",
    "ninja", "plunder", "starpilot",
]
MINATAR_ACTIONS = ["NOOP", "LEFT", "UP", "RIGHT", "DOWN", "FIRE"]
PROCGEN_ACTIONS = ["LEFTDOWN", "LEFT", "LEFTUP", "DOWN", "NOOP", "UP",
                   "RIGHTDOWN", "RIGHT", "RIGHTUP", "D", "A", "W", "S", "Q", "E"]


def discover():
    """Build the allowlist once. Missing optional suites don't block the others."""
    games, issues, procgen_backend = [], {}, None

    def add(suite, game, name):
        games.append({"suite": suite, "id": game, "name": name})

    try:
        import gymnasium as gym
        for game in CLASSIC:
            if game not in gym.registry:
                issues["classic"] = "Use Gymnasium 1.x for all four tasks."
            elif game == "LunarLander-v3":
                import Box2D
                import pygame
                add("classic", game, "LunarLander")
            else:
                add("classic", game, game.split("-")[0])
    except Exception as exc:
        issues["classic"] = "Gymnasium or Box2D unavailable. " + str(exc)
    try:
        from minatar import Environment
        for game in MINATAR:
            add("minatar", game, game.replace("_", " ").title())
    except Exception as exc:
        issues["minatar"] = "MinAtar unavailable. " + str(exc)
    try:
        from procgen import ProcgenGym3Env
        from procgen.env import ENV_NAMES
        procgen_backend = "gym3"
        for game in PROCGEN:
            if game in ENV_NAMES:
                add("procgen", game, game.title())
    except Exception:
        try:
            import envpool
            from envpool.procgen import ProcgenGymnasiumEnvPool
            registered = set(envpool.list_all_envs())
            for game in PROCGEN:
                if game.capitalize() + "Easy-v0" in registered:
                    add("procgen", game, game.title())
            procgen_backend = "envpool"
        except Exception as exc:
            issues["procgen"] = "Procgen unavailable. " + str(exc)
    try:
        import gymnasium as gym
        import ale_py
        gym.register_envs(ale_py)
        ids = sorted(g for g in gym.registry if re.fullmatch(r"ALE/[A-Za-z0-9_]+-v5", g))
        if not ids:
            issues["atari"] = "No single-player ALE v5 games registered."
        for game in ids:
            add("atari", game, game[4:-3])
    except Exception as exc:
        issues["atari"] = "Gymnasium or ALE unavailable. " + str(exc)
    packages = {"classic": "gymnasium", "minatar": "minatar", "atari": "ale-py",
                "procgen": "envpool" if procgen_backend == "envpool" else "procgen"}
    backends = {}
    for suite in {g["suite"] for g in games}:
        name = packages[suite]
        try:
            backends[suite] = f"{name} {version(name)}"
        except ImportError:
            backends[suite] = name
    return {"games": games, "issues": issues, "procgen_backend": procgen_backend,
            "backends": backends}


def pixels(obs):
    """Send only the actual uint8 RGB observation, in HWC order."""
    if obs.ndim != 3 or obs.shape[2] != 3 or obs.dtype.name != "uint8":
        raise ValueError("This environment did not return an RGB uint8 observation.")
    h, w, _ = obs.shape
    return {"w": w, "h": h, "rgb": base64.b64encode(obs.tobytes()).decode("ascii")}


class Episode:
    def __init__(self, suite, procgen_backend):
        self.suite = suite
        self.pool = suite == "procgen" and procgen_backend == "envpool"
        self.env = None
        self.lander = False

    def scene(self):
        if self.suite != "classic":
            return {}
        # Preserve the human RGB frame losslessly, separate from the agent's vector.
        from PIL import Image
        image = self.env.render()
        png = BytesIO()
        Image.fromarray(image).save(png, format="PNG", compress_level=1)
        result = {"renderPng": base64.b64encode(png.getvalue()).decode("ascii")}
        if not self.lander:
            return result
        sim = self.env.unwrapped
        def pose(body):
            return [float(body.position.x), float(body.position.y), float(body.angle)]
        points = [poly[0] for poly in sim.sky_polys] + [sim.sky_polys[-1][1]]
        result["scene"] = {"ground": [[float(x), float(y)] for x, y in points],
                           "body": pose(sim.lander), "legs": [pose(b) for b in sim.legs]}
        return result

    def stickiness(self):
        # Report what the installed engine uses. Never resample in the player.
        if self.suite == "atari":
            sim = self.env.unwrapped
            return {"probability": float(sim.ale.getFloat("repeat_action_probability")),
                    "unit": "frame", "frameskip": int(sim._frameskip)}
        if self.suite == "minatar":
            return {"probability": float(self.env.sticky_action_prob), "unit": "step"}
        return {"probability": 0, "unit": "step"}

    def start(self, game, seed, difficulty):
        if self.pool:
            import envpool
            self.env = envpool.make_gymnasium(
                game.capitalize() + difficulty.capitalize() + "-v0",
                num_envs=1, num_threads=1, seed=seed, num_levels=0, channel_first=False,
            )
            obs, _ = self.env.reset()
            self.actions = PROCGEN_ACTIONS
            return {"obs": pixels(obs[0]), "fps": 15, "difficulty": difficulty,
                    "backend": "EnvPool"}
        if self.suite == "minatar":
            from minatar import Environment
            self.env = Environment(game)
            self.env.seed(seed)
            self.env.reset()
            self.actions = MINATAR_ACTIONS
            return {"obs": self.env.state().astype("uint8").tolist(), "fps": 10,
                    "activeActions": [int(a) for a in self.env.minimal_action_set()],
                    "channels": sorted(self.env.env.channels, key=self.env.env.channels.get)}
        if self.suite == "procgen":
            from procgen import ProcgenGym3Env
            self.env = ProcgenGym3Env(
                num=1, env_name=game, rand_seed=seed, num_levels=0,
                distribution_mode=difficulty, num_threads=1,
            )
            self.actions = ["".join(keys) or "NOOP" for keys in self.env.get_combos()]
            _, obs, _ = self.env.observe()
            return {"obs": pixels(obs["rgb"][0]), "fps": 15, "difficulty": difficulty}

        import gymnasium as gym
        atari = self.suite == "atari"
        self.env = gym.make(game, **({"obs_type": "rgb"} if atari else {"render_mode": "rgb_array"}))
        obs, _ = self.env.reset(seed=seed)
        self.actions = self.env.unwrapped.get_action_meanings() if atari else CLASSIC[game]
        if self.env.action_space.n != len(self.actions):
            raise ValueError("The environment action count differs from its labels.")
        fps = 15 if atari else int(self.env.metadata.get("render_fps", 30))
        self.lander = game == "LunarLander-v3" and hasattr(self.env.unwrapped, "sky_polys")
        return {"obs": pixels(obs) if atari else obs.tolist(), "fps": fps, **self.scene()}

    def step(self, action):
        extra = {}
        if self.pool:
            import numpy as np
            imgs, rewards, ends, cuts, _ = self.env.step(np.array([action], dtype=np.int32))
            obs, reward = pixels(imgs[0]), rewards[0]
            terminated, truncated = ends[0], cuts[0]
        elif self.suite == "minatar":
            reward, terminated = self.env.act(action)
            truncated = False
            obs = self.env.state().astype("uint8").tolist()
            extra["appliedAction"] = int(self.env.last_action)
        elif self.suite == "procgen":
            import numpy as np
            self.env.act(np.array([action], dtype=np.int32))
            rewards, states, first = self.env.observe()
            obs = pixels(states["rgb"][0])
            # At an episode boundary gym3 supplies the next reset image with
            # the preceding reward. It does not expose a final observation.
            reward, terminated, truncated = rewards[0], bool(first[0]), False
            extra["autoReset"] = terminated
        else:
            raw, reward, terminated, truncated, _ = self.env.step(action)
            obs = pixels(raw) if self.suite == "atari" else raw.tolist()
            extra.update(self.scene())
        return {
            "obs": obs, "reward": float(reward), "terminated": bool(terminated),
            "truncated": bool(truncated), **extra,
        }

    def close(self):
        close = getattr(self.env, "close", None)
        if close:
            close()


class Arcade:
    def __init__(self):
        self.catalog = discover()
        self.allowed = {(g["suite"], g["id"]) for g in self.catalog["games"]}
        self.sessions = OrderedDict()
        self.lock = Lock()

    def reset(self, data):
        suite, game = data.get("suite"), data.get("id")
        if not isinstance(suite, str) or not isinstance(game, str) or (suite, game) not in self.allowed:
            raise ValueError("Select a game from the installed catalog.")
        seed = data.get("seed")
        if seed is None:
            seed = secrets.randbelow(2**31)
        if type(seed) is not int or not 0 <= seed < 2**31:
            raise ValueError("Seed must be an integer between 0 and 2147483647.")
        difficulty = data.get("difficulty", "easy")
        if difficulty not in ("easy", "hard"):
            raise ValueError("Choose easy or hard for Procgen.")
        episode = Episode(suite, self.catalog["procgen_backend"])
        try:
            initial = episode.start(game, seed, difficulty)
            initial["stickiness"] = episode.stickiness()
        except Exception:
            episode.close()
            raise
        prior = data.get("session")
        if isinstance(prior, str) and prior in self.sessions:
            self.sessions.pop(prior).close()
        # Bound native resources when a tab goes away without sending a reset.
        while len(self.sessions) >= 4:
            self.sessions.popitem(last=False)[1].close()
        token = secrets.token_urlsafe(20)
        self.sessions[token] = episode
        return {"session": token, "actions": episode.actions, "seed": seed,
                **initial, "backend": self.catalog["backends"][suite]}

    def step(self, data):
        token, action = data.get("session"), data.get("action")
        if not isinstance(token, str) or token not in self.sessions:
            raise ValueError("This session has ended. Reset to play again.")
        episode = self.sessions[token]
        if type(action) is not int or not 0 <= action < len(episode.actions):
            raise ValueError("Action must be an integer in the selected game's action space.")
        self.sessions.move_to_end(token)
        try:
            result = episode.step(action)
        except Exception:
            self.sessions.pop(token).close()
            raise
        if result["terminated"] or result["truncated"]:
            self.sessions.pop(token).close()
        return result


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    timeout = 15
    disable_nagle_algorithm = True

    def log_message(self, *args):
        pass  # Keep playback quiet. The browser gets any errors as JSON.

    def respond(self, status, data):
        is_page = isinstance(data, bytes)
        body = data if is_page else json.dumps(data, allow_nan=False, separators=(",", ":")).encode()
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8" if is_page else "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "same-origin")
        self.end_headers()
        self.wfile.write(body)

    def fail(self, status, message):
        self.close_connection = True
        self.respond(status, {"error": message})

    def allowed(self):
        port = self.server.server_port
        host = self.headers.get("Host")
        if host not in (f"127.0.0.1:{port}", f"localhost:{port}"):
            return False
        origin = self.headers.get("Origin")
        if self.command == "POST" or origin is not None:
            return origin == "http://" + host
        return True

    def do_GET(self):
        if not self.allowed():
            return self.fail(403, "Open the loopback address printed by the bridge.")
        if self.path in ("/", "/" + PAGE.name):
            return self.respond(200, PAGE.read_bytes())
        if self.path == "/api/catalog":
            return self.respond(200, self.server.arcade.catalog)
        self.fail(404, "Unknown resource.")

    def do_POST(self):
        if not self.allowed():
            return self.fail(403, "Only same-origin controls are accepted.")
        if self.path not in ("/api/reset", "/api/step"):
            return self.fail(404, "Unknown operation.")
        if self.headers.get_content_type() != "application/json":
            return self.fail(415, "Expected a JSON request.")
        lengths = self.headers.get_all("Content-Length", [])
        if (self.headers.get("Transfer-Encoding") is not None or len(lengths) != 1
                or not re.fullmatch("[0-9]{1,4}", lengths[0]) or int(lengths[0]) > 4096):
            return self.fail(400, "Expected a short request with a content length.")
        try:
            data = json.loads(self.rfile.read(int(lengths[0])))
            if not isinstance(data, dict):
                raise ValueError("Expected a JSON object.")
            arcade = self.server.arcade
            with arcade.lock:
                result = arcade.reset(data) if self.path == "/api/reset" else arcade.step(data)
        except ValueError as exc:
            return self.fail(400, str(exc))
        except Exception as exc:
            return self.fail(500, f"Environment error. {type(exc).__name__} {exc}")
        self.respond(200, result)


def main():
    # A private Qt runtime may be present in the launcher's isolated Python environment.
    qt = Path(sysconfig.get_path("purelib")) / "PyQt6" / "Qt6"
    if sys.platform == "darwin" and (qt / "lib" / "QtCore.framework").exists() and not os.environ.get("RL_ARCADE_QT"):
        env = dict(os.environ, RL_ARCADE_QT="1", DYLD_FRAMEWORK_PATH=str(qt / "lib"),
                   QT_PLUGIN_PATH=str(qt / "plugins"))
        os.execve(sys.executable, [sys.executable, *sys.argv], env)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--open", action="store_true", help="Open the game library in the default browser.")
    args = parser.parse_args()
    if not PAGE.is_file():
        parser.error(f"Put {PAGE.name} next to bridge.py.")
    with ThreadingHTTPServer(("127.0.0.1", args.port), Handler) as server:
        server.arcade = Arcade()
        for suite, issue in server.arcade.catalog["issues"].items():
            print(suite, issue)
        print(f"Open http://127.0.0.1:{server.server_port}/   Ctrl+C to stop", flush=True)
        if args.open:
            # Give the browser the initial page without blocking the request loop.
            from threading import Timer
            Timer(0.25, webbrowser.open, args=(f"http://127.0.0.1:{server.server_port}/",)).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            with server.arcade.lock:
                for episode in server.arcade.sessions.values():
                    episode.close()


if __name__ == "__main__":
    main()
