/* Boot: dress the backdrop, start a run on the title screen, and support
   ?shot=title|table|win|loss staging so screenshots are real renders of
   this same code in a rich mid-duel state. */
'use strict';

function stageShot(run, shot) {
  LD.rng.reseed(20261218);
  if (shot === 'title') {
    run.phase = 'title';
    LD.startDuel(run);
    run.phase = 'title';
    LD.showTitle(run);
    return;
  }
  if (shot === 'table') {
    run.stage = 1;
    run.deckIds = LD.START_DECK.concat(['garuda-lampion']);
    LD.startDuel(run);
    const duel = run.duel;
    duel.round = 5;
    duel.weather = LD.WEATHERS[1];           // GERIMIS: Hujan +1 ATK
    duel.hero.hp = 14; duel.hero.shield = 4;
    duel.foe.hp = 16; duel.foe.shield = 0;
    duel.hero.maxEnergy = 7; duel.hero.energy = 5;
    duel.foe.maxEnergy = 7; duel.foe.energy = 7;
    duel.hero.lanes = [
      LD.makeCreature(LD.CARD_BY_ID['rubah-warung']),
      LD.makeCreature(LD.CARD_BY_ID['ular-sungai']),
      LD.makeCreature(LD.CARD_BY_ID['kura-sirih'])
    ];
    duel.hero.lanes[1].hp = 2;
    duel.foe.lanes = [
      LD.makeCreature(LD.CARD_BY_ID['ngengat-ember']),
      LD.makeCreature(LD.CARD_BY_ID['burung-hantu']),
      LD.makeCreature(LD.CARD_BY_ID['rusa-pandan'])
    ];
    duel.foe.lanes[0].hp = 1;
    duel.foe.lanes[2].poison = 2;
    LD.refreshAuras(duel.hero);
    LD.refreshAuras(duel.foe);
    duel.hero.hand = ['garuda-lampion', 'hujan-badai', 'katak-daun', 'kijang-komet', 'teh-jahe'];
    duel.foe.hand = ['a', 'b', 'c', 'd'].map(function () { return 'kucing-lampion'; });
    duel.intent = { suit: 'daun', lane: 1 };
    duel.selected = 0;
    duel.laneCursor = 1;
    run.stats = { played: 9, kills: 4, damageDealt: 21, rounds: 9, duelsWon: 1 };
    LD.say(run, 'Garuda Lampion dipilih — counter niat Daun!',
      'Lentera mengalahkan Daun (+2 ATK). Cuaca gerimis menguatkan Hujan +1. Klik jalur untuk menaruhnya.');
    LD.render(run);
    return;
  }
  if (shot === 'win' || shot === 'loss') {
    run.stage = shot === 'win' ? 2 : 1;
    LD.startDuel(run);
    const duel = run.duel;
    duel.round = 8;
    duel.hero.lanes = [
      LD.makeCreature(LD.CARD_BY_ID['garuda-lampion']),
      LD.makeCreature(LD.CARD_BY_ID['naga-sate']),
      null
    ];
    duel.foe.lanes = [null, LD.makeCreature(LD.CARD_BY_ID['rusa-pandan']), null];
    duel.hero.hp = shot === 'win' ? 9 : 0;
    duel.foe.hp = shot === 'win' ? 0 : 11;
    run.stats = shot === 'win'
      ? { played: 34, kills: 17, damageDealt: 68, rounds: 21, duelsWon: 3 }
      : { played: 18, kills: 8, damageDealt: 33, rounds: 12, duelsWon: 1 };
    LD.render(run);
    if (shot === 'win') { run.phase = 'win'; LD.showWin(run); LD.fxCelebration(); }
    else { run.phase = 'loss'; LD.showLoss(run); }
  }
}

(function boot() {
  LD.fitStage();
  LD.dressBackdrop();
  LD.fx.start();
  const run = LD.newRun();
  LD.currentRun = run;
  LD.bindInput(run);
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot) {
    stageShot(run, shot);
  } else {
    LD.startDuel(run);
    run.phase = 'title';
    LD.showTitle(run);
  }
  window.LD_RUN = run;   // handy for playtest automation
})();
