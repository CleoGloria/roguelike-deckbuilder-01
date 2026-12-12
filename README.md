# ☀ DAWNSPIRE

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/CleoGloria/roguelike-deckbuilder-01/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/CleoGloria/roguelike-deckbuilder-01/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Entered in [Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600) on make.fun.

**Climb 15 floors. Draft a card every floor. Slay the Hollow Sun.**

A complete, original roguelike deckbuilder that plays offline in a desktop
browser from static files. You are Wren, the Dawn Knight, climbing a sunlit
spire whose every floor offers a choice of rooms — battles, elites, shops,
rest fires, strange events, treasure — and a card draft after every fight.
Enemy intents are shown in giant bubbles before they hit, so every turn is a
plan: block the 13, or burn the knight down first?

## The game

- **15-floor branching map** — pick your road room by room; elites and
  treasure hold relics, shops thin your deck, rest fires heal or upgrade a
  card forever, and floor 15 is **☀ THE HOLLOW SUN**, the boss that ends
  the run. A slim spire-map rail stays visible during every fight.
- **38 cards, every one upgradeable** — attacks, skills and powers across
  common/uncommon/rare: multi-hit verses, Burn builds, Vulnerable + Final
  Verse executes, Block-scaling Riposte, energy engines, exhaust tricks.
  Draft 1 of 3 after every victory (or skip — a lean deck is a fast deck).
- **Card combat with readable intents** — 3 Energy, draw 5, Block that fades,
  Strength, Vulnerable (+50% taken), Weak (−25% dealt), Burn that ticks
  before enemies swing, powers that stay in play all fight.
- **12 enemy types + 3 elites + the boss** — Dew Slimes, Lamp Moths, Rust
  Knights, Petal Hydras… each with its own move set of attacks, multi-hits,
  blocks, buffs and debuffs, all telegraphed in intent bubbles.
- **12 relics** that bend the rules — +1 Energy crown, extra draw, Burn
  amplifiers, thorn mail, shop discounts, first-strike bonuses.
- **Shops, rest sites, 4 events** — buy cards and relics, remove weak cards,
  heal or smith at the fire, drink from the Singing Fountain.
- **Seeded runs** — the same seed climbs the same spire (`?seed=yourword`);
  win and the next climb is Ascension +1, harder every time. Best progress
  persists in `localStorage`.
- **Feel** — floating damage numbers, screen shake on big hits, card hover
  lift, drifting clouds, a rising sun, and a full WebAudio synth soundtrack
  of card snaps, sword hits and fanfares. No assets, no network.

## Controls

| Input | Action |
|---|---|
| Mouse click | Play a card · choose target enemy · pick rooms, drafts, shop items |
| 1–9 | Play the card in that hand slot |
| Tab | Cycle target enemy |
| Space / E | End turn |
| D | View your deck and relics |
| H | Help |
| M | Mute |
| Esc | Close overlay |

## Run it

No build step, no network, no assets — all art is canvas code and all sound
is WebAudio synthesis.

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Or open `game/index.html` through any static file server.

## Source layout — one job per file

| File | Job |
|---|---|
| `game/src/config.js` | All game data: 38 cards, 12 enemies, 3 elites, boss, 12 relics, 4 events |
| `game/src/random.js` | Seeded RNG (same seed, same spire) |
| `game/src/map.js` | 15-floor branching map generation, every room reachable |
| `game/src/state.js` | The rules: combat, intents, drafts, shop, rest, events, relics, win/lose |
| `game/src/render.js` | Canvas art: dawn sky, hero and monsters, big readable cards, intent bubbles, map, HUD |
| `game/src/input.js` | Keyboard + mouse, button hit-testing |
| `game/src/audio.js` | WebAudio synth: card snaps, hits, coins, fanfares, dawn pad |
| `game/src/shots.js` | Screenshot scenes staged through the real rules |
| `game/src/main.js` | Boot, game loop, action dispatch, floating numbers, shake |
| `main.ts` | Hands the game in: copies `game/` + `screenshots/` to `/output`, writes `dossier.json` |
| `vendor/makefun-game.ts` | The kit's dossier library, unchanged |

## License

MIT — see [LICENSE](LICENSE).
