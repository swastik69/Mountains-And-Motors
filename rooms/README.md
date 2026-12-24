# Riding with friends

A small Cloudflare server that keeps the ride rooms. Up to ten riders share a room by typing its five-number code. It introduces the phones to each other and passes on waves, horns and messages. It saves nothing.

After the introduction, riding positions and voices travel straight between the phones, and the server goes to sleep. Only when two phones cannot reach each other do their positions come through here. Voices never do.

The game on GitHub Pages already uses the one at `mountains-and-motors-rooms.swastik69.workers.dev`. It only answers the addresses listed under `ORIGINS` in [`wrangler.jsonc`](wrangler.jsonc).

**What the free plan allows:** a room where all phones reach each other directly uses almost nothing. Rooms that need the server for positions can run for roughly 28 hours a day, all of them together. If the limit is ever reached, rooms stop working until midnight UTC (5:30 in the morning in India). Riding alone is never affected.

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
