# NEON GRID — World Racing

A browser-based 3D racing prototype with two handling profiles:
- **Arcade:** accessible steering, drift emphasis and nitro.
- **Simulation:** reduced grip assistance and more deliberate handling.

## Current status

The GitHub Pages frontend contains a playable local driving prototype built with Three.js. The garage/room interface is a visual prototype: room codes are generated locally and **do not yet connect different players**.

The `server/` folder is the initial Colyseus multiplayer-server foundation. It must be deployed to a Node.js host before real online rooms can work. The browser client still needs its Colyseus connection, synchronized car snapshots, authoritative race simulation, matchmaking and reconnection flow.

## Run the server locally

Requires Node.js 20+.

```bash
npm install
npm start
```

The server listens on `PORT` (default `2567`). Deploy it to a persistent Node.js service that supports WebSockets. GitHub Pages only hosts static files; it cannot run this server.

## Publish the frontend

Enable GitHub Pages for the repository and select the `main` branch, root folder. The site will be available at:

https://germanl7.github.io/nuevo-/

## Next milestones

1. Connect the browser to the deployed Colyseus endpoint over secure WebSockets.
2. Add server-authoritative vehicle physics and interpolation for remote racers.
3. Implement private room invitations, public matchmaking and race lifecycle.
4. Add accounts, saved garage inventory, leaderboards and moderation/report tools.
5. Test mobile controls, latency, reconnection and low-end hardware performance.

Do not put private API keys or service-role secrets in the frontend.