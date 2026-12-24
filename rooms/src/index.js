/* Mountains & Motors: the ride rooms. One small room object per five-number code. Nothing is stored.
   The room introduces the phones to each other ("to" messages). After that, places and voices travel straight
   between the phones, and the room sleeps. Only riders whose phones cannot reach each other send their place through here.
   ORIGINS lists the web addresses the game may be played from. With an ASSETS binding this also serves the game itself. */
import { DurableObject } from "cloudflare:workers";
const MAX = 10;
export class Room extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.rate = new Map(); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("i", "o")); }
  async fetch(req) {
    const [client, ws] = Object.values(new WebSocketPair()), q = new URL(req.url).searchParams;
    /* a phone that lost its signal for a moment comes back as the same rider. The key proves it */
    let id = /^[0-9a-f]{8}$/.test(q.get("id") || "") ? q.get("id") : "", key = (q.get("key") || "").slice(0, 32);
    const was = id && this.live().find(w => w.deserializeAttachment().id === id);
    if (was) { if (key && was.deserializeAttachment().key === key) { was.serializeAttachment(null); try { was.close(4003, "again"); } catch {} } else id = ""; }
    if (!id) id = crypto.randomUUID().slice(0, 8);
    const here = this.live();
    if (here.length >= MAX || (here.length && q.has("new"))) {
      ws.accept(); ws.close(here.length >= MAX ? 4001 : 4002, "room"); return new Response(null, { status: 101, webSocket: client });
    }
    this.ctx.acceptWebSocket(ws); ws.serializeAttachment({ id, key, s: {} });
    ws.send(JSON.stringify({ t: "hi", v: 2, id, peers: here.map(w => { const a = w.deserializeAttachment(); return [a.id, a.s]; }) }));
    return new Response(null, { status: 101, webSocket: client });
  }
  live() { return this.ctx.getWebSockets().filter(w => w.readyState === 1 && w.deserializeAttachment()); }
  webSocketMessage(ws, m) {
    if (typeof m !== "string" || m.length > 9000) return;
    const a = ws.deserializeAttachment(); if (!a) return;
    const n = Date.now(), r = this.rate.get(a.id) || { t: n, k: 60 }; r.k = Math.min(60, r.k + (n - r.t) * .03); r.t = n; this.rate.set(a.id, r); if (r.k < 1) return; r.k--;
    let p; try { p = JSON.parse(m); } catch { return; } if (!p || typeof p !== "object" || Array.isArray(p)) return;
    if (typeof p.to === "string") { /* a note for one rider: how to reach my phone */
      if (!p.d || typeof p.d !== "object") return;
      const w = this.live().find(w => w !== ws && w.deserializeAttachment().id === p.to);
      if (w) try { w.send(JSON.stringify({ t: "sg", id: a.id, d: p.d })); } catch {}
      return;
    }
    if (m.length > 700) return;
    const s = { ...a.s, ...p }; for (const k in s) if (s[k] === null) delete s[k]; if (JSON.stringify(s).length > 900) return;
    ws.serializeAttachment({ id: a.id, key: a.key, s }); this.tell(ws, JSON.stringify({ t: "p", id: a.id, s: p }));
  }
  tell(from, m) { for (const w of this.live()) if (w !== from) try { w.send(m); } catch {} }
  webSocketClose(ws, code) { const a = ws.deserializeAttachment(); if (a) { this.rate.delete(a.id); this.tell(ws, JSON.stringify({ t: "bye", id: a.id, end: code === 1000 || code === 1001 })); } try { ws.close(); } catch {} }
  webSocketError(ws) { this.webSocketClose(ws); }
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url), m = /^\/room\/(\d{5})$/.exec(u.pathname);
    if (!m) return env.ASSETS ? env.ASSETS.fetch(req) : new Response("Mountains & Motors ride rooms are open.\n", { status: u.pathname === "/" ? 200 : 404 });
    if (req.headers.get("Upgrade") !== "websocket") return new Response("Rooms are for the game only", { status: 426 });
    const o = req.headers.get("Origin") || "";
    if (o !== u.origin && !(env.ORIGINS || "").split(" ").includes(o)) return new Response("Not allowed", { status: 403 });
    /* nobody gets to try many codes in a row */
    if (env.JOINS && !(await env.JOINS.limit({ key: req.headers.get("CF-Connecting-IP") || "?" })).success) return new Response("Too many tries. Wait a minute.", { status: 429 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
  }
};
