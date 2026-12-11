# NEON GRID — World Racing

NEON GRID is a browser-based 3D racing game prototype built with Three.js. The frontend is published with GitHub Pages; real-time private multiplayer is provided by a separate Colyseus server.

## Game features

- Five selectable 3D circuits with distinct curved layouts and environments: Neon Coastline (night city), Scorching Dunes (desert), Frostbite Pass (snowy mountains), Harbor Afterdark (industrial port), and Volcanic Rift (lava-lit volcanic island). Each rebuilds its road, kerbs, barriers, scenery, lighting and color palette.
- Three imported sports-car models, with a garage selector and different AI vehicles.
- Circuit selection in the desktop garage and one-tap circuit cycling on mobile. AI and player driving follow each track's curved geometry. Online rooms currently use Neon Coastline so every connected driver stays on the same layout.
- Arcade Rush and Pro Sim driving profiles.
- Chase camera, dynamic field of view, speedometer, lap/time/position HUD, live standings and circuit minimap.
- Five AI opponents in solo races.
- Three-lap races, countdown, pause/resume, finish screen, drift score and local personal records per driving mode.
- Keyboard and touch controls, including throttle, brake, steering, drift and nitro.
- Private Colyseus rooms for up to eight pilots, room-code invitations and synchronized remote cars on the same circuit.
- Adaptive rendering settings for touch devices and desktop browsers.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Accelerate | W / ↑ | GO |
| Brake | S / ↓ | BRAKE |
| Steer | A / ←, D / → | ◀ / ▶ |
| Drift | Space | DRIFT |
| Nitro | Shift | N₂O |
| Pause / resume | Esc | Pause control |

## Publish the multiplayer server

GitHub Pages serves the game files only. To enable online rooms, deploy the included server separately:

1. Open Render and create a Web Service from this repository.
2. Use the included `render.yaml` blueprint, or confirm these settings:
   - Build command: `npm install`
   - Start command: `npm start`
   - Health check path: `/health`
3. Wait for the first deployment to finish.
4. Open the service's `/health` endpoint. A healthy service returns JSON containing `"ok": true`.
5. Copy the service's HTTPS base URL without `/health`.
6. In NEON GRID, open **SALA CON AMIGOS**, paste the server URL, choose a pilot name and create a private room. Friends use the same server URL and the room code to join.

The free hosting tier may sleep while inactive, so the first connection after a quiet period can take longer. The game does not include an open text chat; the pilot name is the only user-provided text shared with the room.

## Run the server locally

Requires Node.js 20 or newer.

```bash
npm install
npm start
```

The server listens on port 2567 by default. For local testing, enter `http://localhost:2567` in the game server field.

## Verification and current limits

GitHub Actions checks the server JavaScript, browser module syntax, and the server health endpoint on every push. A successful Pages workflow confirms publication of the static frontend; it does not deploy the multiplayer service to Render.

This remains an evolving game prototype. Full track collision simulation, wheel animation, ranked matchmaking, persistent accounts, tournament systems, stronger anti-cheat protections, and real multi-device load testing are not yet implemented. The multiplayer server must be deployed and tested with multiple devices before online play can be considered production-ready.
