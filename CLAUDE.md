# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

A self-hosted Node.js server for the H5 MMO client "Mộng Chí Tôn". The original web client is mirrored and its files are never edited; the backend (login portal, HTTP API, static/CDN serving, binary WebSocket protocol, gameplay) is reimplemented here.

**Read `mongchiton-runtime/CLAUDE.md` before changing anything under `mongchiton-runtime/`.** It has the detailed architecture, subsystem notes and data rules. This file covers only the repo level and the overall picture.

## Commands

From the repo root, for playing or a quick check (`run.bat` / `run.ps1` take the same options as `-Port`, `-OpenLogin`, ...):

```bash
./run.sh                             # finds or downloads Node, installs packages, starts on :3100, opens a browser
./run.sh --port 3200 --open-login --no-browser
./run.sh --test                      # install if needed, then the full suite
```

From `mongchiton-runtime/`, for development (Node.js ≥ 20, CommonJS `.cjs`, no build step, no linter):

```bash
npm ci
npm test                                                             # ~25 s
node --test server/tests/jump.test.cjs                               # one file
node --test --test-name-pattern="respawn" server/tests/*.test.cjs    # by test name
PORT=32180 STATE_FILE=/tmp/mct.json MYSQL_URL= REDIS_URL= OPEN_LOGIN=1 node server/index.cjs   # isolated instance
```

`run.sh` saves to `.local/state.json`; a bare `npm start` saves to `mongchiton-runtime/server/storage/state.json`. `--reset` deletes the former.

## Layout

| Path (under `mongchiton-runtime/`) | Edit? |
|---|---|
| `server/` | Yes. Almost all development happens here |
| `client/` | Never. Mirror of the original client, build `7c1bebf98598` |
| `client-readable/` | Never by hand. Generated from `client/` with `npm run client:readable`; served by default |
| `resolved-data/` | Only with data observed in, or verified against, the original game |
| `docs/` | Yes. `ARCHITECTURE.md`, plus `PROTOCOL-*.md` files for individual decoded game systems |

The asset trees hold tens of thousands of files and very large JSON. Scope searches to `server/` and `docs/`. To find out what the client expects, read `client-readable/v/7c1bebf98598/src/`, not the obfuscated mirror.

## How it fits together

Everything runs in one Node process. Paths are relative to `mongchiton-runtime/server/src/`:

1. `app.cjs` owns HTTP, the `/ws` socket, timers, login and shutdown. It also handles scene entry, movement, portals and chat directly.
2. `network/codec.cjs` frames and validates packets. The client dictates packet IDs and body layouts, so a protocol change starts from the client source or the matching `docs/PROTOCOL-*.md`, not from a design choice.
3. `gameplay/gameplay.cjs` builds the subsystems as factories with injected dependencies and offers each packet to them in order until one returns `true`.
4. `world/world.cjs` tracks who can see whom and decides who receives each broadcast.
5. Character state lives in memory. Handlers mutate `ws.role` and call `save()`; a checkpoint writes it to a JSON file or MySQL on an interval. This in-place mutation is the design, so don't rewrite it to immutable updates.

Adding a subsystem touches more than `gameplay.cjs`. Its `login(ws)` is normally called from the packet `2` (scene ready) branch in `app.cjs`, which runs again on every map change, not once per session; guard one-time work with `ws.loginDone`. If admin edits can affect its state, add it to the admin `refresh` list in `app.cjs`; if it needs cleanup on disconnect, call its `logout` from `detach()`.

## Repo rules

- The repository is public. Keep production hosts, account names and credentials out of it.
- Player-facing text is Vietnamese. New docs are written in English.
- Don't invent monsters, models or stats. Anything not taken from original data must be marked as local.
- `run.sh` and `run.bat`/`run.ps1` must keep working from a clean machine on Linux, macOS and Windows, with matching options. `.gitattributes` fixes their line endings.
