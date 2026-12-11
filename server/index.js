import { createServer } from "node:http";
import { Server, Room } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Schema, MapSchema, defineTypes } from "@colyseus/schema";

const clamp = (value, min, max) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : 0;
};

class Player extends Schema {
  constructor(name, spawnX) {
    super();
    this.name = name;
    this.x = spawnX;
    this.z = 0;
    this.rotation = 0;
    this.speed = 0;
    this.steer = 0;
    this.throttle = 0;
    this.brake = 0;
    this.ready = false;
  }
}
defineTypes(Player, {
  name: "string", x: "number", z: "number", rotation: "number",
  speed: "number", steer: "number", throttle: "number", brake: "number", ready: "boolean"
});

class RaceState extends Schema {
  constructor(mode = "arcade") {
    super();
    this.phase = "waiting";
    this.mode = mode;
    this.players = new MapSchema();
  }
}
defineTypes(RaceState, { phase: "string", mode: "string", players: { map: Player } });

class RaceRoom extends Room {
  maxClients = 8;

  onCreate(options = {}) {
    const mode = options.mode === "sim" ? "sim" : "arcade";
    this.setState(new RaceState(mode));
    this.setPrivate(true);
    this.setPatchRate(50);

    this.onMessage("ready", (client) => {
      const player = this.state.players.get(client.sessionId);
      if (!player || this.state.phase !== "waiting") return;
      player.ready = true;
      const readyPlayers = Array.from(this.state.players.values()).filter(p => p.ready).length;
      if (readyPlayers >= 1) this.state.phase = "racing";
    });

    this.lastInputAt = new Map();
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
    });

    this.setSimulationInterval((deltaMs) => this.updateRace(Math.min(deltaMs / 1000, 0.05)));
  }

  onJoin(client, options = {}) {
    const name = typeof options.name === "string"
      ? options.name.replace(/[<>]/g, "").trim().slice(0, 16)
      : "";
    const slot = this.clients.length - 1;
    const spawnX = ((slot % 4) - 1.5) * 1.7;
    this.state.players.set(client.sessionId, new Player(name || "Piloto", spawnX));
  }

  updateRace(dt) {
    if (this.state.phase !== "racing") return;
    const arcade = this.state.mode === "arcade";
    const acceleration = arcade ? 78 : 52;
    const maxSpeed = arcade ? 68 : 55;
    const grip = arcade ? 1.0 : 0.72;

    this.state.players.forEach((player) => {
      player.speed += player.throttle * acceleration * dt;
      player.speed -= player.brake * 105 * dt;
      player.speed -= (player.throttle === 0 ? 11 : 3) * dt;
      player.speed = clamp(player.speed, 0, maxSpeed);
      const lateral = player.steer * (0.8 + player.speed / maxSpeed) * grip;
      player.x = clamp(player.x + lateral * dt * 4, -5.0, 5.0);
      player.rotation = clamp(-player.steer * 0.22, -0.22, 0.22);
      player.z -= player.speed * dt * 0.075;
    });
  }

  onLeave(client) {
    this.lastInputAt?.delete(client.sessionId);
    this.state.players.delete(client.sessionId);
    if (this.clients.length === 0) this.state.phase = "waiting";
  }
}

const port = Number(process.env.PORT || 2567);
const httpServer = createServer((req, res) => {
  if (req.url === "/health" || req.url === "/") {
    res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
    res.end(JSON.stringify({ ok: true, game: "NEON GRID", service: "multiplayer", protocol: "colyseus" }));
    return;
  }
  res.writeHead(404, { "content-type": "application/json" });
  res.end(JSON.stringify({ error: "not_found" }));
});
const gameServer = new Server({
  transport: new WebSocketTransport({ server: httpServer })
});
gameServer.define("race", RaceRoom);
await gameServer.listen(port);
console.log(`NEON GRID multiplayer server listening on ${port}`);
