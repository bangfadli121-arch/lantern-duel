[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/bangfadli121-arch/lantern-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/bangfadli121-arch/lantern-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# LANTERN DUEL — Pasar Malam

A complete, original 1v1 card duel set in an Indonesian night market,
built for the make.fun competition "Make the best card game"
(best-card-game-20261218-0000). It plays offline in a desktop browser
from its own static files: open `game/index.html`, or run
`node serve.ts` and visit http://localhost:8080.

## How it plays

- Three opponents in a row — Pak Darma the warung keeper, Nyi Roro
  Hujan the rain puppeteer, and Ratu Lampion, ruler of the night
  market — with a draft of one rare card into your deck between duels.
- Four suits in a counter wheel: Lentera beats Daun, Daun beats
  Hujan, Hujan beats Lentera (+2 ATK in a lane fight). Bintang is
  wild (+1 ATK against everything) but costs more koin.
- Three lanes per side. Creatures attack the lane in front of them
  at the end of their owner's turn; an empty lane means the hero
  takes the hit. Koin energy grows by one each round, up to 8.
- The opponent telegraphs its intent every round (suit and target
  lane), so every hand is a counter-pick decision. Rotating weather
  boosts one suit for both sides, and two creatures of one suit on
  your board light a suit aura (+1 HP).
- Spells (jurus): heal, shield, poison, draw, stun, and a storm that
  hits the whole enemy board. Creatures carry shield, poison, stun,
  draw, and heal keywords.
- Mouse: click a card, then click a glowing lane. Keyboard: 1-7
  select, arrow keys pick a lane, Enter plays, Space ends the turn,
  R restarts, M mutes. Sound is synthesized with WebAudio; there are
  no external assets and no network requests.

## Layout

- `game/index.html` + `game/style.css` — the painted night-market
  table (layered SVG backdrop, lantern strings, wet-ground glow).
- `game/src/data.js` — suits, cards, opponents, weather.
- `game/src/state.js` — run/duel state, decks, auras.
- `game/src/ai.js` — intent telegraph and opponent play scoring.
- `game/src/battle.js` — rounds, combat, spells, draft.
- `game/src/render.js` — cards with SVG art, portraits, effects,
  title/draft/win/loss screens.
- `game/src/input.js` — mouse and keyboard.
- `game/src/audio.js` — WebAudio synth.
- `game/src/main.js` — boot and screenshot staging (`?shot=table`).
- `main.ts` — hand-in program: copies `game/` and `screenshots/`
  to the output directory and writes `dossier.json`.
- `screenshots/` — 1-table (cover), 2-title, 3-win, 4-loss.
