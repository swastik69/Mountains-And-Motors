# Riding with friends

A small Cloudflare server that keeps the ride rooms. Up to ten riders share a room by typing its five-number code. It passes positions, waves and horns between them and saves nothing.

The game on GitHub Pages already uses the one at `mountains-and-motors-rooms.swastik69.workers.dev`. It only answers the addresses listed under `ORIGINS` in [`wrangler.jsonc`](wrangler.jsonc).

**What the free plan allows:** Cloudflare's free limits work out to roughly 28 hours of open riding rooms a day, counted across all rooms together. After that, rooms stop working until midnight UTC (5:30 in the morning in India). Riding alone is never affected.

## Run your own

You need Node.js and a free Cloudflare account. Put the address your game is played from into `ORIGINS`, then:

```sh
cd rooms
npm install
npm run dev               # try it on your computer
npx wrangler login
npm run deploy            # prints the address of your room server
```

Then build the game with that address:

```sh
LINK=https://your-game-address/ ROOMS=wss://your-room-server python3 web/build.py
```

To host the game and the rooms together on Cloudflare instead, run `python3 web/build.py` and then `npm run deploy:game` inside `rooms`.
