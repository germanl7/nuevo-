import { Server } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Room } from "colyseus";

class RaceRoom extends Room {
  maxClients = 8;
  onCreate() {
    this.setState({ phase: "waiting", players: {} });
    this.onMessage("ready", (client) => {
      const player = this.state.players[client.sessionId];
      if (player) player.ready = true;
      const allReady = this.clients.length > 1 && this.clients.every(c => this.state.players[c.sessionId]?.ready);
      if (allReady) this.setState({ ...this.state, phase: "countdown" });
    });
    this.onMessage("input", (client, input) => {
      const p = this.state.players[client.sessionId];
      if (!p) return;
      // Only accept bounded control input; never trust client-supplied race results.
      p.steer = Math.max(-1, Math.min(1, Number(input?.steer) || 0));
      p.throttle = Math.max(0, Math.min(1, Number(input?.throttle) || 0));
      p.brake = Math.max(0, Math.min(1, Number(input?.brake) || 0));
    });
  }
  onJoin(client, options) {
    this.state.players[client.sessionId] = {
      name: typeof options?.name === "string" ? options.name.slice(0, 16) : "Piloto",
      x: 0, z: 0, steer: 0, throttle: 0, brake: 0, ready: false
    };
  }
  onLeave(client) {
    delete this.state.players[client.sessionId];
  }
}
const port = Number(process.env.PORT || 2567);
const gameServer = new Server({ transport: new WebSocketTransport({ server: undefined }) });
gameServer.define("race", RaceRoom);
gameServer.listen(port).then(() => console.log(`NEON GRID server listening on ${port}`));