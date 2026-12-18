/* LANTERN DUEL data: suits, cards, opponents, weather.
   Suit wheel: Lentera beats Daun, Daun beats Hujan, Hujan beats Lentera.
   Bintang is wild: +1 ATK against every creature, but its cards cost more. */
'use strict';
const LD = window.LD = {};

LD.SUITS = {
  lentera: { name: 'LENTERA', beats: 'daun',   edge: '#d96a2b', ink: '#9a4410',
             artBg: 'linear-gradient(170deg,#5c2e12,#2b1408)', glow: 'rgba(255,150,70,.55)' },
  daun:    { name: 'DAUN',    beats: 'hujan',  edge: '#5c8a35', ink: '#3d6420',
             artBg: 'linear-gradient(170deg,#2b4a1e,#12240e)', glow: 'rgba(140,220,90,.5)' },
  hujan:   { name: 'HUJAN',   beats: 'lentera',edge: '#2b6f9e', ink: '#1d527a',
             artBg: 'linear-gradient(170deg,#1e3d5c,#0d1e33)', glow: 'rgba(90,190,255,.5)' },
  bintang: { name: 'BINTANG', beats: null,     edge: '#8a5fc9', ink: '#5c3a8e',
             artBg: 'linear-gradient(170deg,#3a2560,#170f33)', glow: 'rgba(200,160,255,.55)' }
};
LD.SUIT_ORDER = ['lentera', 'daun', 'hujan', 'bintang'];

/* suitBonus(attackerSuit, defenderSuit): extra ATK in a lane fight. */
LD.suitBonus = function (atkSuit, defSuit) {
  if (atkSuit === 'bintang') return 1;
  return LD.SUITS[atkSuit].beats === defSuit ? 2 : 0;
};
LD.beatenBy = function (suit) {
  for (const s of LD.SUIT_ORDER) if (LD.SUITS[s].beats === suit) return s;
  return 'bintang';
};

/* Creature cards: cost in koin, atk/hp, art archetype, rules text.
   Keyword flags: shield (absorbs first hit), poison (1 dmg/turn to victim),
   stunOnPlay (lane foe skips its next attack), drawOnPlay, healHeroOnPlay. */
LD.CREATURES = [
  { id:'kucing-lampion', name:'Imp Api', suit:'lentera', cost:1, atk:2, hp:2, art:'cat',
    text:'Iblis kecil, api besar.' },
  { id:'ngengat-ember', name:'Phoenix Api', suit:'lentera', cost:2, atk:3, hp:2, art:'dancer',
    text:'Sayap api membakar langit.' },
  { id:'rubah-warung', name:'Vampir Lord', suit:'lentera', cost:3, atk:4, hp:3, art:'elder',
    text:'Hisap darah. Tarik 1 kartu.', drawOnPlay:1 },
  { id:'naga-sate', name:'Naga Raksasa', suit:'lentera', cost:5, atk:6, hp:5, art:'hero',
    text:'Semburan api penghancur kota.' },
  { id:'katak-daun', name:'Ratu Samudra', suit:'daun', cost:1, atk:1, hp:3, art:'jamu',
    text:'Gelombang suci: sembuh hero 2 HP.', healHeroOnPlay:2 },
  { id:'kura-sirih', name:'Golem Batu', suit:'daun', cost:2, atk:1, hp:5, art:'semar',
    text:'Tubuh batu. Perisai pukulan pertama.', shield:true },
  { id:'rusa-pandan', name:'Pemanah Peri', suit:'daun', cost:3, atk:3, hp:4, art:'archer',
    text:'Panah cahaya tak pernah meleset.' },
  { id:'beruang-bambu', name:'Raja Iblis', suit:'daun', cost:5, atk:5, hp:7, art:'spirit',
    text:'Tubuh batu. Perisai pukulan pertama.', shield:true },
  { id:'kepiting-hujan', name:'Pembunuh Bayangan', suit:'hujan', cost:1, atk:2, hp:2, art:'tuyul',
    text:'Muncul dari bayangan, hilang lagi.' },
  { id:'burung-gerimis', name:'Ratu Es', suit:'hujan', cost:2, atk:2, hp:3, art:'ghost',
    text:'Bekukan musuh sejalur.', stunOnPlay:true },
  { id:'ular-sungai', name:'Warlock Racun', suit:'hujan', cost:3, atk:3, hp:3, art:'keris',
    text:'Tebasan beracun 1 tiap giliran.', poison:true },
  { id:'gurita-badai', name:'Hydra Badai', suit:'hujan', cost:5, atk:6, hp:6, art:'seaqueen',
    text:'Tebasan beracun 1 tiap giliran.', poison:true },
  { id:'burung-hantu', name:'Griffin Emas', suit:'bintang', cost:3, atk:3, hp:3, art:'barong',
    text:'Liar: +1 ATK lawan suit apa pun.' },
  { id:'kijang-komet', name:'Ksatria Naga', suit:'bintang', cost:4, atk:5, hp:4, art:'swordsman',
    text:'Liar: +1 ATK. Tarik 1 kartu.', drawOnPlay:1 },
  { id:'ratu-langit', name:'Malaikat Jatuh', suit:'bintang', cost:6, atk:7, hp:7, art:'queen',
    text:'Liar: +1 ATK. Perisai sayap hitam.', shield:true },
  { id:'kuda-lumping', name:'Ksatria Gelap', suit:'lentera', cost:4, atk:5, hp:3, art:'dancer',
    text:'Aura gelap: musuh sejalur pusing.', stunOnPlay:true },
  { id:'wayang-bintang', name:'Penyihir Arcana', suit:'bintang', cost:2, atk:2, hp:4, art:'owl',
    text:'Liar: +1 ATK. Perisai.', shield:true }
];

/* Spell cards (jurus): played on a lane or on the hero, then discarded.
   kind: heal | shield | poison | draw | stun | storm */
LD.SPELLS = [
  { id:'teh-jahe', name:'Ramuan Naga', suit:'lentera', cost:1, kind:'heal', amount:5, art:'cup',
    text:'Sembuh hero 5 HP.' },
  { id:'payung-sakti', name:'Perisai Arcana', suit:'hujan', cost:1, kind:'shield', amount:4, art:'umbrella',
    text:'Kubah rune emas. Perisai hero 4.' },
  { id:'sambal-setan', name:'Meteor Iblis', suit:'lentera', cost:2, kind:'poison', amount:2, art:'chili',
    text:'Meteor neraka: racun 2 sejalur.' },
  { id:'buku-catatan', name:'Kitab Mantra', suit:'daun', cost:2, kind:'draw', amount:2, art:'book',
    text:'Tarik 2 kartu.' },
  { id:'gendang-pecah', name:'Lonceng Kiamat', suit:'bintang', cost:2, kind:'stun', amount:0, art:'drum',
    text:'Dentangnya membekukan sejalur.' },
  { id:'hujan-badai', name:'Badai Api', suit:'hujan', cost:4, kind:'storm', amount:3, art:'storm',
    text:'Tornado api: semua lawan -3 HP.' },
  { id:'minyak-urut', name:'Ramuan Phoenix', suit:'daun', cost:2, kind:'heal', amount:4, draw:1, art:'cup',
    text:'Bangkit dari abu. Sembuh 4, tarik 1.' }
];

/* Rare draft pool: stronger, splashy, one copy joins your deck. */
LD.RARES = [
  { id:'garuda-lampion', name:'Paladin Cahaya', suit:'lentera', cost:4, atk:6, hp:5, art:'goddess', rare:true,
    text:'Cahaya suci. Perisai. Tarik 1 kartu.', shield:true, drawOnPlay:1 },
  { id:'raksasa-beringin', name:'Titan Batu', suit:'daun', cost:6, atk:6, hp:10, art:'bear', rare:true,
    text:'Perisai. Sembuh hero 4.', shield:true, healHeroOnPlay:4 },
  { id:'naga-muara', name:'Naga Badai Petir', suit:'hujan', cost:5, atk:7, hp:6, art:'dragon', rare:true,
    text:'Racun. Musuh sejalur pusing.', poison:true, stunOnPlay:true },
  { id:'penjaga-galaksi', name:'Lich Agung', suit:'bintang', cost:5, atk:6, hp:8, art:'dalang', rare:true,
    text:'Liar: +1 ATK. Perisai.', shield:true },
  { id:'festival-cahaya', name:'Kiamat Api', suit:'bintang', cost:3, kind:'storm', amount:5, art:'storm', rare:true,
    text:'Hujan meteor: lawan -5 HP.' },
  { id:'jamu-dewa', name:'Mata Air Suci', suit:'daun', cost:2, kind:'heal', amount:10, art:'cup', rare:true,
    text:'Sembuh hero 10 HP.' }
];

LD.CARD_BY_ID = {};
for (const c of LD.CREATURES.concat(LD.SPELLS, LD.RARES)) LD.CARD_BY_ID[c.id] = c;
LD.isSpell = function (card) { return !!card.kind; };

/* Starting deck: 20 cards, every suit twice over, cheap curve first. */
LD.START_DECK = [
  'kucing-lampion','kucing-lampion','ngengat-ember','rubah-warung','kuda-lumping','naga-sate',
  'katak-daun','katak-daun','kura-sirih','rusa-pandan','beruang-bambu',
  'kepiting-hujan','kepiting-hujan','burung-gerimis','ular-sungai','gurita-badai',
  'wayang-bintang','burung-hantu','teh-jahe','payung-sakti','minyak-urut','hujan-badai'
];

/* Relics: passive run-long powers drafted between duels (pick 1 of 3
   after the rare-card draft). Every effect is wired into battle:
   lentera-pusaka +1 ATK for your Lentera creatures; koin-emas +1 koin
   each round; payung-abadi hero starts each duel with 3 shield;
   daun-penawar heal hero 1 HP each round and your poison ticks -1;
   bintang-penunjuk suit-counter hits deal +1 extra damage;
   gendang-perang your creatures costing 3+ enter with a shield. */
LD.RELICS = [
  { id:'lentera-pusaka', name:'Lentera Pusaka', suit:'lentera', icon:'lentera',
    text:'Makhluk Lenteramu +1 ATK.' },
  { id:'koin-emas', name:'Koin Emas Kerajaan', suit:'bintang', icon:'bintang',
    text:'+1 koin tiap ronde.' },
  { id:'payung-abadi', name:'Jubah Badai', suit:'hujan', icon:'hujan',
    text:'Hero mulai duel dengan perisai 3.' },
  { id:'daun-penawar', name:'Ramuan Penawar', suit:'daun', icon:'daun',
    text:'Sembuh 1 HP tiap ronde. Racun di makhlukmu -1.' },
  { id:'bintang-penunjuk', name:'Mata Arcana', suit:'bintang', icon:'bintang',
    text:'Pukulan counter suit +1 damage.' },
  { id:'gendang-perang', name:'Gendang Perang', suit:'lentera', icon:'lentera',
    text:'Makhlukmu cost 3+ masuk dengan perisai.' }
];
LD.RELIC_BY_ID = {};
for (const r of LD.RELICS) LD.RELIC_BY_ID[r.id] = r;
LD.hasRelic = function (run, id) {
  return !!(run && run.relics && run.relics.includes(id));
};

/* Three opponents. aggression: how hard the AI hunts face damage.
   deckBias: suits the AI deck leans on (its intent telegraphs one of them). */
LD.OPPONENTS = [
  { name:'Baron Darma', title:'Penguasa Benteng Api', hp:20, face:'darma', aggression:0.45,
    deckBias:['lentera','lentera','daun','hujan'], taunt:'Bentengku tak pernah jatuh.',
    trait:'Bertahan + rajin sembuh.' },
  { name:'Morvanna', title:'Penyihir Badai', hp:24, face:'roro', aggression:0.68,
    deckBias:['hujan','hujan','daun','bintang'], taunt:'Gerimis dulu, badai kemudian.',
    trait:'Racun, pusing, badai.' },
  { name:'Ratu Kegelapan', title:'Penguasa Takhta Hitam', hp:28, face:'ratu', aggression:0.9,
    deckBias:['bintang','lentera','hujan','daun'], taunt:'Semua cahaya akan padam di hadapanku.',
    trait:'Buru jalur kosong.' }
];

/* Weather rotates each round and boosts one suit by +1 ATK for both sides. */
LD.WEATHERS = [
  { id:'cerah',    name:'MALAM CERAH',   suit:'lentera', icon:'lentera',
    text:'Lentera +1 ATK' },
  { id:'gerimis',  name:'GERIMIS',       suit:'hujan',   icon:'hujan',
    text:'Hujan +1 ATK' },
  { id:'berangin', name:'ANGIN DAUN',    suit:'daun',    icon:'daun',
    text:'Daun +1 ATK' },
  { id:'berbintang',name:'LANGIT BINTANG',suit:'bintang', icon:'bintang',
    text:'Bintang +1 ATK' }
];

LD.LANE_NAMES = ['JALUR KIRI', 'JALUR TENGAH', 'JALUR KANAN'];
LD.HERO = { name:'Kamu', title:'Pemburu Monster', hp:20, face:'hero' };
