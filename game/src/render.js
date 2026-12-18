/* Rendering: painted backdrop dressing, portraits, cards with SVG art,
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

LD.faceSvg = function (face) {
  const bg = {
    hero: 'linear-gradient(180deg,#3a2560,#1b1233)', darma: 'linear-gradient(180deg,#5c3a1e,#2b1a0e)',
    roro: 'linear-gradient(180deg,#1e3d5c,#0d1e33)', ratu: 'linear-gradient(180deg,#5c1e3e,#2b0e22)'
  }[face];
  const skin = { hero: '#e8b08a', darma: '#c98d5f', roro: '#f0c8a8', ratu: '#f5d3b3' }[face];
  let extra = '';
  let backExtra = '';
  if (face === 'roro') {
    backExtra = '<path d="M20 66q-6-46 30-50 36 4 30 50l9 34H11Z" fill="#274b6e"/>';
  } else if (face === 'ratu') {
    backExtra = '<path d="M22 44q-8 34 2 56M78 44q8 34-2 56" stroke="#3a1d2b" stroke-width="11" fill="none" stroke-linecap="round"/>';
  }
  if (face === 'hero') {
    extra = '<path d="M28 34q22-20 44 0l-3-13q-19-10-38 0Z" fill="#241430"/>' +
      '<rect x="24" y="30" width="52" height="7" rx="3.5" fill="#d96a2b"/>' +
      '<circle cx="50" cy="33.5" r="4" fill="#ffd98a"/>' +
      '<path d="M18 96q32-22 64 0v8H18Z" fill="#2b6f8e"/><path d="M42 82h16l-8 12Z" fill="#ffd98a"/>';
  } else if (face === 'darma') {
    extra = '<path d="M24 30q26-16 52 0l2 8H22Z" fill="#7a4a16"/>' +
      '<rect x="20" y="36" width="60" height="6" rx="3" fill="#5c3410"/>' +
      '<circle cx="39" cy="52" r="8" fill="none" stroke="#2b1836" stroke-width="2.4"/>' +
      '<circle cx="61" cy="52" r="8" fill="none" stroke="#2b1836" stroke-width="2.4"/>' +
      '<path d="M47 52h6" stroke="#2b1836" stroke-width="2.4"/>' +
      '<path d="M34 74q16 10 32 0l-4 14q-12 6-24 0Z" fill="#d9d2c4"/>' +
      '<path d="M16 100q34-20 68 0v6H16Z" fill="#6d4a24"/>';
  } else if (face === 'roro') {
    extra = '<path d="M28 40q22-18 44 0" stroke="#7ad9c2" stroke-width="3.4" fill="none"/>' +
      '<circle cx="50" cy="26" r="5" fill="#bfe9ff"/>' +
      '<path d="M16 100q34-20 68 0v6H16Z" fill="#1d527a"/>' +
      '<path d="M30 92q6 6 12 0M46 96q6 6 12 0" stroke="#7ad9c2" stroke-width="2.4" fill="none"/>';
  } else {
    extra = '<path d="M24 34l8-18 10 12 8-20 8 20 10-12 8 18q-26 8-52 0Z" fill="#e8b34d" stroke="#8a5f10" stroke-width="2"/>' +
      '<circle cx="50" cy="16" r="4.5" fill="#ff7a6b"/><circle cx="32" cy="24" r="3.4" fill="#7ad9c2"/>' +
      '<circle cx="68" cy="24" r="3.4" fill="#c9a7ff"/>' +
      '<path d="M14 102q36-24 72 0v6H14Z" fill="#7a2450"/><circle cx="50" cy="90" r="6" fill="#ffd98a"/>';
  }
  const eyes = face === 'darma' ? '' :
    '<circle cx="40" cy="54" r="3.2" fill="#241430"/><circle cx="60" cy="54" r="3.2" fill="#241430"/>' +
    '<circle cx="41.2" cy="52.8" r="1.1" fill="#fff"/><circle cx="61.2" cy="52.8" r="1.1" fill="#fff"/>';
  const mouth = face === 'ratu'
    ? '<path d="M42 70q8 5 16 0" stroke="#a83a5c" stroke-width="3" fill="none" stroke-linecap="round"/>'
    : '<path d="M42 69q8 6 16 0" stroke="#7a3b2b" stroke-width="2.8" fill="none" stroke-linecap="round"/>';
  const cheeks = '<circle cx="33" cy="64" r="4.5" fill="#ff9d8a" opacity=".55"/>' +
    '<circle cx="67" cy="64" r="4.5" fill="#ff9d8a" opacity=".55"/>';
  return '<svg class="face" viewBox="0 0 100 106" style="background:' + bg + ';border-radius:12px">' +
    '<circle cx="82" cy="18" r="9" fill="#ffeec4" opacity=".9"/>' +
    '<circle cx="14" cy="14" r="1.6" fill="#ffeec4" opacity=".8"/>' +
    '<circle cx="30" cy="8" r="1.2" fill="#ffeec4" opacity=".6"/>' +
    '<circle cx="64" cy="10" r="1.3" fill="#ffeec4" opacity=".7"/>' +
    '<path d="M0 88 L18 76 L38 84 L60 74 L82 83 L100 76 L100 106 L0 106 Z" fill="rgba(8,4,18,.5)"/>' +
    '<ellipse cx="12" cy="34" rx="5" ry="6.5" fill="#ffb35c" opacity=".95"/>' +
    '<ellipse cx="12" cy="34" rx="2.2" ry="3.2" fill="#fff6d8"/>' +
    '<ellipse cx="89" cy="44" rx="4.4" ry="5.8" fill="#ff7a6b" opacity=".95"/>' +
    '<ellipse cx="89" cy="44" rx="2" ry="2.8" fill="#fff6d8"/>' + backExtra +
    '<ellipse cx="50" cy="56" rx="24" ry="27" fill="' + skin + '"/>' +
    cheeks + eyes + mouth + extra + '</svg>';
};

/* Creature / spell illustration: one painted scene per archetype,
   tinted by suit so the suit reads from colour and shape together. */
LD.cardArt = function (def) {
  const suit = LD.SUITS[def.suit];
  const body = { lentera: '#f0a24a', daun: '#7db85c', hujan: '#5cb3e0', bintang: '#b78ae0' }[def.suit];
  const dark = { lentera: '#8f3c10', daun: '#33591c', hujan: '#1d527a', bintang: '#5c3a8e' }[def.suit];
  const belly = '#fff3cf';
  let creature = '';
  const eyes = '<circle cx="44" cy="46" r="3.4" fill="#241430"/><circle cx="58" cy="46" r="3.4" fill="#241430"/>' +
    '<circle cx="45.2" cy="44.8" r="1.2" fill="#fff"/><circle cx="59.2" cy="44.8" r="1.2" fill="#fff"/>';
  switch (def.art) {
    case 'cat':
      creature = '<path d="M34 34l-4-14 14 8M68 34l4-14-14 8" fill="' + body + '" stroke="' + dark + '" stroke-width="2.4"/>' +
        '<ellipse cx="51" cy="56" rx="24" ry="22" fill="' + body + '"/><ellipse cx="51" cy="66" rx="13" ry="11" fill="' + belly + '"/>' +
        '<path d="M74 66q16 2 12-16" stroke="' + dark + '" stroke-width="5" fill="none" stroke-linecap="round"/>' + eyes +
        '<path d="M47 54h8l-4 5Z" fill="#a83a5c"/><path d="M30 52H16M31 58l-13 4M72 52h14M71 58l13 4" stroke="#fff3cf" stroke-width="1.8"/>';
      break;
    case 'moth':
      creature = '<ellipse cx="28" cy="46" rx="22" ry="14" fill="' + body + '" opacity=".9" transform="rotate(-28 28 46)"/>' +
        '<ellipse cx="74" cy="46" rx="22" ry="14" fill="' + body + '" opacity=".9" transform="rotate(28 74 46)"/>' +
        '<ellipse cx="51" cy="56" rx="11" ry="22" fill="' + dark + '"/><circle cx="51" cy="36" r="10" fill="' + body + '"/>' +
        '<path d="M45 28q-8-12-16-12M57 28q8-12 16-12" stroke="' + belly + '" stroke-width="2.4" fill="none"/>' + eyes;
      break;
    case 'fox':
      creature = '<path d="M32 36L24 12l20 14M70 36l8-24-20 14" fill="' + body + '" stroke="' + dark + '" stroke-width="2.4"/>' +
        '<path d="M28 44q23-16 46 0l-8 26q-15 12-30 0Z" fill="' + body + '"/>' +
        '<path d="M40 62q11 10 22 0l-6 12q-5 4-10 0Z" fill="' + belly + '"/>' + eyes +
        '<circle cx="51" cy="66" r="3.6" fill="#241430"/>';
      break;
    case 'dragon':
      creature = '<path d="M24 66q28-34 58-26-6 10-16 12 14 2 18 12-26 16-52 10-10-2-8-8Z" fill="' + body + '"/>' +
        '<path d="M70 30l10-14 2 16M58 34l4-16 8 13" fill="' + belly + '" stroke="' + dark + '" stroke-width="2"/>' +
        '<circle cx="72" cy="42" r="3.6" fill="#241430"/><path d="M84 50q8 2 6 8" stroke="#ff7a6b" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<path d="M34 62l6-10 6 10M50 60l6-10 6 10" fill="' + dark + '"/>';
      break;
    case 'frog':
      creature = '<ellipse cx="51" cy="60" rx="27" ry="20" fill="' + body + '"/>' +
        '<ellipse cx="51" cy="68" rx="16" ry="11" fill="' + belly + '"/>' +
        '<circle cx="36" cy="40" r="9" fill="' + body + '"/><circle cx="66" cy="40" r="9" fill="' + body + '"/>' +
        '<circle cx="36" cy="40" r="4" fill="#241430"/><circle cx="66" cy="40" r="4" fill="#241430"/>' +
        '<path d="M38 60q13 8 26 0" stroke="' + dark + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
        '<path d="M51 22q14-12 24-4-6 12-24 4Z" fill="#5c8a35"/>';
      break;
    case 'turtle':
      creature = '<ellipse cx="48" cy="58" rx="30" ry="21" fill="' + dark + '"/>' +
        '<ellipse cx="48" cy="54" rx="24" ry="16" fill="' + body + '"/>' +
        '<path d="M48 38v32M28 46q20 10 40 0M28 64q20-10 40 0" stroke="' + dark + '" stroke-width="2.2" fill="none"/>' +
        '<circle cx="82" cy="52" r="10" fill="' + body + '"/><circle cx="85" cy="50" r="2.6" fill="#241430"/>' +
        '<path d="M26 76l-8 8M66 76l8 8" stroke="' + body + '" stroke-width="7" stroke-linecap="round"/>';
      break;
    case 'deer':
      creature = '<path d="M38 30q-12-16-22-16M38 30q-4-16-14-22M64 30q12-16 22-16M64 30q4-16 14-22" stroke="' + belly + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="51" cy="56" rx="21" ry="24" fill="' + body + '"/>' +
        '<ellipse cx="51" cy="70" rx="11" ry="9" fill="' + belly + '"/>' + eyes +
        '<circle cx="51" cy="66" r="3.4" fill="#241430"/>' +
        '<circle cx="36" cy="58" r="2.6" fill="#fff3cf"/><circle cx="66" cy="58" r="2.6" fill="#fff3cf"/>';
      break;
    case 'bear':
      creature = '<circle cx="32" cy="30" r="11" fill="' + body + '"/><circle cx="70" cy="30" r="11" fill="' + body + '"/>' +
        '<circle cx="32" cy="30" r="5" fill="' + belly + '"/><circle cx="70" cy="30" r="5" fill="' + belly + '"/>' +
        '<ellipse cx="51" cy="58" rx="26" ry="24" fill="' + body + '"/>' +
        '<ellipse cx="51" cy="66" rx="13" ry="10" fill="' + belly + '"/>' + eyes +
        '<ellipse cx="51" cy="62" rx="5" ry="3.6" fill="#241430"/>';
      break;
    case 'crab':
      creature = '<ellipse cx="51" cy="60" rx="24" ry="17" fill="' + body + '"/>' +
        '<circle cx="16" cy="38" r="13" fill="' + body + '"/><circle cx="86" cy="38" r="13" fill="' + body + '"/>' +
        '<path d="M16 28l8 8M86 28l-8 8" stroke="' + dark + '" stroke-width="3"/>' +
        '<path d="M28 74l-14 8M74 74l14 8M34 78l-10 10M68 78l10 10" stroke="' + dark + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M42 46V34M60 46V34" stroke="' + dark + '" stroke-width="3"/>' +
        '<circle cx="42" cy="32" r="4.4" fill="#fff"/><circle cx="60" cy="32" r="4.4" fill="#fff"/>' +
        '<circle cx="42" cy="32" r="2.2" fill="#241430"/><circle cx="60" cy="32" r="2.2" fill="#241430"/>';
      break;
    case 'bird':
      creature = '<ellipse cx="51" cy="58" rx="21" ry="23" fill="' + body + '"/>' +
        '<ellipse cx="51" cy="66" rx="12" ry="14" fill="' + belly + '"/>' +
        '<path d="M32 52q-20-4-24-22 18 0 26 12M70 52q20-4 24-22-18 0-26 12" fill="' + dark + '"/>' +
        '<path d="M44 34q7-14 14 0" stroke="' + body + '" stroke-width="5" fill="none" stroke-linecap="round"/>' + eyes +
        '<path d="M45 54h12l-6 8Z" fill="#e8b34d"/>';
      break;
    case 'snake':
      creature = '<path d="M22 78q30-26 58-8-30 12-58 8Z" fill="' + dark + '"/>' +
        '<path d="M30 72q22-34 44-34" stroke="' + body + '" stroke-width="15" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="76" cy="38" rx="13" ry="10" fill="' + body + '"/>' +
        '<circle cx="80" cy="36" r="3" fill="#241430"/>' +
        '<path d="M88 42h10M98 42l5-4M98 42l5 4" stroke="#ff7a6b" stroke-width="2.4"/>' +
        '<path d="M38 58l8 6M52 48l8 6" stroke="' + belly + '" stroke-width="3"/>';
      break;
    case 'octopus':
      creature = '<path d="M28 62q0-32 23-32t23 32Z" fill="' + body + '"/>' +
        '<path d="M30 62q-6 16 4 20M44 64q-2 16 6 20M58 64q2 16-6 20M72 62q6 16-4 20" stroke="' + body + '" stroke-width="8" fill="none" stroke-linecap="round"/>' + eyes +
        '<circle cx="38" cy="42" r="3" fill="' + belly + '"/><circle cx="64" cy="42" r="3" fill="' + belly + '"/>';
      break;
    case 'owl':
      creature = '<ellipse cx="51" cy="56" rx="24" ry="27" fill="' + body + '"/>' +
        '<path d="M30 36l-6-14 16 8M72 36l6-14-16 8" fill="' + dark + '"/>' +
        '<circle cx="41" cy="48" r="9" fill="#fff3cf"/><circle cx="61" cy="48" r="9" fill="#fff3cf"/>' +
        '<circle cx="41" cy="48" r="4" fill="#241430"/><circle cx="61" cy="48" r="4" fill="#241430"/>' +
        '<path d="M46 58h10l-5 7Z" fill="#e8b34d"/>' +
        '<path d="M38 76q13 7 26 0" stroke="' + dark + '" stroke-width="3" fill="none"/>';
      break;
    case 'queen':
      creature = '<path d="M30 34l6-16 9 10 6-18 6 18 9-10 6 16q-21 7-42 0Z" fill="#e8b34d" stroke="#8a5f10" stroke-width="2"/>' +
        '<ellipse cx="51" cy="56" rx="20" ry="23" fill="#f5d3b3"/>' + eyes +
        '<path d="M43 68q8 5 16 0" stroke="#a83a5c" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<path d="M28 52q-4 24 4 32M74 52q4 24-4 32" stroke="#3a1d2b" stroke-width="8" fill="none" stroke-linecap="round"/>';
      break;
    case 'cup':
      creature = '<path d="M28 38h42l-5 34q-16 8-32 0Z" fill="' + body + '"/>' +
        '<path d="M70 44q16 2 12 14-3 10-16 8" stroke="' + dark + '" stroke-width="5" fill="none"/>' +
        '<path d="M40 28q4-8 0-14M54 28q4-8 0-14" stroke="#fff3cf" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="49" cy="38" rx="21" ry="5" fill="#7a3b12"/>';
      break;
    case 'umbrella':
      creature = '<path d="M14 52q37-40 74 0-12-8-18 2-8-10-19-2-11-8-19 2-6-10-18-2Z" fill="' + body + '" stroke="' + dark + '" stroke-width="2.4"/>' +
        '<path d="M51 24v46q0 12-12 10" stroke="#fff3cf" stroke-width="4.4" fill="none" stroke-linecap="round"/>' +
        '<path d="M24 66l-4 10M78 66l4 10M51 70v12" stroke="#bfe9ff" stroke-width="3" stroke-linecap="round"/>';
      break;
    case 'chili':
      creature = '<path d="M34 30q40 4 44 34-2 22-26 24 22-30-18-58Z" fill="#c93b3b"/>' +
        '<path d="M34 30q-2-12 10-16 2 10-4 18Z" fill="#5c8a35"/>' +
        '<path d="M46 44q20 8 22 28" stroke="#ff9d8a" stroke-width="4" fill="none" stroke-linecap="round"/>';
      break;
    case 'book':
      creature = '<path d="M26 26q13-7 25 0v48q-12-7-25 0Z" fill="#fff3cf" stroke="' + dark + '" stroke-width="2.4"/>' +
        '<path d="M76 26q-13-7-25 0v48q12-7 25 0Z" fill="#f3dfae" stroke="' + dark + '" stroke-width="2.4"/>' +
        '<path d="M33 38q8-3 12 0M33 48q8-3 12 0M57 38q8-3 12 0M57 48q8-3 12 0" stroke="' + dark + '" stroke-width="2.2"/>';
      break;
    case 'drum':
      creature = '<ellipse cx="51" cy="34" rx="28" ry="10" fill="#fff3cf"/>' +
        '<path d="M23 34v34q28 12 56 0V34q-28 12-56 0Z" fill="' + body + '"/>' +
        '<path d="M23 44l14 14 14-14 14 14 14-14" stroke="' + dark + '" stroke-width="3" fill="none"/>' +
        '<path d="M30 16l16 12M72 16L56 28" stroke="#e8b34d" stroke-width="4.4" stroke-linecap="round"/>';
      break;
    case 'storm':
      creature = '<ellipse cx="42" cy="40" rx="24" ry="16" fill="#3a4a6e"/><ellipse cx="64" cy="36" rx="22" ry="15" fill="#2b3a5c"/>' +
        '<path d="M52 50L40 74h11l-6 18 22-30H55l8-12Z" fill="#ffd94d" stroke="#b8860b" stroke-width="2"/>' +
        '<path d="M28 62l-4 12M76 60l-4 12" stroke="#bfe9ff" stroke-width="3.4" stroke-linecap="round"/>';
      break;
    default:
      creature = '<ellipse cx="51" cy="56" rx="24" ry="24" fill="' + body + '"/>' + eyes;
  }
  /* Painted pasar-malam scene behind every creature: suit-tinted night sky,
     stars, moon, hanging lantern string, warung rooftops, wet-ground glow.
     The creature sits in lantern light, not pasted on a flat box. */
  const sky = {
    lentera: ['#7a3c14', '#331a08'], daun: ['#2f5c26', '#12240e'],
    hujan: ['#26547e', '#0d1e33'], bintang: ['#4a2f7a', '#170f33']
  }[def.suit];
  const gid = 'sky-' + def.id;
  let stars = '';
  for (let i = 0; i < 16; i++) {
    const sx = (i * 37 + def.id.length * 11) % 118 + 1;
    const sy = (i * 23 + 7) % 40 + 3;
    stars += '<circle cx="' + sx + '" cy="' + sy + '" r="' + (0.7 + (i % 3) * 0.45) +
      '" fill="#ffeec4" opacity="' + (0.35 + (i % 4) * 0.16) + '"/>';
  }
  const lanterns = [16, 42, 78, 104].map(function (lx, i) {
    const ly = 9 + (i % 2) * 5;
    const col = ['#ffb35c', '#ff7a6b', '#7ad9c2', '#ffd98a'][i];
    return '<line x1="' + lx + '" y1="0" x2="' + lx + '" y2="' + (ly - 5) +
      '" stroke="rgba(20,10,30,.8)" stroke-width="1.2"/>' +
      '<ellipse cx="' + lx + '" cy="' + ly + '" rx="5.2" ry="6.4" fill="' + col + '"/>' +
      '<ellipse cx="' + lx + '" cy="' + ly + '" rx="2.4" ry="3.4" fill="#fff6d8"/>' +
      '<circle cx="' + lx + '" cy="' + ly + '" r="11" fill="' + col + '" opacity=".22"/>';
  }).join('');
  return '<svg viewBox="0 0 120 84" preserveAspectRatio="xMidYMid slice">' +
    '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + sky[0] + '"/><stop offset="1" stop-color="' + sky[1] + '"/>' +
    '</linearGradient>' +
    '<radialGradient id="' + gid + '-glow" cx=".5" cy=".5" r=".5">' +
    '<stop offset="0" stop-color="#ffe9b8" stop-opacity=".85"/>' +
    '<stop offset=".55" stop-color="#ffca7a" stop-opacity=".28"/>' +
    '<stop offset="1" stop-color="#ffca7a" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="120" height="84" fill="url(#' + gid + ')"/>' + stars +
    '<circle cx="104" cy="15" r="17" fill="url(#' + gid + '-glow)"/>' +
    '<circle cx="104" cy="15" r="7.5" fill="#ffeec4"/>' +
    '<path d="M0 62 L18 50 L38 58 L58 48 L80 57 L100 49 L120 56 L120 84 L0 84 Z" fill="rgba(10,6,24,.55)"/>' +
    '<path d="M0 70 L26 60 L52 68 L78 59 L120 67 L120 84 L0 84 Z" fill="rgba(8,4,18,.72)"/>' +
    lanterns +
    '<circle cx="60" cy="46" r="38" fill="url(#' + gid + '-glow)"/>' +
    '<ellipse cx="60" cy="78" rx="42" ry="6" fill="rgba(0,0,0,.5)"/>' +
    '<ellipse cx="60" cy="77" rx="30" ry="3.6" fill="' + suit.edge + '" opacity=".35"/>' +
    '<g transform="translate(9,-7)" style="filter:drop-shadow(0 5px 5px rgba(0,0,0,.55))">' +
    creature + '</g>' +
    '<rect width="120" height="84" fill="none" stroke="rgba(255,240,200,.28)" stroke-width="2"/>' +
    '</svg>';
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
      '<span class="stat atk' + (opts.atkBuffed ? ' buffed' : '') + '" title="Serangan">' + atk + '</span>' +
      '<span class="stat hp' + (opts.wounded ? ' wounded' : '') + '" title="Nyawa">' + hp + '</span></div>';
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
    '<div class="cHead"><div class="cost" title="Biaya koin">' + def.cost + '</div>' +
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
    foot = '<div class="pFoot">Deck lawan ' + side.deck.length + ' kartu' +
      '<div class="biasIcons" title="Suit andalan lawan">' + bias + '</div></div>';
  } else {
    const auras = LD.auraSuits(side);
    foot = '<div class="pFoot">Deck ' + side.deck.length + ' · Buangan ' + side.discard.length +
      (auras.length
        ? '<br>Aura aktif: ' + auras.map(function (s) { return LD.SUITS[s].name; }).join(', ')
        : '<br>2 suit sama = aura +1 HP') + '</div>';
  }
  return LD.faceSvg(side.face) +
    '<div class="pName">' + side.name + '</div>' +
    '<div class="pTitle">' + side.title + '</div>' +
    '<div class="hpBar"><div class="hpFill" style="transform:scaleX(' + pct + ')"></div>' +
    '<div class="hpText">HP ' + Math.max(0, side.hp) + ' / ' + side.maxHp + '</div></div>' +
    foot +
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
    if (c) {
      const effAtk = LD.effectiveAtk(duel, c);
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
  $('weatherBanner').innerHTML = '<span class="wName">RONDE ' + duel.round + ' · ' +
    duel.weather.name + ' — ' + duel.weather.text + '</span>';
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
  const cardW = 118, gapW = 10, availW = 748;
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
    $('intentBox').innerHTML = '<div class="boxTitle">NIAT LAWAN</div>' +
      LD.suitIcon(duel.intent.suit, 'intentIcon') +
      '<div class="intentMain">' + LD.SUITS[duel.intent.suit].name + '<br>ke ' +
      LD.LANE_NAMES[duel.intent.lane] + '</div>' +
      '<div class="intentSub">Counter: mainkan suit ' +
      LD.SUITS[LD.beatenBy(duel.intent.suit)].name + ' di jalur itu.</div>' +
      '<span class="counterPill">' + LD.suitIcon(LD.beatenBy(duel.intent.suit)) +
      LD.SUITS[LD.beatenBy(duel.intent.suit)].name + ' +2 ATK</span>';
  }

  const coins = [];
  for (let i = 0; i < duel.hero.maxEnergy; i++) {
    coins.push('<span class="coin' + (i < duel.hero.energy ? '' : ' spent') + '">K</span>');
  }
  const auras = LD.auraSuits(duel.hero);
  $('energyBox').innerHTML = '<div class="boxTitle">KOINMU</div>' +
    '<div class="energyNum">' + duel.hero.energy + ' / ' + duel.hero.maxEnergy + '</div>' +
    '<div class="coinRow">' + coins.join('') + '</div>' +
    '<div class="deckInfo">Deck ' + duel.hero.deck.length + ' · Buangan ' +
    duel.hero.discard.length + '</div>' +
    auras.map(function (s) {
      return '<span class="auraTag" style="background:' + LD.SUITS[s].edge + ';color:#fff">' +
        'AURA ' + LD.SUITS[s].name + ' +1 HP</span>';
    }).join('');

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
      '<br>“' + o.taunt + '”</p></div>';
  }).join('');
  showScreen(
    '<div class="screen">' +
    '<h1>LANTERN DUEL</h1><h2>PASAR MALAM</h2>' +
    '<p class="tagline">Duel kartu 1 lawan 1 di pasar malam. Baca <b>niat lawan</b>, ' +
    'counter suit-nya di jalur yang tepat, manfaatkan <b>cuaca</b> dan <b>aura suit</b>, ' +
    'lalu draft kartu langka di antara tiga lawan.</p>' +
    '<div class="foeRow">' + foes + '</div>' +
    '<div class="howRow">' +
      '<div class="howCard"><h3>SUIT BERPUTAR</h3><p>Lentera › Daun › Hujan › Lentera. ' +
      'Suit unggul +2 ATK. Bintang liar +1 lawan semua, tapi mahal.</p></div>' +
      '<div class="howCard"><h3>3 JALUR, 1 KEPUTUSAN</h3><p>Makhluk menyerang jalur di depannya ' +
      'tiap akhir giliran. Jalur kosong = hero yang kena.</p></div>' +
      '<div class="howCard"><h3>KOIN &amp; CUACA</h3><p>Koin naik tiap ronde (maks 8). ' +
      'Cuaca menguatkan satu suit +1 ATK untuk kedua pihak.</p></div>' +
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
    '<p class="tagline">' + LD.OPPONENTS[run.stage].name + ' menyerah. Pilih 1 kartu langka ' +
    'untuk masuk deck-mu sebelum menghadapi <b>' + next.name + '</b> (' + next.title + ', HP ' + next.hp + ').</p>' +
    '<div class="draftRow">' + choices.map(function (def, i) {
      return '<div class="draftPick" data-action="draft" data-index="' + i + '" title="Pilih ' + def.name + '">' +
        LD.cardHtml(def, {}) + '</div>';
    }).join('') + '</div>' +
    '<p class="keysHint">Klik kartu, atau tekan 1 / 2 / 3</p>' +
    '</div>');
};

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
    '<h1 style="font-size:64px">RAJA PASAR MALAM!</h1>' +
    '<p class="tagline">Ratu Lampion menyerahkan lentera terbesarnya. Tiga lawan tumbang, ' +
    'pasar malam menyala untukmu malam ini.</p>' +
    statsHtml(run) +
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
    statsHtml(run) +
    '<button class="bigBtn" data-action="restart" type="button">COBA LAGI</button>' +
    '<p class="keysHint">Tekan R untuk coba lagi</p>' +
    '</div>');
};
