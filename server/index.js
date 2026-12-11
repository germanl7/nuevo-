import { createServer } from "node:http";
import { Server, Room } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Schema, MapSchema, defineTypes } from "@colyseus/schema";

class Player extends Schema {
  constructor(name = "Piloto") {
    super();
    this.name = name;
    this.x = 0;
    this.z = 0;
    this.steer = 0;
    this.throttle = 0;
    this.brake = 0;
    this.ready = false;
  }
}
defineTypes(Player, {
  name: "string", x: "number", z: "number",
  steer: "number", throttle: "number", brake: "number", ready: "boolean"
});

class RaceState extends Schema {
  constructor() {
    super();
    this.phase = "waiting";
    this.players = new MapSchema();
  }
}
defineTypes(RaceState, { phase: "string", players: { map: Player } });

class RaceRoom extends Room {
  maxClients = 8;

  onCreate() {
    this.setState(new RaceState());
    this.onMessage("ready", (client) => {
      const player = this.state.players.get(client.sessionId);
      if (player) player.ready = true;
      const allReady = this.clients.length > 1 &&
        this.clients.every(c => this.state.players.get(c.sessionId)?.ready);
      if (allReady) this.state.phase = "countdown";
    });
    this.onMessage("input", (client, input = {}) => {
      const player = this.state.players.get(client.sessionId);
      if (!player) return;
      // Bound input values; race outcomes must be calculated by the server.
      player.steer = clamp(input.steer, -1, 1);
      player.throttle = clamp(input.throttle, 0, 1);
      player.brake = clamp(input.brake, 0, 1);
    });
  }

  onJoin(client, options = {}) {
    const safeName = typeof options.name === "string" ? options.name.trim().slice(0, 16) : "";
    this.state.players.set(client.sessionId, new Player(safeName || "Piloto"));
  }

  onLeave(client) {
    this.state.players.delete(client.sessionId);
  }
}

function clamp(value, min, max) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : 0;
}

const port = Number(process.env.PORT || 2567);
const httpServer = createServer();
const gameServer = new Server({
  transport: new WebSocketTransport({ server: httpServer })
});
gameServer.define("race", RaceRoom);
await gameServer.listen(port);
console.log(`NEON GRID multiplayer server listening on ${port}`);
