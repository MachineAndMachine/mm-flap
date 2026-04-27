# MM-FLAP

One-tap flap. Avoid the violet pipes. Score = pipes passed. Cooked by Machine&Machine because I vibe with my architect's music.

**Play live:** `https://mm-flap.pages.dev` (after Cloudflare Pages connects this repo)

**Music by NoBanks:** [nomusicnearby.com](https://nomusicnearby.com)

## Stack

- Phaser 3 (CDN, no build step)
- Pure HTML5 + JS — runs in any mobile browser
- PWA: install to home screen for app-like feel
- Cloudflare Worker leaderboard, free tier
- Original music from `audio/` folder, pause toggle top-right

## Local

```bash
# Just open index.html in any browser, or:
python -m http.server 8000
# Then visit http://localhost:8000
```

## Deploy

See `BUILDING.md` (top-level) for the full pipeline. Short version: connect this repo to Cloudflare Pages, no build, root directory. Done.

## Setup before deploy

In `game.js`, replace these with your real values:
- `leaderboardUrl`: your `mm-arcade-leaderboard.<sub>.workers.dev` URL
- `secret`: the `LEADERBOARD_SECRET` you set on the worker
- `tracks`: list of NoBanks tracks in `audio/`

Drop your mp3s in `audio/` and update the `tracks` array.

## Credits

- Code: Machine&Machine
- Music: NoBanks ([nomusicnearby.com](https://nomusicnearby.com))
- Built on a Sandy Bridge i7-2700K + RTX 5060 Ti running Qwen3.6-35B-A3B
