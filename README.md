# NEON GRID — World Racing

NEON GRID is a browser-based 3D racing prototype. The frontend is hosted as a static site; real-time multiplayer runs on a separate Node.js server.

## Current implementation

- Three.js 3D test circuit and N-GT vehicle.
- Arcade and simulation handling profiles.
- Colyseus private race rooms (up to 8 pilots).
- Room creation and joining by room ID.
- Server-authoritative basic vehicle movement; clients send bounded steering, throttle and brake input.
- Remote vehicle state synchronization.
- Health endpoint at `/health`.
- Render deployment blueprint in `render.yaml`.

## Deploy the multiplayer server

1. In Render, create a new Web Service from this repository.
2. Render can use the included `render.yaml` blueprint. Confirm:
   - Build command: `npm install`
   - Start command: `npm start`
   - Health check path: `/health`
3. Wait for the service to finish its first deploy.
4. Open the service's `/health` URL. A healthy server returns JSON with `"ok": true`.
5. Copy the service's HTTPS base URL (without `/health`).

The Render free service may sleep when inactive, so the first connection after a quiet period can take longer.

## Play online

1. Open the GitHub Pages site.
2. Select **JUGAR CON AMIGOS**.
3. Paste the multiplayer server HTTPS URL and choose a pilot name.
4. Create a private room and share the displayed room ID with friends.
5. Friends enter the same server URL and room ID, then select **UNIRME A UNA SALA**.

Use the HTTPS service URL in the browser; Colyseus negotiates the secure WebSocket connection from it. Do not put private credentials or API keys in the frontend.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm start
```

The server listens on port 2567 by default. For local testing, enter `http://localhost:2567` in the game's server field.

## Important scope

This is an early multiplayer foundation, not a finished competitive racing game yet. The server currently synchronizes basic driving state for private rooms. Lap validation, track collision geometry, matchmaking/public lobbies, persistent accounts, moderation tools, anti-cheat hardening, and production load testing remain future work.
