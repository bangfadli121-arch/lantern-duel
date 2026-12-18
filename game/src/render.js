/* Rendering: painted backdrop dressing, portraits, cards with HD painted art,
   the full table re-render, floating numbers, canvas particles, and the
   title / draft / win / loss screens. Input lives in input.js. */
'use strict';

const $ = function (id) { return document.getElementById(id); };
LD.$ = $;

LD.fitStage = function () {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  $('stage').style.transform = 'translate(-50%,-50%) scale(' + scale + ')';
  LD.stageScale = scale;
};

/* ---------- backdrop dressing ---------- */
LD.dressBackdrop = function () {
  const stars = $('stars');
  if (!stars) { $('lanternStrings').innerHTML = ''; return; }
  let starSvg = '';
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % 1280, y = (i * 97) % 300;
    const r = 0.8 + ((i * 37) % 10) / 6;
    starSvg += '<circle cx="' + x + '" cy="' + y + '" r="' + r.toFixed(1) +
      '" fill="#ffeec4" opacity="' + (0.25 + ((i * 53) % 60) / 100).toFixed(2) + '"/>';
  }
  stars.innerHTML = starSvg;

  const colors = [
    ['#ffb35c', 'rgba(255,160,70,.55)'], ['#ff7a6b', 'rgba(255,110,90,.5)'],
    ['#7ad9c2', 'rgba(110,220,190,.45)'], ['#c9a7ff', 'rgba(190,150,255,.45)'],
    ['#ffd98a', 'rgba(255,210,120,.55)']
  ];
  const host = $('lanternStrings');
  host.innerHTML = '';
  const strings = [
    { x1: -20, y1: 66, x2: 560, y2: 30, sag: 58, n: 9 },
    { x1: 720, y1: 26, x2: 1300, y2: 78, sag: 64, n: 9 },
    { x1: 60, y1: 150, x2: 420, y2: 118, sag: 40, n: 6 },
    { x1: 880, y1: 122, x2: 1240, y2: 158, sag: 42, n: 6 }
  ];
  let colorIdx = 0;
  for (const s of strings) {
    for (let i = 0; i < s.n; i++) {
      const t = s.n === 1 ? 0.5 : i / (s.n - 1);
      const x = s.x1 + (s.x2 - s.x1) * t;
      const y = s.y1 + (s.y2 - s.y1) * t + Math.sin(t * Math.PI) * s.sag;
      const size = 17 + ((i * 29) % 13);
      const c = colors[colorIdx++ % colors.length];
      const el = document.createElement('div');
      el.className = 'lantern';
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      el.style.width = size + 'px';
      el.style.height = Math.round(size * 1.22) + 'px';
      el.style.background = 'radial-gradient(circle at 50% 38%,#fff6d8,' + c[0] + ' 58%,rgba(90,40,20,.9))';
      el.style.setProperty('--glow', c[1]);
      el.innerHTML = '<i></i>';
      host.appendChild(el);
    }
  }
};

/* ---------- icons & faces ---------- */
LD.suitIcon = function (suit, cls) {
  const shapes = {
    lentera: '<ellipse cx="12" cy="13" rx="7.5" ry="9" fill="#f0a24a" stroke="#8f3c10" stroke-width="1.6"/>' +
      '<rect x="8.5" y="1.5" width="7" height="3.4" rx="1" fill="#5c2e12"/>' +
      '<path d="M12 22v2.4" stroke="#d96a2b" stroke-width="1.8"/><circle cx="12" cy="13" r="3" fill="#fff3cf"/>',
    daun: '<path d="M20 4C11 4 4.5 9 4 19c9.5.5 15.5-5.5 16-15Z" fill="#6fa843" stroke="#33591c" stroke-width="1.6"/>' +
      '<path d="M5 19C9 13 13.5 8.5 19 5" stroke="#33591c" stroke-width="1.6" fill="none"/>',
    hujan: '<path d="M12 2.5c4.5 6 7 9.6 7 13a7 7 0 1 1-14 0c0-3.4 2.5-7 7-13Z" fill="#4aa3d9" stroke="#1d527a" stroke-width="1.6"/>' +
      '<path d="M8.5 14.5a3.6 3.6 0 0 0 3 4" stroke="#dff4ff" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    bintang: '<path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8Z" ' +
      'fill="#b78ae0" stroke="#5c3a8e" stroke-width="1.6" stroke-linejoin="round"/>'
  };
  return '<svg class="' + (cls || 'suitIcon') + '" viewBox="0 0 24 24" aria-hidden="true">' + shapes[suit] + '</svg>';
};

/* ---------- portraits: HD painted busts (assets/portrait-*.jpg) ---------- */
LD.faceSvg = function (face) {
  return '<img class="face faceImg" src="assets/portrait-' + face + '.jpg" alt="" draggable="false">';
};

/* ---------- card art: HD painted raster per archetype ----------
   Twelve paintings cover the deck; the rest reuse a kindred painting
   with a hue variant so no flat SVG creature is ever shown. */
LD.CARD_ART = {
  'kucing-lampion': 'imp-api', 'ngengat-ember': 'phoenix-api',
  'rubah-warung': 'vampir-lord', 'naga-sate': 'naga-raksasa',
  'katak-daun': 'ratu-samudra', 'kura-sirih': 'golem-batu',
  'rusa-pandan': 'pemanah-peri', 'beruang-bambu': 'raja-iblis',
  'kepiting-hujan': 'pembunuh-bayangan', 'burung-gerimis': 'ratu-es',
  'ular-sungai': 'warlock-racun', 'gurita-badai': 'hydra-badai',
  'burung-hantu': 'griffin-emas', 'kijang-komet': 'ksatria-naga',
  'ratu-langit': 'malaikat-jatuh', 'kuda-lumping': 'ksatria-gelap',
  'wayang-bintang': 'penyihir-arcana',
  'teh-jahe': 'ramuan-naga', 'payung-sakti': 'perisai-arcana',
  'sambal-setan': 'meteor-iblis', 'buku-catatan': 'kitab-mantra',
  'gendang-pecah': 'lonceng-kiamat', 'hujan-badai': 'badai-api',
  'minyak-urut': 'ramuan-phoenix',
  'garuda-lampion': 'paladin-cahaya', 'raksasa-beringin': 'titan-batu',
  'naga-muara': 'naga-badai-petir', 'penjaga-galaksi': 'lich-agung',
  'festival-cahaya': 'kiamat-api', 'jamu-dewa': 'mata-air-suci'
};
LD.cardArt = function (def) {
  const spec = (LD.CARD_ART[def.id] || 'paladin-cahaya').split(' ');
  return '<img class="artImg' + (spec[1] ? ' ' + spec[1] : '') +
    '" src="assets/card-' + spec[0] + '.jpg" alt="" draggable="false">';
};

/* ---------- big numerals (revision 9) ----------
   Fadli: orb medallions still ugly. Hearthstone pattern instead:
   a large filled icon behind a huge outlined numeral, no orb,
   no rim, no dome. Sword = ATK, heart-drop = HP, lantern = cost. */
LD.bigIcon = function (kind) {
  if (kind === 'atk') return '<svg class="bigIcon" viewBox="0 0 64 64" aria-hidden="true">' +
    '<defs><linearGradient id="ldBlade" x1="0" y1="1" x2="1" y2="0">' +
    '<stop offset="0" stop-color="#8a5a20"/><stop offset=".45" stop-color="#f6cf6b"/>' +
    '<stop offset=".72" stop-color="#fff3cf"/><stop offset="1" stop-color="#d99a2b"/></linearGradient></defs>' +
    '<path d="M14 50 L44 20 L58 6 L60 4 L58 18 L48 30 L22 54 Z" fill="url(#ldBlade)" ' +
    'stroke="#2a1402" stroke-width="2.4" stroke-linejoin="round"/>' +
    '<path d="M12 40 L24 52 L18 58 L6 46 Z" fill="#7a3c10" stroke="#2a1402" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<circle cx="9" cy="55" r="5" fill="#c41f1f" stroke="#2a1402" stroke-width="2"/></svg>';
  if (kind === 'hp') return '<svg class="bigIcon" viewBox="0 0 64 64" aria-hidden="true">' +
    '<defs><radialGradient id="ldHeart" cx=".38" cy=".26" r=".95">' +
    '<stop offset="0" stop-color="#ffb3a0"/><stop offset=".38" stop-color="#f04a3a"/>' +
    '<stop offset=".78" stop-color="#b81414"/><stop offset="1" stop-color="#6d0808"/></radialGradient></defs>' +
    '<path d="M32 60 C14 46 5 36 5 24 C5 13 13 6 21.5 6 C27 6 30.6 9.2 32 13 ' +
    'C33.4 9.2 37 6 42.5 6 C51 6 59 13 59 24 C59 36 50 46 32 60 Z" ' +
    'fill="url(#ldHeart)" stroke="#2a0406" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<ellipse cx="21" cy="18" rx="7" ry="4.4" fill="rgba(255,255,255,.55)" transform="rotate(-24 21 18)"/></svg>';
  return '<svg class="bigIcon" viewBox="0 0 64 64" aria-hidden="true">' +
    '<defs><radialGradient id="ldLamp" cx=".5" cy=".42" r=".72">' +
    '<stop offset="0" stop-color="#fff6d8"/><stop offset=".45" stop-color="#ffc95e"/>' +
    '<stop offset=".82" stop-color="#e07c1e"/><stop offset="1" stop-color="#9c4a08"/></radialGradient></defs>' +
    '<path d="M32 3 C46 10 52 20 52 32 C52 45 44 54 32 58 C20 54 12 45 12 32 ' +
    'C12 20 18 10 32 3 Z" fill="#f2a83c" stroke="#2a1402" stroke-width="2.6"/>' +
    '<path d="M32 5 C26 16 24 26 24 34 C24 44 27 52 32 57 M32 5 C38 16 40 26 40 34 ' +
    'C40 44 37 52 32 57" fill="none" stroke="rgba(122,58,8,.75)" stroke-width="2.2"/></svg>';
};
LD.bigNum = function (kind, value) {
  return LD.bigIcon(kind) + '<b class="bigNum">' + value + '</b>';
};

/* ---------- card DOM ---------- */
LD.cardHtml = function (def, opts) {
  opts = opts || {};
  const suit = LD.SUITS[def.suit];
  const atk = opts.atk != null ? opts.atk : def.atk;
  const hp = opts.hp != null ? opts.hp : def.hp;
  let stats;
  if (LD.isSpell(def)) {
    stats = '<div class="stats"><span class="spellKind">JURUS</span></div>';
  } else {
    stats = '<div class="stats">' +
      '<span class="stat atk' + (opts.atkBuffed ? ' buffed' : '') + '" title="Serangan">' + LD.bigNum('atk', atk) + '</span>' +
      '<span class="stat hp' + (opts.wounded ? ' wounded' : '') + '" title="Nyawa">' + LD.bigNum('hp', hp) + '</span></div>';
  }
  let status = '';
  if (opts.status && opts.status.length) {
    status = '<div class="statusRow">' + opts.status.map(function (s) {
      return '<span class="statusChip ' + s[0] + '">' + s[1] + '</span>';
    }).join('') + '</div>';
  }
  /* Name lives in its own banner next to the cost coin: never clipped,
     wraps to two lines inside the banner for long names. */
  return '<div class="card' + (opts.cls ? ' ' + opts.cls : '') + (def.rare ? ' rare' : '') +
    (LD.isSpell(def) ? ' spell' : '') + '"' +
    (opts.attrs || '') +
    ' style="--suitEdge:' + suit.edge + ';--suitInk:' + suit.ink + ';--artBg:' + suit.artBg +
    (opts.style || '') + '">' +
    '<div class="cHead"><div class="cost" title="Biaya koin">' + LD.bigNum('coin', def.cost) + '</div>' +
    '<div class="cName">' + def.name + '</div></div>' +
    '<div class="art">' + LD.cardArt(def) +
    (def.rare ? '<span class="rareTag">LANGKA</span>' : '') + status + '</div>' +
    '<div class="cFoot"><span class="suitTag">' + LD.suitIcon(def.suit) + suit.name + '</span>' +
    '<div class="cText">' + def.text + '</div></div>' + stats + '</div>';
};

function creatureStatus(c) {
  const out = [];
  if (c.shieldUp) out.push(['shield', 'PERISAI']);
  if (c.poison > 0) out.push(['poison', 'RACUN ' + c.poison]);
  if (c.stunned) out.push(['stun', 'PUSING']);
  return out;
}

function portraitHtml(run, side, isFoe) {
  const pct = Math.max(0, Math.min(1, side.hp / side.maxHp));
  let foot;
  if (isFoe) {
    const bias = run.duel.opponent.deckBias
      .filter(function (s, i, a) { return a.indexOf(s) === i; })
      .map(function (s) { return LD.suitIcon(s); }).join('');
    foot = '<div class="pFoot"><div class="traitText">' + run.duel.opponent.trait + '</div>' +
      'Deck lawan ' + side.deck.length + ' kartu' +
      '<div class="biasIcons" title="Suit andalan lawan">' + bias + '</div></div>';
  } else {
    const auras = LD.auraSuits(side);
    const relicCount = (run.relics || []).length;
    foot = '<div class="pFoot">Deck ' + side.deck.length + ' · Buangan ' + side.discard.length +
      '<br>Relic: ' + relicCount + ' aktif' +
      (auras.length
        ? '<br><span class="auraOn">Aura ' + auras.map(function (s) {
            return LD.SUITS[s].name;
          }).join(', ') + ' +1 HP</span>'
        : '<br>2 suit sama = aura +1 HP') + '</div>';
  }
  const emblem = isFoe ? '' : '<div class="portraitEmblem">' +
    LD.SUIT_ORDER.map(function (su) { return LD.suitIcon(su); }).join('') + '</div>';
  return LD.faceSvg(side.face) +
    '<div class="pName">' + side.name + '</div>' +
    '<div class="pTitle">' + side.title + '</div>' +
    '<div class="hpBar"><div class="hpFill" style="transform:scaleX(' + pct + ')"></div>' +
    '<div class="hpText"><span class="hpHeart"></span><b>' + Math.max(0, side.hp) +
    '</b><span class="hpMax">/ ' + side.maxHp + '</span></div></div>' +
    emblem + foot +
    (side.shield > 0 ? '<div class="shieldBadge">PERISAI ' + side.shield + '</div>' : '');
}

function lanesHtml(run, side, isFoe) {
  const duel = run.duel;
  const legal = isFoe ? [] : LD.legalLanes(run);
  const spellTarget = duel.selected >= 0 &&
    LD.isSpell(LD.CARD_BY_ID[duel.hero.hand[duel.selected]]);
  return side.lanes.map(function (c, lane) {
    let cls = 'lane';
    if (isFoe && duel.intent && duel.intent.lane === lane) cls += ' intentLane';
    const targetable = spellTarget
      ? (isFoe && legal.includes(lane))
      : (!isFoe && legal.includes(lane));
    if (targetable) cls += ' targetable';
    if (!isFoe && duel.laneCursor === lane && duel.selected >= 0) cls += ' targetable';
    let inner = '<div class="laneLabel">' + LD.LANE_NAMES[lane] + '</div>';
    if (!c) {
      inner += '<div class="laneEmblem">' + LD.suitIcon('lentera', 'laneEmblemIcon') +
        '<span>' + LD.LANE_NAMES[lane] + '</span></div>';
    }
    if (c) {
      const effAtk = LD.effectiveAtk(duel, c, side);
      inner += '<div class="slotCard" data-uid="' + c.uid + '">' +
        LD.cardHtml(c.def, {
          cls: 'small onBoard' + (isFoe ? ' foeCard' : ''),
          atk: effAtk, hp: c.hp,
          atkBuffed: effAtk > c.def.atk,
          wounded: c.hp < c.maxHp,
          status: creatureStatus(c)
        }) + '</div>';
    }
    return '<div class="' + cls + '" data-lane="' + lane + '" data-side="' +
      (isFoe ? 'foe' : 'hero') + '">' + inner + '</div>';
  }).join('');
}

LD.render = function (run) {
  const duel = run.duel;
  if (!duel) return;
  $('weatherBanner').innerHTML = '<span class="wName"><span class="wRound">RONDE <b>' + duel.round +
    '</b></span><span class="wSep"></span><span class="wWeather">' + duel.weather.name +
    '</span><span class="wEffect">' + duel.weather.text + '</span></span>';
  $('progressPips').innerHTML = LD.OPPONENTS.map(function (o, i) {
    const cls = i < run.stage ? 'pip done' : (i === run.stage ? 'pip now' : 'pip');
    return '<span class="' + cls + '" title="' + o.name + '">' + (i + 1) + '</span>';
  }).join('');

  $('foePortrait').innerHTML = portraitHtml(run, duel.foe, true);
  $('heroPortrait').innerHTML = portraitHtml(run, duel.hero, false);

  const foeCount = duel.foe.hand.length;
  $('foeHand').innerHTML = duel.foe.hand.map(function (_, i) {
    const tilt = (i - (foeCount - 1) / 2) * 4;
    return '<div class="cardBack" style="--tilt:' + tilt + 'deg;--lift:' +
      Math.abs(i - (foeCount - 1) / 2) * 3 + 'px"></div>';
  }).join('') + '<span class="handCount">Tangan lawan: ' + foeCount + ' kartu</span>';

  $('foeLanes').innerHTML = lanesHtml(run, duel.foe, true);
  $('heroLanes').innerHTML = lanesHtml(run, duel.hero, false);

  const heroCount = duel.hero.hand.length;
  /* Fan spacing: cards sit side by side with a real gap up to 5 cards;
     only a 6-7 card hand overlaps, and then just enough to fit. */
  const cardW = 150, gapW = 12, availW = 830;
  const totalW = heroCount * cardW + Math.max(0, heroCount - 1) * gapW;
  const step = heroCount > 1 && totalW > availW
    ? gapW - Math.ceil((totalW - availW) / (heroCount - 1)) : gapW;
  $('heroHand').innerHTML = duel.hero.hand.map(function (id, i) {
    const def = LD.CARD_BY_ID[id];
    const off = i - (heroCount - 1) / 2;
    const tilt = off * 2.4;
    let cls = 'inHand';
    if (i === duel.selected) cls += ' selected';
    if (def.cost > duel.hero.energy) cls += ' unaffordable';
    return LD.cardHtml(def, {
      cls: cls,
      attrs: ' data-hand="' + i + '" title="Klik untuk memilih, lalu klik jalur"',
      style: ';--tilt:' + tilt + 'deg;--arc:' + Math.abs(off) * 3 + 'px;z-index:' + (i + 1) +
        (i > 0 ? ';margin-left:' + step + 'px' : '')
    });
  }).join('');

  if (duel.intent) {
    const counterSuit = LD.beatenBy(duel.intent.suit);
    $('intentBox').innerHTML = '<div class="boxTitle">NIAT LAWAN</div>' +
      LD.suitIcon(duel.intent.suit, 'intentIcon') +
      '<div class="intentMain">' + LD.SUITS[duel.intent.suit].name + '</div>' +
      '<div class="intentLane">ke ' + LD.LANE_NAMES[duel.intent.lane] + '</div>' +
      '<div class="intentSub">Counter di jalur itu:</div>' +
      '<span class="counterPill">' + LD.suitIcon(counterSuit) +
      LD.SUITS[counterSuit].name + ' +2 ATK</span>';
  }

  const coins = [];
  for (let i = 0; i < duel.hero.maxEnergy; i++) {
    coins.push('<span class="coin' + (i < duel.hero.energy ? '' : ' spent') + '"></span>');
  }
  const auras = LD.auraSuits(duel.hero);
  const RELIC_SHORT = { 'lentera-pusaka': 'Lentera Pusaka', 'koin-emas': 'Koin Emas',
    'payung-abadi': 'Payung Abadi', 'daun-penawar': 'Daun Penawar',
    'bintang-penunjuk': 'Bintang Tunjuk', 'gendang-perang': 'Gendang Perang' };
  const relicChips = (run.relics || []).map(function (id) {
    const r = LD.RELIC_BY_ID[id];
    return '<div class="relicChip" title="' + r.name + ' — ' + r.text + '">' +
      LD.suitIcon(r.icon) + '<b>' + (RELIC_SHORT[id] || r.name) + '</b></div>';
  }).join('');
  $('energyBox').innerHTML = '<div class="boxTitle">KOINMU</div>' +
    '<div class="energyNum"><b>' + duel.hero.energy + '</b><span>/ ' + duel.hero.maxEnergy + '</span></div>' +
    '<div class="coinRow">' + coins.join('') + '</div>' +
    auras.map(function (s) {
      return '<span class="auraTag" style="background:' + LD.SUITS[s].edge + ';color:#fff">' +
        'AURA ' + LD.SUITS[s].name + ' +1 HP</span>';
    }).join('') +
    '<div class="energyEmblem">' + LD.suitIcon('lentera', 'energyEmblemIcon') + '</div>' +
    '<div class="deckInfo">Deck ' + duel.hero.deck.length + ' · Buangan ' +
    duel.hero.discard.length + '</div>' +
    '<div class="relicTray"><div class="boxTitle relicTitle">RELIC AKTIF</div>' +
    (relicChips || '<div class="relicEmpty">Menang duel untuk draft relic</div>') +
    '</div>';

  $('suitWheel').innerHTML =
    LD.suitIcon('lentera', 'swIcon') + '<span class="beats">›</span>' +
    LD.suitIcon('daun', 'swIcon') + '<span class="beats">›</span>' +
    LD.suitIcon('hujan', 'swIcon') + '<span class="beats">›</span>' +
    LD.suitIcon('lentera', 'swIcon') +
    '<span style="margin-left:6px;color:#cdb8e8">Bintang liar +1</span>';

  $('messageLog').innerHTML = duel.message +
    (duel.subMessage ? '<small>' + duel.subMessage + '</small>' : '');
  $('endTurnBtn').disabled = duel.busy || duel.over;
};

/* ---------- floating numbers & bursts ---------- */
function stagePoint(el) {
  const stage = $('stage').getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const scale = LD.stageScale || 1;
  return {
    x: (r.left + r.width / 2 - stage.left) / scale,
    y: (r.top + r.height / 2 - stage.top) / scale
  };
}
function floatText(x, y, text, kind) {
  const el = document.createElement('div');
  el.className = 'dmgNum' + (kind === 'heal' ? ' heal' : kind === 'info' ? ' info' : '');
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  $('stage').appendChild(el);
  setTimeout(function () { el.remove(); }, 1050);
}
LD.fxOnCreature = function (creature, text, kind) {
  const el = document.querySelector('[data-uid="' + creature.uid + '"]');
  if (!el) return;
  const p = stagePoint(el);
  floatText(p.x, p.y - 30, text, kind);
  const card = el.querySelector('.card');
  if (card && kind === 'dmg') {
    card.classList.remove('hitFlash');
    void card.offsetWidth;
    card.classList.add('hitFlash');
  }
};
LD.fxOnPortrait = function (side, text, kind) {
  const run = LD.currentRun;
  const isFoe = run && run.duel && side === run.duel.foe;
  const el = $(isFoe ? 'foePortrait' : 'heroPortrait');
  const p = stagePoint(el);
  floatText(p.x, p.y - 40, text, kind);
  if (kind === 'dmg') {
    el.classList.remove('hurt');
    void el.offsetWidth;
    el.classList.add('hurt');
  }
};
LD.fxLunge = function (creature, isHeroSide) {
  const el = document.querySelector('[data-uid="' + creature.uid + '"]');
  if (!el) return;
  el.style.setProperty('--lunge', isHeroSide ? '-52px' : '52px');
  el.classList.remove('attacking');
  void el.offsetWidth;
  el.classList.add('attacking');
};

/* ---------- canvas particles: drifting lantern motes, bursts, rain ---------- */
LD.fx = (function () {
  const particles = [];
  let started = false;
  function spawn(p) { particles.push(p); }
  function loop() {
    const canvas = $('fxCanvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 1280, 720);
    const run = LD.currentRun;
    const raining = run && run.duel && run.duel.weather.id === 'gerimis' && run.phase === 'duel';
    if (raining && Math.random() < 0.75) {
      spawn({ x: Math.random() * 1280, y: -12, vx: -1.4, vy: 9 + Math.random() * 5,
              life: 90, rain: true });
    }
    if (Math.random() < 0.16) {
      spawn({ x: Math.random() * 1280, y: 730, vx: (Math.random() - 0.5) * 0.4,
              vy: -(0.35 + Math.random() * 0.6), life: 320,
              r: 1.4 + Math.random() * 2.4,
              color: ['#ffd98a', '#ffb35c', '#ff9d8a', '#c9a7ff'][Math.floor(Math.random() * 4)] });
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.grav) p.vy += p.grav;
      p.life--;
      if (p.life <= 0 || p.y < -30 || p.y > 760) { particles.splice(i, 1); continue; }
      const alpha = Math.min(1, p.life / 60);
      if (p.rain) {
        ctx.strokeStyle = 'rgba(170,215,255,' + (0.4 * alpha) + ')';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + 3, p.y + 13);
        ctx.stroke();
      } else {
        ctx.globalAlpha = alpha * 0.85;
        ctx.fillStyle = p.color || '#ffd98a';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r || 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    requestAnimationFrame(loop);
  }
  return {
    start: function () { if (!started) { started = true; requestAnimationFrame(loop); } },
    burst: function (x, y, color, n) {
      for (let i = 0; i < (n || 26); i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1 + Math.random() * 3.6;
        spawn({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.2,
                grav: 0.07, life: 46 + Math.random() * 30,
                r: 1.8 + Math.random() * 3, color: color });
      }
    },
    celebration: function () {
      for (let i = 0; i < 130; i++) {
        spawn({ x: 140 + Math.random() * 1000, y: 720 + Math.random() * 60,
                vx: (Math.random() - 0.5) * 0.8, vy: -(1.6 + Math.random() * 2.2),
                life: 200 + Math.random() * 160, r: 2.4 + Math.random() * 4.2,
                color: ['#ffd98a', '#ffb35c', '#ff7a6b', '#7ad9c2', '#c9a7ff'][i % 5] });
      }
    },
    storm: function (fromHero) {
      for (let i = 0; i < 90; i++) {
        spawn({ x: Math.random() * 1280, y: fromHero ? 720 : -10,
                vx: (Math.random() - 0.5) * 3, vy: fromHero ? -(5 + Math.random() * 5) : 6 + Math.random() * 5,
                life: 60, r: 1.6 + Math.random() * 2.4, color: '#bfe9ff' });
      }
    }
  };
})();
LD.fxBurstOnCreature = function (creature) {
  const el = document.querySelector('[data-uid="' + creature.uid + '"]');
  if (!el) return;
  const p = stagePoint(el);
  LD.fx.burst(p.x, p.y, LD.SUITS[creature.def.suit].edge, 30);
};
LD.fxCelebration = function () { LD.fx.celebration(); };
LD.fxStorm = function (fromHero) { LD.fx.storm(fromHero); };

let toastTimer = null;
LD.toast = function (text) {
  const el = $('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
};

/* ---------- overlay screens ---------- */
LD.hideOverlay = function () {
  $('overlay').classList.remove('show');
  $('overlay').innerHTML = '';
};
function showScreen(html) {
  const ov = $('overlay');
  ov.innerHTML = html;
  ov.classList.add('show');
}

LD.showTitle = function (run) {
  const foes = LD.OPPONENTS.map(function (o, i) {
    return '<div class="foeCardMini">' + LD.faceSvg(o.face) +
      '<h3>' + (i + 1) + '. ' + o.name + '</h3><p>' + o.title + ' · HP ' + o.hp +
      '<br><b>' + o.trait + '</b><br>“' + o.taunt + '”</p></div>';
  }).join('');
  showScreen(
    '<div class="screen">' +
    '<h1>LANTERN DUEL</h1><h2>TAKHTA KEGELAPAN</h2>' +
    '<p class="tagline">Duel kartu 1 lawan 1 di kerajaan kegelapan: naga, iblis, ksatria, dan penyihir berebut takhta. Baca <b>niat lawan</b>, ' +
    'counter suit-nya di jalur yang tepat, manfaatkan <b>cuaca</b> dan <b>aura suit</b>, ' +
    'lalu draft <b>kartu langka + relic pasif</b> di antara tiga lawan.</p>' +
    '<div class="foeRow">' + foes + '</div>' +
    '<div class="howRow">' +
      '<div class="howCard"><h3>SUIT BERPUTAR</h3><p>Lentera › Daun › Hujan › Lentera. ' +
      'Suit unggul +2 ATK. Bintang liar +1 lawan semua, tapi mahal.</p></div>' +
      '<div class="howCard"><h3>3 JALUR, 1 KEPUTUSAN</h3><p>Makhluk menyerang jalur di depannya ' +
      'tiap akhir giliran. Jalur kosong = hero yang kena.</p></div>' +
      '<div class="howCard"><h3>DRAFT RELIC</h3><p>Menang duel: pilih kartu langka, lalu ' +
      '1 dari 3 relic pasif. Relic aktif terus sampai akhir run.</p></div>' +
    '</div>' +
    '<button class="bigBtn" data-action="start" type="button">MULAI DUEL</button>' +
    '<p class="keysHint">Mouse: klik kartu lalu klik jalur · Keyboard: 1-5 pilih kartu, ' +
    '←→ pilih jalur, Enter mainkan, Space akhiri giliran, R ulang, M suara</p>' +
    '</div>');
};

LD.showDraft = function (run) {
  const choices = LD.draftChoices();
  run.draftIds = choices.map(c => c.id);
  const next = LD.OPPONENTS[run.stage + 1];
  showScreen(
    '<div class="screen">' +
    '<h1 style="font-size:52px">MENANG DUEL!</h1>' +
    '<p class="tagline">Langkah 1 dari 2: ' + LD.OPPONENTS[run.stage].name +
    ' menyerah. Pilih 1 kartu langka untuk deck-mu, lalu pilih relic pasif ' +
    'sebelum menghadapi <b>' + next.name + '</b> (' + next.title + ', HP ' + next.hp + ').</p>' +
    '<div class="draftRow">' + choices.map(function (def, i) {
      return '<div class="draftPick" data-action="draft" data-index="' + i + '" title="Pilih ' + def.name + '">' +
        LD.cardHtml(def, {}) + '</div>';
    }).join('') + '</div>' +
    '<p class="keysHint">Klik kartu, atau tekan 1 / 2 / 3</p>' +
    '</div>');
};

LD.showRelicDraft = function (run) {
  const choices = LD.relicChoices(run);
  run.relicIds = choices.map(r => r.id);
  const next = LD.OPPONENTS[run.stage + 1];
  showScreen(
    '<div class="screen">' +
    '<h1 style="font-size:52px">PILIH RELIC</h1>' +
    '<p class="tagline">Langkah 2 dari 2: relic ini aktif di semua duel berikutnya. ' +
    'Lawan selanjutnya <b>' + next.name + '</b> — ' + next.trait + '</p>' +
    '<div class="relicRow">' + choices.map(function (r, i) {
      const suit = LD.SUITS[r.suit];
      return '<button class="relicPick" data-action="relic" data-index="' + i +
        '" type="button" style="--suitEdge:' + suit.edge + '">' +
        LD.suitIcon(r.icon, 'relicIcon') +
        '<h3>' + r.name + '</h3><p>' + r.text + '</p>' +
        '<span>Tekan ' + (i + 1) + '</span></button>';
    }).join('') + '</div>' +
    '<p class="keysHint">Klik relic, atau tekan 1 / 2 / 3</p>' +
    '</div>');
};

function relicSummaryHtml(run) {
  const owned = (run.relics || []).map(function (id) {
    const r = LD.RELIC_BY_ID[id];
    return '<span class="relicSummaryChip">' + LD.suitIcon(r.icon) + r.name + '</span>';
  }).join('');
  return owned ? '<div class="relicSummary">' + owned + '</div>' : '';
}

function statsHtml(run) {
  const s = run.stats;
  const boxes = [
    [s.duelsWon + ' / 3', 'DUEL MENANG'],
    [s.rounds, 'RONDE'],
    [s.played, 'KARTU DIMAINKAN'],
    [s.kills, 'MAKHLUK DIKALAHKAN'],
    [s.damageDealt, 'DAMAGE DIBERIKAN']
  ];
  return '<div class="statGrid">' + boxes.map(function (b) {
    return '<div class="statBox"><div class="v">' + b[0] + '</div><div class="k">' + b[1] + '</div></div>';
  }).join('') + '</div>';
}

LD.showWin = function (run) {
  showScreen(
    '<div class="screen">' +
    '<h1 style="font-size:64px">PENGUASA TAKHTA!</h1>' +
    '<p class="tagline">Ratu Kegelapan tumbang dari takhta hitamnya. Tiga lawan tumbang, ' +
    'takhta kegelapan kini milikmu.</p>' +
    relicSummaryHtml(run) + statsHtml(run) +
    '<button class="bigBtn" data-action="restart" type="button">MAIN LAGI</button>' +
    '<p class="keysHint">Tekan R untuk main lagi</p>' +
    '</div>');
};

LD.showLoss = function (run) {
  const foe = LD.OPPONENTS[run.stage];
  showScreen(
    '<div class="screen">' +
    '<h1 style="font-size:64px;color:#ff9d8a">LENTERAMU PADAM</h1>' +
    '<p class="tagline">' + foe.name + ' (' + foe.title + ') memenangkan duel ini. ' +
    '“' + foe.taunt + '” Baca niatnya, counter suit-nya, dan coba lagi.</p>' +
    relicSummaryHtml(run) + statsHtml(run) +
    '<button class="bigBtn" data-action="restart" type="button">COBA LAGI</button>' +
    '<p class="keysHint">Tekan R untuk coba lagi</p>' +
    '</div>');
};
