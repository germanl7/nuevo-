import { createServer } from "node:http";
import { Server, Room } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Schema, MapSchema, defineTypes } from "@colyseus/schema";

const TRACK = Object.freeze({ rx: 83, rz: 53, roadWidth: 13 });
const clamp = (value, min, max) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : 0;
};

class Player extends Schema {
  constructor(name, progress = 0, lane = 0) {
    super();
    this.name = name;
    this.progress = progress;
    this.lane = lane;
    this.rotation = Math.PI / 2;
    this.speed = 0;
    this.steer = 0;
    this.throttle = 0;
    this.brake = 0;
    this.boost = 0;
    this.drift = 0;
    this.nitro = 100;
    this.ready = false;
  }
}
defineTypes(Player, {
  name: "string",
  progress: "number",
  lane: "number",
  rotation: "number",
  speed: "number",
  steer: "number",
  throttle: "number",
  brake: "number",
  boost: "number",
  drift: "number",
  nitro: "number",
  ready: "boolean"
});

class RaceState extends Schema {
  constructor(mode = "arcade") {
    super();
    this.phase = "waiting";
    this.mode = mode;
    this.players = new MapSchema();
  }
}
defineTypes(RaceState, {
  phase: "string",
  mode: "string",
  players: { map: Player }
});

class RaceRoom extends Room {
  maxClients = 8;

  onCreate(options = {}) {
    const mode = options.mode === "sim" ? "sim" : "arcade";
    this.setState(new RaceState(mode));
    this.setPrivate(true);
    this.setPatchRate(50);
    this.lastInputAt = new Map();

    this.onMessage("ready", (client) => {
      const player = this.state.players.get(client.sessionId);
      if (!player) return;
      player.ready = true;
      // The room begins as soon as its first driver is ready. Late joiners
      // can still enter the active race and are synchronized on the same track.
      this.state.phase = "racing";
    });

    this.onMessage("input", (client, input = {}) => {
      const now = Date.now();
      const previous = this.lastInputAt.get(client.sessionId) || 0;
      if (now - previous < 20) return;
      this.lastInputAt.set(client.sessionId, now);

      const player = this.state.players.get(client.sessionId);
      if (!player || this.state.phase !== "racing") return;

      player.steer = clamp(input.steer, -1, 1);
      player.throttle = clamp(input.throttle, 0, 1);
      player.brake = clamp(input.brake, 0, 1);
      player.boost = clamp(input.boost, 0, 1);
      player.drift = clamp(input.drift, 0, 1);
    });

    this.setSimulationInterval((deltaMs) => {
      this.updateRace(Math.min(deltaMs / 1000, 0.05));
    }, 20);
  }

  onJoin(client, options = {}) {
    const name = typeof options.name === "string"
      ? options.name.replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, 16)
      : "";
    const slot = Math.max(0, this.clients.length - 1);
    const lane = clamp(((slot % 3) - 1) * 1.45, -TRACK.roadWidth * 0.36, TRACK.roadWidth * 0.36);
    const progress = -slot * 0.022;
    const player = new Player(name || "Piloto", progress, lane);
    const angle = progress;
    player.rotation = Math.atan2(
      TRACK.rx * Math.cos(angle),
      -TRACK.rz * Math.sin(angle)
    );
    this.state.players.set(client.sessionId, player);
  }

  updateRace(dt) {
    if (this.state.phase !== "racing") return;
    const arcade = this.state.mode === "arcade";
    const acceleration = arcade ? 105 : 72;
    const maxSpeed = arcade ? 265 : 218;
    const grip = arcade ? 0.9 : 0.66;
    const maxLane = TRACK.roadWidth * 0.39;

    this.state.players.forEach((player) => {
      player.speed += player.throttle * acceleration * dt;
      player.speed -= player.brake * 190 * dt;
      player.speed -= (player.throttle > 0 ? 2 : 24) * dt;

      const usingBoost = player.boost > 0 && player.nitro > 0 && player.speed > 45;
      if (usingBoost) {
        player.speed += (arcade ? 155 : 105) * dt;
        player.nitro = Math.max(0, player.nitro - 33 * dt);
      } else {
        player.nitro = Math.min(100, player.nitro + 8 * dt);
      }
      player.speed = clamp(player.speed, 0, maxSpeed);

      const drift = player.drift > 0 && player.speed > 65;
      player.lane = clamp(
        player.lane + player.steer * (player.speed / 200) * grip *
          (drift ? 0.9 : 1) * dt * 7,
        -maxLane,
        maxLane
      );

      const angle = player.progress % (Math.PI * 2);
      const radius = Math.sqrt(
        (TRACK.rx * Math.cos(angle)) ** 2 +
        (TRACK.rz * Math.sin(angle)) ** 2
      );
      player.progress += (player.speed / 3.6) / radius *
        dt * (1 + Math.abs(player.steer) * 0.12);

      const nextAngle = player.progress % (Math.PI * 2);
      player.rotation = Math.atan2(
        TRACK.rx * Math.cos(nextAngle),
        -TRACK.rz * Math.sin(nextAngle)
      ) - player.steer * 0.12 * (player.speed / 200);
    });
  }

  onLeave(client) {
    this.lastInputAt.delete(client.sessionId);
    this.state.players.delete(client.sessionId);
    if (this.clients.length === 0) this.state.phase = "waiting";
  }

  onDispose() {
    this.lastInputAt.clear();
  }
}

const port = Number(process.env.PORT || 2567);
const httpServer = createServer((req, res) => {
  if (req.url === "/health" || req.url === "/") {
    res.writeHead(200, {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": "*"
    });
    res.end(JSON.stringify({
      ok: true,
      game: "RACE MASTER 3D",
      service: "multiplayer",
      protocol: "colyseus",
      track: "neon-coastline",
      maxPlayers: 8
    }));
    return;
  }
  res.writeHead(404, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  res.end(JSON.stringify({ error: "not_found" }));
});

const gameServer = new Server({
  transport: new WebSocketTransport({ server: httpServer })
});
gameServer.define("race", RaceRoom);
await gameServer.listen(port);
console.log(`RACE MASTER 3D multiplayer server listening on ${port}`);
