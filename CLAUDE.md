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
node --test server/tests/movement/jump.test.cjs                               # one file
node --test --test-name-pattern="respawn" server/tests/*/*.test.cjs  # by test name
PORT=32180 STATE_FILE=/tmp/mct.json MYSQL_URL= REDIS_URL= OPEN_LOGIN=1 node server/index.cjs   # isolated instance
```

`run.sh` saves to `.local/state.json`; a bare `npm start` saves to `mongchiton-runtime/server/storage/state.json`. `--reset` deletes the former.

## Layout

| Path (under `mongchiton-runtime/`) | Edit? |
|---|---|
| `server/` | Yes. Almost all development happens here |
| `client/` | Never. Mirror of the original client, build `7c1bebf98598` |
| `client-readable/` | Never by hand. Generated from `client/` with `npm run client:readable` (folders by concept, named bindings, large modules in parts); served by default |
| `resolved-data/` | Only with data observed in, or verified against, the original game |
| `docs/` | Yes. `ARCHITECTURE.md`, plus `PROTOCOL-*.md` files for individual decoded game systems |

The asset trees hold tens of thousands of files and very large JSON. Scope searches to `server/` and `docs/`. To find out what the client expects, read `client-readable/v/7c1bebf98598/src/`, not the obfuscated mirror; `server/scripts/client/maps/layout.json` says where each mirror chunk went.

## How it fits together

Everything runs in one Node process. Paths are relative to `mongchiton-runtime/server/src/`:

1. `app.cjs` only connects the parts and handles startup and shutdown. HTTP is in `http/` (router, JSON API, static client files), the `/ws` socket in `network/` (`connections.cjs`, `login.cjs`, `packet-dispatch.cjs`, `scene-ready.cjs`), walking in `movement/walking.cjs`, scene travel and portals in `world/travel.cjs`, and the character records in `persistence/character-store.cjs`.
2. `network/codec.cjs` frames and validates packets. The client dictates packet IDs and body layouts, so a protocol change starts from the client source or the matching `docs/PROTOCOL-*.md`, not from a design choice.
3. `gameplay/gameplay.cjs` builds the subsystems and offers each packet to them in order (`packetOrder`) until one returns `true`. `gameplay/systems/*.cjs` build the subsystem modules, which live in concept folders (`items/`, `equipment/`, `martial-arts/`, `social/`, ...); `gameplay/core/` holds what belongs to the player's own character (stats, packets, casting). Parts reach each other through the shared `game` object, read at call time.
4. `world/world.cjs` tracks who can see whom and decides who receives each broadcast.
5. Character state lives in memory. Handlers mutate `ws.role` and call `save()`; a checkpoint writes it to a JSON file or MySQL on an interval. This in-place mutation is the design, so don't rewrite it to immutable updates.

Adding a subsystem touches more than its own module: build it in the matching `gameplay/systems/*.cjs`, and add it to `packetOrder` in `gameplay.cjs` if it handles packets. Its `login(ws)` is normally called from `network/scene-ready.cjs`, which runs again on every map change, not once per session; guard one-time work with `ws.loginDone`. If admin edits can affect its state, add it to `admin/refresh.cjs`; if it needs cleanup on disconnect, call its `logout` from `detach()` in `network/login.cjs`.

## Repo rules

- The repository is public. Keep production hosts, account names and credentials out of it.
- Player-facing text is Vietnamese. New docs are written in English.
- Don't invent monsters, models or stats. Anything not taken from original data must be marked as local.
- `run.sh` and `run.bat`/`run.ps1` must keep working from a clean machine on Linux, macOS and Windows, with matching options. `.gitattributes` fixes their line endings.
