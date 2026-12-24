# Riding with friends

A small Cloudflare server that hosts the game and its rooms. Up to ten riders can share a room.

You need Node.js, Python 3 and a free Cloudflare account. From the main folder of the repository:

```sh
python3 web/build.py      # puts the game into rooms/public
cd rooms
npm install
npm run dev               # try it on your computer
npx wrangler login
npm run deploy            # prints your public link
```
