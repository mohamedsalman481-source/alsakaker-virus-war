# ALSAKAKER: Virus War

An original, fully English, browser arcade adventure starring **Layla and Layali**. Defend the deck against falling toy-like viruses, switch between evolving blasters, and face five different bosses across 19 missions.

## Play locally

No build, package installation, server account, API key, CDN or paid service is required. Use a static HTTP server; ES modules do not run reliably when opening `index.html` with `file://`.

For this development checkout:

```sh
python3 -m http.server 8080 --directory dist
```

Then open `http://localhost:8080`.

For the exported GitHub ZIP, `index.html` is already at the archive root. Serve that root instead:

```sh
python3 -m http.server 8080
```

## Publish on GitHub Pages

1. Unzip **ALSAKAKER-Virus-War-GitHub.zip**.
2. Upload its **contents**, including `index.html`, the JS files, `assets/`, `audio/`, and `.nojekyll`, into the root of your repository. Do not upload the ZIP itself.
3. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and **/(root)**, then save.
4. Open the Pages URL once GitHub finishes deploying. Relative asset paths support a repository subdirectory.

For HTML5 game portals, upload **ALSAKAKER-Virus-War-HTML5.zip**. It also has `index.html` at its root. The game resizes to its containing viewport; allow audio after a user gesture and optionally full screen.

## What is included

- 19 sequential missions in Bubble Bay, Helwan Skyline, Mayo Gardens, Frosty Lab and Neon Core.
- 12 enemy archetypes plus splitter children; varied formations, aimed shots, armor, cloaking, drains, bombs and three required core keys in mission 18.
- Bubble Kraken, Smog Zeppelin, Vine Hydra, Cryo Reactor and Queen Vector, with separate guards, exposed cores and changing phases.
- Six weapons with three functional tiers: rapid bubbles, spread sparks, piercing beam, chain lightning, slowing frost and homing stars.
- Two equipped weapon slots, gold upgrades and six shared cosmetic outfits.
- Two separately rigged heroes, running and aiming motion, recoil and an eight-second companion burst.
- A farther camera and wider landscape arena. Portrait has a separate control deck and its own enemy population cap.
- Arcade and Expert modes, five hearts, checkpoints, three-star goals, replay and local save.
- Six original music loops, live synthesized effects and short stock synthetic English callouts.
- A free Blaster Lab for all six Tier 3 weapons; it never banks campaign rewards.

## Controls

| Action | Desktop | Touch |
|---|---|---|
| Move | A / D, left / right arrows, or drag | Drag horizontally on the arena or movement pad |
| Fire | Automatic by default; Space if disabled | Automatic by default; hold Fire if disabled |
| Dash | Shift | Dash button |
| Swap | Q | Swap button |
| Team Burst | E when charged | Team button when charged |
| Pause | Escape or pause button | Pause button |

The actual game canvas ends above the mobile control deck. Orientation changes preserve entity positions. Leaving the tab pauses play. Music starts after a user gesture.

## Source layout

`game.js` is a DOM-free deterministic simulation. `data.js` defines the campaign, weapons, enemies, unlocks and cosmetics. `renderer.js` assembles the separate sprites. `fx.js` handles temporary effects and `audio.js` handles mixing and SFX. `store.js` validates browser saves and prevents duplicate mission payouts. `app.js` owns the UI and fixed-step game loop.

The development checkout keeps these files in `dist/`. The GitHub export puts them at root and rewrites development imports accordingly. No minification or proprietary engine is needed.

## Development checks

Requires a current Node.js release, with no third-party npm dependencies:

```sh
npm test
npm run check
npm run simulate
```

`simulate` is an actual-input bot play-through for balance exploration, not a proof of human difficulty or an automated guarantee of victory. The bot can lose. `--portrait` and `--expert` may be appended to `node scripts/simulate.mjs`.

Music regeneration scripts and exact production credits are in `source/audio/`. They require NumPy, SciPy and FFmpeg only when regenerating assets; the shipped game does not.

## Saves and limits

Progress stays in this browser and origin under `alsakaker-virus-war-v1`. There is no cloud sync. Private browsing, clearing site data, changing the URL or using another device starts a separate save. Failed missions do not bank gold; checkpoint retries restore the checkpoint’s run earnings. Cosmetics do not change hitboxes or stats.

Tested through browser interaction at desktop and representative phone viewport sizes. This is a complete original small web game, not a native app store binary. No claim is made of device-lab testing or parity with a commercial console production.

See `LICENSE.txt`, `CREDITS.md` and `docs/PRODUCTION.md` for rights and production details.
