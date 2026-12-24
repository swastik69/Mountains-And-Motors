/* Mountains & Motors: the ride rooms. One small room object per five-number code. Nothing is stored.
   ORIGINS lists the web addresses the game may be played from. With an ASSETS binding this also serves the game itself. */
import { DurableObject } from "cloudflare:workers";
const MAX = 10;
export class Room extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.rate = new Map(); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("i", "o")); }
  async fetch(req) {
    const [client, ws] = Object.values(new WebSocketPair()), here = this.live();
    if (here.length >= MAX || (here.length && new URL(req.url).searchParams.has("new"))) {
      ws.accept(); ws.close(here.length >= MAX ? 4001 : 4002, "room"); return new Response(null, { status: 101, webSocket: client });
    }
    const id = crypto.randomUUID().slice(0, 8);
    this.ctx.acceptWebSocket(ws); ws.serializeAttachment({ id, s: {} });
    ws.send(JSON.stringify({ t: "hi", id, peers: here.map(w => { const a = w.deserializeAttachment(); return [a.id, a.s]; }) }));
    return new Response(null, { status: 101, webSocket: client });
  }
  live() { return this.ctx.getWebSockets().filter(w => w.readyState === 1 && w.deserializeAttachment()); }
  webSocketMessage(ws, m) {
    if (typeof m !== "string" || m.length > 700) return;
    const a = ws.deserializeAttachment(); if (!a) return;
    const n = Date.now(), r = this.rate.get(a.id) || { t: n, k: 60 }; r.k = Math.min(60, r.k + (n - r.t) * .03); r.t = n; this.rate.set(a.id, r); if (r.k < 1) return; r.k--;
    let p; try { p = JSON.parse(m); } catch { return; } if (!p || typeof p !== "object" || Array.isArray(p)) return;
    const s = { ...a.s, ...p }; for (const k in s) if (s[k] === null) delete s[k]; if (JSON.stringify(s).length > 900) return;
    ws.serializeAttachment({ id: a.id, s }); this.tell(ws, JSON.stringify({ t: "p", id: a.id, s: p }));
  }
  tell(from, m) { for (const w of this.live()) if (w !== from) try { w.send(m); } catch {} }
  webSocketClose(ws) { const a = ws.deserializeAttachment(); if (a) { this.rate.delete(a.id); this.tell(ws, JSON.stringify({ t: "bye", id: a.id })); } try { ws.close(); } catch {} }
  webSocketError(ws) { this.webSocketClose(ws); }
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url), m = /^\/room\/(\d{5})$/.exec(u.pathname);
    if (!m) return env.ASSETS ? env.ASSETS.fetch(req) : new Response("Mountains & Motors ride rooms are open.\n", { status: u.pathname === "/" ? 200 : 404 });
    if (req.headers.get("Upgrade") !== "websocket") return new Response("Rooms are for the game only", { status: 426 });
    const o = req.headers.get("Origin") || "";
    if (o !== u.origin && !(env.ORIGINS || "").split(" ").includes(o)) return new Response("Not allowed", { status: 403 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
  }
};
