/* Input: click a hand card, then click a glowing lane. Hero spells
   (heal/shield/draw/storm) fire on the second click of the card itself.
   Keyboard mirrors everything: 1-5, arrows, Enter, Space, R, M. */
'use strict';

LD.tryPlaySelected = function (run, lane) {
  const duel = run.duel;
  if (!duel || duel.busy || duel.over || duel.selected < 0) return false;
  const def = LD.CARD_BY_ID[duel.hero.hand[duel.selected]];
  if (!def) return false;
  if (def.cost > duel.hero.energy) {
    LD.toast('Koin tidak cukup untuk ' + def.name + ' (butuh ' + def.cost + ')');
    return false;
  }
  const legal = LD.legalLanes(run);
  if (!legal.includes(lane)) {
    if (LD.isSpell(def) && (def.kind === 'poison' || def.kind === 'stun')) {
      LD.toast('Pilih jalur lawan yang ada makhluknya');
    } else if (!LD.isSpell(def)) {
      LD.toast('Jalur itu sudah terisi — pilih jalur kosong');
    }
    return false;
  }
  const handIndex = duel.selected;
  duel.selected = -1;
  const played = LD.playCard(run, duel.hero, handIndex, lane);
  if (played) {
    LD.say(run, 'Kamu memainkan ' + def.name + '.',
      'Koin tersisa ' + duel.hero.energy + '. Mainkan lagi atau akhiri giliran (Space).');
    LD.render(run);
    LD.checkDuelEnd(run);
  }
  return played;
};

LD.selectHand = function (run, index) {
  const duel = run.duel;
  if (!duel || duel.busy || duel.over) return;
  const def = LD.CARD_BY_ID[duel.hero.hand[index]];
  if (!def) return;
  LD.audio.unlock();
  if (duel.selected === index) {
    /* Second click: hero spells fire immediately. */
    const legal = LD.legalLanes(run);
    if (legal.includes(-1)) { LD.tryPlaySelected(run, -1); return; }
    duel.selected = -1;
    LD.render(run);
    return;
  }
  duel.selected = index;
  LD.audio.pick();
  if (def.cost > duel.hero.energy) {
    LD.say(run, def.name + ' butuh ' + def.cost + ' koin.',
      'Koinmu ' + duel.hero.energy + '. Tunggu ronde berikutnya atau pilih kartu lain.');
  } else if (!LD.isSpell(def)) {
    const counter = duel.intent && LD.suitBonus(def.suit, duel.intent.suit) > 0;
    LD.say(run, def.name + ' dipilih — klik jalur kosong.',
      counter
        ? 'Suit ' + LD.SUITS[def.suit].name + ' meng-counter niat lawan! Taruh di ' +
          LD.LANE_NAMES[duel.intent.lane].toLowerCase() + ' untuk +2 ATK.'
        : 'Perhatikan cuaca (' + duel.weather.text + ') dan niat lawan di kanan atas.');
  } else if (def.kind === 'poison' || def.kind === 'stun') {
    LD.say(run, def.name + ' dipilih — klik jalur lawan.',
      'Target makhluk lawan yang paling berbahaya.');
  } else {
    LD.say(run, def.name + ' dipilih — klik kartunya lagi untuk memakai.',
      def.text);
  }
  LD.render(run);
};

LD.bindInput = function (run) {
  document.addEventListener('click', function (ev) {
    LD.audio.unlock();
    const actionEl = ev.target.closest('[data-action]');
    if (actionEl) {
      const action = actionEl.getAttribute('data-action');
      if (action === 'start' || action === 'restart') { LD.restartRun(run); return; }
      if (action === 'draft') {
        const idx = parseInt(actionEl.getAttribute('data-index'), 10);
        if (run.draftIds && run.draftIds[idx]) LD.pickDraft(run, run.draftIds[idx]);
        return;
      }
      if (action === 'relic') {
        const idx = parseInt(actionEl.getAttribute('data-index'), 10);
        if (run.relicIds && run.relicIds[idx]) LD.pickRelic(run, run.relicIds[idx]);
        return;
      }
    }
    if (ev.target.closest('#muteBtn')) {
      const muted = LD.audio.toggleMute();
      $('muteBtn').textContent = muted ? 'SUARA OFF' : 'SUARA ON';
      return;
    }
    if (run.phase !== 'duel') return;
    if (ev.target.closest('#endTurnBtn')) { LD.endHeroTurn(run); return; }
    const handEl = ev.target.closest('[data-hand]');
    if (handEl) {
      LD.selectHand(run, parseInt(handEl.getAttribute('data-hand'), 10));
      return;
    }
    const laneEl = ev.target.closest('[data-lane]');
    if (laneEl && run.duel.selected >= 0) {
      LD.tryPlaySelected(run, parseInt(laneEl.getAttribute('data-lane'), 10));
    }
  });

  document.addEventListener('keydown', function (ev) {
    const key = ev.key;
    if (key === 'm' || key === 'M') {
      const muted = LD.audio.toggleMute();
      $('muteBtn').textContent = muted ? 'SUARA OFF' : 'SUARA ON';
      return;
    }
    if (key === 'r' || key === 'R') {
      if (run.phase !== 'title') LD.restartRun(run);
      return;
    }
    if (run.phase === 'title' && (key === 'Enter' || key === ' ')) {
      ev.preventDefault();
      LD.restartRun(run);
      return;
    }
    if (run.phase === 'draft' && ['1', '2', '3'].includes(key)) {
      const idx = parseInt(key, 10) - 1;
      if (run.draftIds && run.draftIds[idx]) LD.pickDraft(run, run.draftIds[idx]);
      return;
    }
    if (run.phase === 'relic' && ['1', '2', '3'].includes(key)) {
      const idx = parseInt(key, 10) - 1;
      if (run.relicIds && run.relicIds[idx]) LD.pickRelic(run, run.relicIds[idx]);
      return;
    }
    if (run.phase !== 'duel') return;
    const duel = run.duel;
    if (key >= '1' && key <= '7') {
      LD.selectHand(run, parseInt(key, 10) - 1);
    } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
      ev.preventDefault();
      duel.laneCursor = (duel.laneCursor + (key === 'ArrowRight' ? 1 : 2)) % 3;
      LD.render(run);
    } else if (key === 'Enter') {
      ev.preventDefault();
      const legal = LD.legalLanes(run);
      LD.tryPlaySelected(run, legal.includes(-1) ? -1 : duel.laneCursor);
    } else if (key === ' ') {
      ev.preventDefault();
      LD.endHeroTurn(run);
    } else if (key === 'Escape') {
      duel.selected = -1;
      LD.render(run);
    }
  });

  window.addEventListener('resize', LD.fitStage);
};

LD.restartRun = function (run) {
  const fresh = LD.newRun();
  run.stage = fresh.stage;
  run.deckIds = fresh.deckIds;
  run.relics = fresh.relics;
  run.stats = fresh.stats;
  run.draftIds = null;
  run.relicIds = null;
  LD.hideOverlay();
  LD.audio.unlock();
  LD.audio.turn();
  LD.startDuel(run);
};
