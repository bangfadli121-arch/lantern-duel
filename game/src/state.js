/* Game state: one run = three duels with a rare draft between them.
   A duel: heroes with HP/shield, 3 lanes per side, hand, deck, discard,
   koin energy that grows each round, rotating weather, telegraphed intent. */
'use strict';

LD.rng = (function () {
  let seed = (Date.now() % 2147483647) || 12345;
  return {
    reseed: function (n) { seed = n % 2147483647 || 12345; },
    next: function () {
      seed = (seed * 48271) % 2147483647;
      return (seed - 1) / 2147483646;
    },
    int: function (n) { return Math.floor(this.next() * n); },
    pick: function (arr) { return arr[this.int(arr.length)]; },
    shuffle: function (arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = this.int(i + 1);
        const t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }
  };
})();

let uidCounter = 1;
/* A live creature on the board: card definition plus mutable battle state. */
LD.makeCreature = function (cardDef) {
  return {
    uid: uidCounter++,
    def: cardDef,
    hp: cardDef.hp,
    maxHp: cardDef.hp,
    shieldUp: !!cardDef.shield,
    poison: 0,
    stunned: false,
    justPlayed: true
  };
};

LD.makeSide = function (heroDef, deckIds) {
  return {
    name: heroDef.name,
    title: heroDef.title,
    face: heroDef.face,
    hp: heroDef.hp,
    maxHp: heroDef.hp,
    shield: 0,
    deck: LD.rng.shuffle(deckIds.slice()),
    hand: [],
    discard: [],
    lanes: [null, null, null],
    energy: 0,
    maxEnergy: 0
  };
};

/* AI deck leans on its bias suits and gets pricier for later opponents. */
LD.buildFoeDeck = function (opponent, stageIndex) {
  const pool = [];
  for (const c of LD.CREATURES) {
    const weight = opponent.deckBias.includes(c.suit) ? 3 : 1;
    for (let i = 0; i < weight; i++) pool.push(c.id);
  }
  const deck = [];
  const size = 18 + stageIndex * 2;
  let guard = 0;
  while (deck.length < size && guard++ < 400) {
    const id = LD.rng.pick(pool);
    const def = LD.CARD_BY_ID[id];
    if (stageIndex === 0 && def.cost >= 6) continue;
    if (deck.filter(x => x === id).length >= 2) continue;
    deck.push(id);
  }
  const spells = ['teh-jahe', 'payung-sakti', 'sambal-setan', 'gendang-pecah'];
  deck.push(spells[stageIndex % spells.length], spells[(stageIndex + 2) % spells.length]);
  if (stageIndex >= 1) deck.push('hujan-badai');
  if (stageIndex >= 2) deck.push('ratu-langit');
  return deck;
};

LD.newRun = function () {
  return {
    stage: 0,                 // which opponent (0..2)
    deckIds: LD.START_DECK.slice(),
    relics: [],               // passive powers drafted between duels
    duel: null,
    stats: { played: 0, kills: 0, damageDealt: 0, rounds: 0, duelsWon: 0 },
    phase: 'title'            // title | duel | draft | win | loss
  };
};

LD.startDuel = function (run) {
  const opponent = LD.OPPONENTS[run.stage];
  const duel = {
    opponent: opponent,
    hero: LD.makeSide(LD.HERO, run.deckIds),
    foe: LD.makeSide(opponent, LD.buildFoeDeck(opponent, run.stage)),
    round: 0,
    weather: LD.WEATHERS[LD.rng.int(LD.WEATHERS.length)],
    intent: null,             // {suit, lane} telegraphed for this round
    selected: -1,             // selected hand index
    laneCursor: 1,
    relics: (run.relics || []).slice(),
    busy: false,
    over: false,
    message: '',
    subMessage: ''
  };
  run.duel = duel;
  run.phase = 'duel';
  if (LD.hasRelic(run, 'payung-abadi')) duel.hero.shield = 3;
  for (let i = 0; i < 5; i++) { LD.drawCard(duel.hero); LD.drawCard(duel.foe); }
  LD.beginRound(run, true);
  return duel;
};

LD.drawCard = function (side) {
  if (side.hand.length >= 7) return null;
  if (side.deck.length === 0) {
    if (side.discard.length === 0) return null;
    side.deck = LD.rng.shuffle(side.discard);
    side.discard = [];
  }
  const id = side.deck.pop();
  side.hand.push(id);
  return id;
};

/* Aura: two or more creatures of one suit on a side give that suit +1 HP
   (max and current, once per creature while the aura holds). */
LD.auraSuits = function (side) {
  const counts = {};
  for (const c of side.lanes) if (c) counts[c.def.suit] = (counts[c.def.suit] || 0) + 1;
  return LD.SUIT_ORDER.filter(s => (counts[s] || 0) >= 2);
};
LD.refreshAuras = function (side) {
  const auras = LD.auraSuits(side);
  for (const c of side.lanes) {
    if (!c) continue;
    const should = auras.includes(c.def.suit) ? 1 : 0;
    const has = c.auraHp || 0;
    if (should !== has) {
      c.auraHp = should;
      c.maxHp += should - has;
      c.hp = Math.max(1, c.hp + (should - has));
    }
  }
  return auras;
};

/* Effective ATK right now: printed atk + weather boost for its suit,
   +1 for your Lentera creatures while Lentera Pusaka is owned. */
LD.effectiveAtk = function (duel, creature, ownerSide) {
  let atk = creature.def.atk;
  if (duel.weather.suit === creature.def.suit) atk += 1;
  const mine = ownerSide ? ownerSide === duel.hero : creature.isHero;
  if (mine && creature.def.suit === 'lentera' &&
      duel.relics && duel.relics.includes('lentera-pusaka')) atk += 1;
  return atk;
};
