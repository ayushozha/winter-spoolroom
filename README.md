# Spoolroom

Plan today’s webbing cuts while keeping useful lengths for tomorrow’s orders.

[Open Spoolroom](https://winterlabs.srv1165436.hstgr.cloud/spoolroom/) · [Watch the 46-second film](https://winterlabs.srv1165436.hstgr.cloud/spoolroom/watch.html) · [Read the project notes](projects/spoolroom/README.md)

[![Spoolroom film poster](projects/spoolroom/poster.jpg)](https://winterlabs.srv1165436.hstgr.cloud/spoolroom/watch.html)

Built for [DavosAI Global AI Innovation Challenge](https://davosai.org/challenge). OpenAI Codex developed the project and tests at Ayush Ojha’s request. See the [full credits and limitations](projects/spoolroom/README.md) for the methods, data and tools used.

## Run locally

Use Node.js 22 or newer and Python 3.12 from the repository root. The browser build uses Node's built-in modules.

```sh
npm test
npm run build
npm start
```

Open [the local app](http://127.0.0.1:8090/spoolroom/). The server binds to loopback. The film streams from Winter Labs.

## Browser checks

In a Python virtual environment, run these commands after the build. The test starts its own server for desktop and mobile checks.

```sh
python -m pip install -r test/requirements.txt
python -m playwright install chromium
python test/flows.py spoolroom
```

To test the hosted app and film playback, run `python test/flows.py spoolroom --url https://winterlabs.srv1165436.hstgr.cloud --video`.

## Source and film

The [application source](projects/spoolroom/) matches the [deployed project snapshot](https://github.com/ayushozha/winter-labs-2026/tree/2eba6f24bcf22264663f15d44e192f63d85e12bf/projects/spoolroom/) byte for byte. The per-project build and test runner are adapted for this repository.

The [Motion Studio composition](https://github.com/ayushozha/winter-labs-2026/tree/2eba6f24bcf22264663f15d44e192f63d85e12bf/motion/spoolroom) includes the creative brief and render checks. [Download the MP4](https://winterlabs.srv1165436.hstgr.cloud/films/spoolroom.mp4) or read the [captions](projects/spoolroom/captions.vtt). The film’s SHA-256 digest is `7c2a2838c8b97513b9c5737536dcd9bf460016c1bead458916dd60d6c79ff1e5`.
