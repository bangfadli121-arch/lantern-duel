/* Opponent brain. Two jobs:
   1. Telegraph an intent at round start (suit + lane it wants), so the
      player can counter-pick a lane and a suit before committing koin.
   2. Spend its koin on the plays that score best: lethal first, then
      killing trades with suit advantage, blocking a lethal lane, healing
      when hurt, storming a wide player board. Later opponents are bolder. */
'use strict';

LD.planIntent = function (run) {
  const duel = run.duel;
  const foe = duel.foe;
  const affordable = foe.hand
    .map(id => LD.CARD_BY_ID[id])
    .filter(c => !LD.isSpell(c) && c.cost <= foe.maxEnergy + 1);
  let suit;
  if (affordable.length && LD.rng.next() < 0.8) {
    suit = LD.rng.pick(affordable).suit;
  } else {
    suit = LD.rng.pick(duel.opponent.deckBias);
  }
  /* Intent lane by personality: Darma blocks your strongest lane,
     Roro hunts a creature to poison/stun, Ratu rushes the empty lane. */
  let bestLane = 0, bestScore = -Infinity;
  for (let lane = 0; lane < 3; lane++) {
    const mine = foe.lanes[lane];
    const theirs = duel.hero.lanes[lane];
    let score = LD.rng.next() * 1.5;
    if (!mine) score += 3;
    if (!theirs) score += duel.opponent.face === 'ratu' ? 5 : 2.5;
    else {
      score += LD.suitBonus(suit, theirs.def.suit) * 2 - theirs.hp * 0.3;
      if (duel.opponent.face === 'darma') score += theirs.def.atk * 1.1;
      if (duel.opponent.face === 'roro') score += 2.6 + theirs.def.atk * 0.5;
    }
    if (score > bestScore) { bestScore = score; bestLane = lane; }
  }
  duel.intent = { suit: suit, lane: bestLane };
  return duel.intent;
};

/* Score one creature play for the foe into a lane. Higher is better. */
function scoreCreaturePlay(run, def, lane) {
  const duel = run.duel;
  const hero = duel.hero, foe = duel.foe;
  const aggression = duel.opponent.aggression;
  const defender = hero.lanes[lane];
  let atk = def.atk + (duel.weather.suit === def.suit ? 1 : 0);
  let score = atk * 1.1 + def.hp * 0.8 - def.cost * 0.4;
  if (duel.intent && lane === duel.intent.lane) score += 1.2;
  if (defender) {
    const dealt = atk + LD.suitBonus(def.suit, defender.def.suit);
    if (dealt >= defender.hp) score += 4 + defender.def.atk;      // winning trade
    else score += dealt * 0.35;
    const back = LD.effectiveAtk(duel, defender, hero) + LD.suitBonus(defender.def.suit, def.suit);
    if (back >= def.hp && !def.shield) score -= 2.2;              // dies on the crack-back
    if (def.stunOnPlay) score += 2;
    if (def.poison) score += 1.4;
  } else {
    score += atk * aggression * 0.9;                              // face damage pressure
    if (atk >= hero.hp + hero.shield) score += 30;                // lethal
  }
  /* Block a lane that would kill the foe next turn. */
  const threat = hero.lanes[lane];
  if (threat && !foe.lanes[lane]) {
    const incoming = LD.effectiveAtk(duel, threat, hero);
    if (incoming >= foe.hp + foe.shield) score += 18;
    else if (incoming >= 4) score += 2.5;
  }
  if (def.drawOnPlay) score += 1.6;
  if (def.shield) score += duel.opponent.face === 'darma' ? 2.6 : 1.2;
  if (def.healHeroOnPlay && foe.hp <= foe.maxHp - 4) {
    score += duel.opponent.face === 'darma' ? 4 : 2;
  }
  if (duel.opponent.face === 'roro' && (def.poison || def.stunOnPlay)) score += 3;
  if (duel.opponent.face === 'ratu' && !defender) score += atk * 0.8;
  /* Aura completion is worth real HP. */
  const sameSuit = foe.lanes.filter(c => c && c.def.suit === def.suit).length;
  if (sameSuit === 1) score += 2.4;
  return score;
}

function scoreSpellPlay(run, def) {
  const duel = run.duel;
  const hero = duel.hero, foe = duel.foe;
  const heroBoard = hero.lanes.filter(Boolean);
  const face = duel.opponent.face;
  if (face === 'darma' && (def.kind === 'heal' || def.kind === 'shield')) return 7;
  if (face === 'roro' && (def.kind === 'poison' || def.kind === 'stun' || def.kind === 'storm')) {
    if (heroBoard.length) return 6 + heroBoard.length * 1.5;
  }
  switch (def.kind) {
    case 'heal': return foe.hp <= foe.maxHp - def.amount ? 6 + (foe.maxHp - foe.hp) * 0.3 : -2;
    case 'shield': return foe.hp <= 9 ? 5.5 : 1.5;
    case 'draw': return foe.hand.length <= 3 ? 5 : 2;
    case 'storm': {
      if (!heroBoard.length) return -3;
      const kills = heroBoard.filter(c => c.hp <= def.amount).length;
      return 2 + kills * 4 + heroBoard.length * 1.2;
    }
    case 'poison': case 'stun': {
      if (!heroBoard.length) return -3;
      const biggest = Math.max.apply(null, heroBoard.map(c => c.def.atk));
      return 2.5 + biggest * 0.7;
    }
    default: return 0;
  }
}

/* Pick the foe's next play, or null when it should stop spending.
   Returns {handIndex, lane} — lane -1 for hero-target spells. */
LD.chooseFoePlay = function (run) {
  const duel = run.duel;
  const foe = duel.foe;
  let best = null, bestScore = 1.5;   // pass threshold: keep only truly weak cards
  foe.hand.forEach(function (id, handIndex) {
    const def = LD.CARD_BY_ID[id];
    if (def.cost > foe.energy) return;
    if (LD.isSpell(def)) {
      const lane = (def.kind === 'poison' || def.kind === 'stun')
        ? bestTargetLane(run) : -1;
      if ((def.kind === 'poison' || def.kind === 'stun') && lane < 0) return;
      const s = scoreSpellPlay(run, def);
      if (s > bestScore) { bestScore = s; best = { handIndex: handIndex, lane: lane }; }
    } else {
      for (let lane = 0; lane < 3; lane++) {
        if (foe.lanes[lane]) continue;
        const s = scoreCreaturePlay(run, def, lane);
        if (s > bestScore) { bestScore = s; best = { handIndex: handIndex, lane: lane }; }
      }
    }
  });
  return best;
};

function bestTargetLane(run) {
  const hero = run.duel.hero;
  let best = -1, bestAtk = -1;
  hero.lanes.forEach(function (c, lane) {
    if (c && c.def.atk > bestAtk) { bestAtk = c.def.atk; best = lane; }
  });
  return best;
}
