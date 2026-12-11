# NEON GRID — World Racing

NEON GRID is an evolving 3D arcade racing game for desktop and mobile browsers. The frontend is hosted with GitHub Pages. Private real-time multiplayer uses a separate Colyseus service.

## Play

- Open the GitHub Pages game: https://germanl7.github.io/nuevo-/
- Desktop: W / ↑ accelerate, S / ↓ brake, A-D / ← → steer, Space drift, Shift nitro, Esc pause.
- Touch: on-screen steering, brake, drift, nitro and accelerator.

## Current game systems

- Three AI rivals per solo race, race position, standings, lap counter, timer, nitro, drift, pause and finish sequence.
- Five selectable themed circuits: Neon Coastline, Scorching Dunes, Frostbite Pass, Harbor Afterdark and Volcanic Rift. Their road splines, shoulders, kerbs, barriers and environments are rebuilt when selected.
- Animated hazards placed around the circuits: bowling pins, footballs, basketballs, swinging obstacles, giant hammers and spiked spheres. Impacts reduce speed and nitro and can push the player's car sideways.
- Career garage with a starter vehicle and a growing collection of nine vehicle entries. Vehicles have handling, top-speed and acceleration ratings, unlock prices, upgrade levels and paint customization.
- Persistent local career save in the current browser: credits, trophies, victories, owned cars, upgrades and paint.
- Race rewards vary by finishing position. First place grants more credits and trophies.
- Titan boss event unlocks after earning 10 trophies. Defeating the boss unlocks a special vehicle and a larger reward.
- Three imported 3D vehicle assets are reused across the current garage roster; unique models, animated wheels and deeper body-part customization remain future work.
- Arcade Rush and Pro Sim driving profiles.
- Private Colyseus rooms, room codes and synchronized remote cars. Online races are currently restricted to Neon Coastline.

## Multiplayer deployment

GitHub Pages only serves the game frontend. To enable online rooms, deploy the included server separately:

1. Create a Web Service in Render connected to this repository.
2. Use `npm install` as the build command and `npm start` as the start command.
3. Set `/health` as the health check path.
4. After deployment, paste the service's HTTPS base URL into **SALA CON AMIGOS**.

The multiplayer service has not been production load-tested with multiple devices. A successful Pages deployment does not deploy the Colyseus server.

## Run locally

Requires Node.js 20 or newer.

    npm install
    npm start

The server listens on port 2567 by default.

## Known development limits

Career data is stored locally in the browser, not in a cloud account. Full collision physics for every AI driver, persistent online profiles, ranked matchmaking, tournaments, unique high-detail models for every garage entry, and multi-device production testing are not yet complete. This project is an actively evolving browser game, not a claim of parity with a commercial console/PC racing title.