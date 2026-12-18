[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/bangfadli121-arch/lantern-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/bangfadli121-arch/lantern-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# LANTERN DUEL — Takhta Kegelapan

A complete, original 1v1 card duel set in a dark-fantasy kingdom of dragons, demons, knights and sorcerers,
built for the make.fun competition "Make the best card game"
(best-card-game-20261218-0000). It plays offline in a desktop browser
from its own static files: open `game/index.html`, or run
`node serve.ts` and visit http://localhost:8080.

## How it plays

- Three opponents in a row — Baron Darma the defensive fortress lord,
  Morvanna the poison-and-stun storm sorceress, and the Ratu
  Kegelapan, the aggressive ruler of the black throne. Each telegraphs
  intent differently and scores plays by personality. Between duels
  you draft one rare card into your deck, then one of three passive
  relics (extra koin, Lentera ATK, starting shield, poison ward,
  stronger counters, or shielded big creatures) that stays active
  for the rest of the run and shows in the HUD.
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
  R restarts, M mutes. Sound is synthesized with WebAudio. All art is
  local HD painted raster in `game/assets/`; no network requests.

## Layout

- `game/index.html` + `game/style.css` — HD painted pasar malam scene:
  cinematic rain-and-lantern background painting, translucent dark
  duel table over it, thin gold trim, full-bleed painted card art.
- `game/assets/` — background, 4 painted bust portraits, and 12 painted
  card artworks (kindred hue variants cover the rest of the deck).
- `game/src/data.js` — suits, cards, relics, opponents, weather.
- `game/src/state.js` — run/duel state, decks, auras, relic ATK.
- `game/src/ai.js` — personality intent telegraph and play scoring.
- `game/src/battle.js` — rounds, combat, spells, card + relic draft.
- `game/src/render.js` — HD painted portraits and card art, one-line
  relic HUD chips, effects, and title/draft/relic/win/loss screens.
- `game/src/input.js` — mouse and keyboard.
- `game/src/audio.js` — WebAudio synth.
- `game/src/main.js` — boot and screenshot staging (`?shot=table`).
- `main.ts` — hand-in program: copies `game/` and `screenshots/`
  to the output directory and writes `dossier.json`.
- `screenshots/` — 1-table (cover), 2-title, 3-win, 4-loss.
