/* Battle flow: rounds, playing cards, lane combat, spells, poison,
   the foe's turn, duel end, and the rare draft between opponents.
   Rendering and effects are called through LD.render / LD.fx* hooks. */
'use strict';

LD.sleep = function (ms) { return new Promise(r => setTimeout(r, ms)); };

LD.say = function (run, main, sub) {
  run.duel.message = main;
  run.duel.subMessage = sub || '';
};

LD.beginRound = function (run, first) {
  const duel = run.duel;
  duel.round += 1;
  run.stats.rounds += 1;
  if (!first) {
    const idx = LD.WEATHERS.indexOf(duel.weather);
    duel.weather = LD.WEATHERS[(idx + 1 + LD.rng.int(2)) % LD.WEATHERS.length];
    LD.drawCard(duel.hero);
    LD.drawCard(duel.foe);
  }
  const energy = Math.min(8, 2 + duel.round);
  for (const side of [duel.hero, duel.foe]) {
    side.maxEnergy = energy;
    side.energy = energy;
    for (const c of side.lanes) if (c) c.justPlayed = false;
  }
  if (LD.hasRelic(run, 'koin-emas')) {
    duel.hero.maxEnergy = Math.min(9, energy + 1);
    duel.hero.energy = duel.hero.maxEnergy;
  }
  if (!first && LD.hasRelic(run, 'daun-penawar')) LD.healHero(run, duel.hero, 1);
  duel.selected = -1;
  LD.planIntent(run);
  const foeName = duel.opponent.name;
  if (first) {
    LD.say(run, 'Duel melawan ' + foeName + ' dimulai!',
      'Cuaca ' + duel.weather.name + ': ' + duel.weather.text +
      '. Niat lawan: suit ' + LD.SUITS[duel.intent.suit].name +
      ' ke ' + LD.LANE_NAMES[duel.intent.lane].toLowerCase() + '.');
  } else {
    LD.say(run, 'Ronde ' + duel.round + ' — ' + duel.weather.name,
      duel.weather.text + '. Niat ' + foeName + ': ' +
      LD.SUITS[duel.intent.suit].name + ' ke ' +
      LD.LANE_NAMES[duel.intent.lane].toLowerCase() + '. Koinmu ' + energy + '.');
  }
  LD.render(run);
};

/* ---------- damage ---------- */
LD.damageCreature = function (run, ownerSide, lane, amount, source) {
  const c = ownerSide.lanes[lane];
  if (!c || amount <= 0) return 0;
  if (c.shieldUp) {
    c.shieldUp = false;
    LD.fxOnCreature(c, 'PERISAI!', 'info');
    LD.audio.snap();
    return 0;
  }
  c.hp -= amount;
  LD.fxOnCreature(c, '-' + amount, 'dmg');
  LD.audio.hit();
  if (ownerSide === run.duel.foe) run.stats.damageDealt += amount;
  if (c.hp <= 0) {
    ownerSide.lanes[lane] = null;
    ownerSide.discard.push(c.def.id);
    if (ownerSide === run.duel.foe) run.stats.kills += 1;
    LD.fxBurstOnCreature(c);
    LD.audio.die();
    LD.refreshAuras(ownerSide);
  }
  return amount;
};

LD.damageHero = function (run, side, amount) {
  if (amount <= 0) return;
  let left = amount;
  if (side.shield > 0) {
    const absorbed = Math.min(side.shield, left);
    side.shield -= absorbed;
    left -= absorbed;
    LD.fxOnPortrait(side, 'PERISAI -' + absorbed, 'info');
  }
  if (left > 0) {
    side.hp -= left;
    LD.fxOnPortrait(side, '-' + left, 'dmg');
    LD.audio.hurt();
    if (side === run.duel.foe) run.stats.damageDealt += left;
  }
};

LD.healHero = function (run, side, amount) {
  const healed = Math.min(amount, side.maxHp - side.hp);
  side.hp += healed;
  if (healed > 0) { LD.fxOnPortrait(side, '+' + healed, 'heal'); LD.audio.heal(); }
  return healed;
};

/* ---------- playing cards ---------- */
function applyOnPlay(run, side, def, lane) {
  if (def.drawOnPlay) for (let i = 0; i < def.drawOnPlay; i++) LD.drawCard(side);
  if (def.healHeroOnPlay) LD.healHero(run, side, def.healHeroOnPlay);
  if (def.stunOnPlay) {
    const enemy = side === run.duel.hero ? run.duel.foe : run.duel.hero;
    const target = enemy.lanes[lane];
    if (target) { target.stunned = true; LD.fxOnCreature(target, 'PUSING!', 'info'); }
  }
}

LD.castSpell = function (run, side, def, lane) {
  const enemy = side === run.duel.hero ? run.duel.foe : run.duel.hero;
  LD.audio.spell();
  switch (def.kind) {
    case 'heal':
      LD.healHero(run, side, def.amount);
      if (def.draw) for (let i = 0; i < def.draw; i++) LD.drawCard(side);
      break;
    case 'shield':
      side.shield += def.amount;
      LD.fxOnPortrait(side, 'PERISAI +' + def.amount, 'info');
      break;
    case 'draw':
      for (let i = 0; i < def.amount; i++) LD.drawCard(side);
      LD.fxOnPortrait(side, 'TARIK ' + def.amount, 'info');
      break;
    case 'poison': {
      const t = enemy.lanes[lane];
      if (t) { t.poison += def.amount; LD.fxOnCreature(t, 'RACUN ' + def.amount, 'info'); }
      break;
    }
    case 'stun': {
      const t = enemy.lanes[lane];
      if (t) { t.stunned = true; LD.fxOnCreature(t, 'PUSING!', 'info'); }
      break;
    }
    case 'storm':
      for (let l = 0; l < 3; l++) {
        if (enemy.lanes[l]) LD.damageCreature(run, enemy, l, def.amount, def);
      }
      LD.fxStorm(side === run.duel.hero);
      break;
  }
};

/* Play a card from a side's hand. lane is required for creatures and for
   targeted spells; pass -1 for hero spells. Returns true when played. */
LD.playCard = function (run, side, handIndex, lane) {
  const duel = run.duel;
  const id = side.hand[handIndex];
  if (!id) return false;
  const def = LD.CARD_BY_ID[id];
  if (def.cost > side.energy) return false;
  if (!LD.isSpell(def) && side.lanes[lane]) return false;
  side.hand.splice(handIndex, 1);
  side.energy -= def.cost;
  if (side === duel.hero) run.stats.played += 1;
  if (LD.isSpell(def)) {
    side.discard.push(id);
    LD.castSpell(run, side, def, lane);
  } else {
    const creature = LD.makeCreature(def);
    creature.isHero = side === duel.hero;
    if (creature.isHero && def.cost >= 3 && LD.hasRelic(run, 'gendang-perang')) {
      creature.shieldUp = true;
    }
    side.lanes[lane] = creature;
    LD.audio.snap();
    applyOnPlay(run, side, def, lane);
    const auras = LD.refreshAuras(side);
    if (auras.includes(def.suit)) LD.fxOnCreature(creature, 'AURA ' + LD.SUITS[def.suit].name + '!', 'info');
  }
  LD.render(run);
  return true;
};

/* Which lanes are legal targets for the currently selected hero card? */
LD.legalLanes = function (run) {
  const duel = run.duel;
  if (duel.selected < 0) return [];
  const def = LD.CARD_BY_ID[duel.hero.hand[duel.selected]];
  if (!def || def.cost > duel.hero.energy) return [];
  if (!LD.isSpell(def)) {
    return [0, 1, 2].filter(l => !duel.hero.lanes[l]);
  }
  if (def.kind === 'poison' || def.kind === 'stun') {
    return [0, 1, 2].filter(l => !!duel.foe.lanes[l]);
  }
  return [-1];   // hero spell: click the card again or press Enter
};

/* ---------- combat ---------- */
async function sideAttacks(run, attacker, defender, isHeroSide) {
  const duel = run.duel;
  for (let lane = 0; lane < 3; lane++) {
    if (duel.over) return;
    const c = attacker.lanes[lane];
    if (!c) continue;
    if (c.stunned) {
      c.stunned = false;
      LD.fxOnCreature(c, 'PUSING…', 'info');
      LD.render(run);
      await LD.sleep(420);
      continue;
    }
    const target = defender.lanes[lane];
    let atk = LD.effectiveAtk(duel, c, attacker);
    let bonus = 0;
    if (target) {
      bonus = LD.suitBonus(c.def.suit, target.def.suit);
      if (bonus > 0 && isHeroSide && LD.hasRelic(run, 'bintang-penunjuk')) bonus += 1;
      atk += bonus;
    }
    LD.fxLunge(c, isHeroSide);
    await LD.sleep(300);
    if (target) {
      if (bonus > 0) LD.fxOnCreature(target, 'COUNTER +' + bonus + '!', 'info');
      LD.damageCreature(run, defender, lane, atk, c.def);
    } else {
      LD.damageHero(run, defender, atk);
    }
    LD.render(run);
    if (LD.checkDuelEnd(run)) return;
    await LD.sleep(300);
  }
}

function poisonTicks(run) {
  const duel = run.duel;
  for (const side of [duel.hero, duel.foe]) {
    for (let lane = 0; lane < 3; lane++) {
      const c = side.lanes[lane];
      if (c && c.poison > 0) {
        let tick = c.poison;
        if (side === duel.hero && LD.hasRelic(run, 'daun-penawar')) {
          tick = Math.max(0, tick - 1);
        }
        if (tick <= 0) continue;
        LD.fxOnCreature(c, 'RACUN -' + tick, 'dmg');
        /* Poison slips past shields: it is already inside. */
        c.hp -= tick;
        if (c.hp <= 0) {
          side.lanes[lane] = null;
          side.discard.push(c.def.id);
          if (side === duel.foe) run.stats.kills += 1;
          LD.fxBurstOnCreature(c);
          LD.refreshAuras(side);
        }
      }
    }
  }
}

/* Hero presses end turn: hero board attacks, foe plays, foe board
   attacks, poison ticks, next round begins. */
LD.endHeroTurn = async function (run) {
  const duel = run.duel;
  if (duel.busy || duel.over) return;
  duel.busy = true;
  duel.selected = -1;
  LD.say(run, 'Makhlukmu menyerang!', 'Suit yang unggul memberi +2 ATK di jalurnya.');
  LD.render(run);
  await LD.sleep(350);
  await sideAttacks(run, duel.hero, duel.foe, true);
  if (duel.over) { duel.busy = false; return; }

  LD.say(run, duel.opponent.name + ' berpikir…',
    'Niatnya tadi: ' + LD.SUITS[duel.intent.suit].name + ' ke ' +
    LD.LANE_NAMES[duel.intent.lane].toLowerCase() + '.');
  LD.render(run);
  await LD.sleep(500);

  let plays = 0;
  while (plays < 4 && !duel.over) {
    const move = LD.chooseFoePlay(run);
    if (!move) break;
    const def = LD.CARD_BY_ID[duel.foe.hand[move.handIndex]];
    LD.playCard(run, duel.foe, move.handIndex, move.lane);
    LD.say(run, duel.opponent.name + ' memainkan ' + def.name + '.',
      move.lane >= 0 ? 'Di ' + LD.LANE_NAMES[move.lane].toLowerCase() + '.' : 'Jurus kegelapan!');
    LD.render(run);
    plays++;
    await LD.sleep(560);
    if (LD.checkDuelEnd(run)) { duel.busy = false; return; }
  }

  LD.say(run, 'Makhluk ' + duel.opponent.name + ' menyerang!', 'Tahan jalurnya, jaga HP-mu.');
  LD.render(run);
  await LD.sleep(350);
  await sideAttacks(run, duel.foe, duel.hero, false);
  if (duel.over) { duel.busy = false; return; }

  poisonTicks(run);
  LD.render(run);
  if (LD.checkDuelEnd(run)) { duel.busy = false; return; }
  await LD.sleep(450);
  duel.busy = false;
  LD.beginRound(run, false);
  LD.audio.turn();
};

/* ---------- duel end & draft ---------- */
LD.checkDuelEnd = function (run) {
  const duel = run.duel;
  if (duel.over) return true;
  if (duel.foe.hp <= 0) {
    duel.over = true;
    run.stats.duelsWon += 1;
    LD.audio.win();
    LD.fxCelebration();
    if (run.stage >= LD.OPPONENTS.length - 1) {
      run.phase = 'win';
      LD.showWin(run);
    } else {
      run.phase = 'draft';
      LD.showDraft(run);
    }
    return true;
  }
  if (duel.hero.hp <= 0) {
    duel.over = true;
    run.phase = 'loss';
    LD.audio.lose();
    LD.showLoss(run);
    return true;
  }
  return false;
};

LD.draftChoices = function () {
  return LD.rng.shuffle(LD.RARES.slice()).slice(0, 3);
};

/* Two-step reward between duels: rare card first, then a passive relic.
   Both choices carry into every later duel of the run. */
LD.pickDraft = function (run, cardId) {
  run.deckIds.push(cardId);
  run.draftIds = null;
  LD.audio.draft();
  run.phase = 'relic';
  LD.showRelicDraft(run);
};

LD.relicChoices = function (run) {
  const owned = run.relics || [];
  return LD.rng.shuffle(LD.RELICS.filter(r => !owned.includes(r.id))).slice(0, 3);
};

LD.pickRelic = function (run, relicId) {
  if (!run.relics) run.relics = [];
  if (LD.RELIC_BY_ID[relicId] && !run.relics.includes(relicId)) {
    run.relics.push(relicId);
  }
  run.relicIds = null;
  run.stage += 1;
  LD.audio.draft();
  LD.hideOverlay();
  LD.startDuel(run);
};
