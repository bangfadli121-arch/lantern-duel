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
  { id:'kucing-lampion', name:'Kucing Lampion', suit:'lentera', cost:1, atk:2, hp:2, art:'cat',
    text:'Api kecil, nyali besar.' },
  { id:'ngengat-ember', name:'Ngengat Ember', suit:'lentera', cost:2, atk:3, hp:2, art:'moth',
    text:'Menari terlalu dekat.' },
  { id:'rubah-warung', name:'Rubah Warung', suit:'lentera', cost:3, atk:4, hp:3, art:'fox',
    text:'Tarik 1 kartu saat dimainkan.', drawOnPlay:1 },
  { id:'naga-sate', name:'Naga Sate', suit:'lentera', cost:5, atk:6, hp:5, art:'dragon',
    text:'Dibakar di arang pasar.' },
  { id:'katak-daun', name:'Katak Daun', suit:'daun', cost:1, atk:1, hp:3, art:'frog',
    text:'Sembuh hero 2 HP.', healHeroOnPlay:2 },
  { id:'kura-sirih', name:'Kura Sirih', suit:'daun', cost:2, atk:1, hp:5, art:'turtle',
    text:'Perisai pukulan pertama.', shield:true },
  { id:'rusa-pandan', name:'Rusa Pandan', suit:'daun', cost:3, atk:3, hp:4, art:'deer',
    text:'Wangi pandan menenangkan.' },
  { id:'beruang-bambu', name:'Beruang Bambu', suit:'daun', cost:5, atk:5, hp:7, art:'bear',
    text:'Perisai pukulan pertama.', shield:true },
  { id:'kepiting-hujan', name:'Kepiting Hujan', suit:'hujan', cost:1, atk:2, hp:2, art:'crab',
    text:'Capit basah, sakit juga.' },
  { id:'burung-gerimis', name:'Burung Gerimis', suit:'hujan', cost:2, atk:2, hp:3, art:'bird',
    text:'Musuh sejalur pusing.', stunOnPlay:true },
  { id:'ular-sungai', name:'Ular Sungai', suit:'hujan', cost:3, atk:3, hp:3, art:'snake',
    text:'Racun 1 tiap giliran.', poison:true },
  { id:'gurita-badai', name:'Gurita Badai', suit:'hujan', cost:5, atk:6, hp:6, art:'octopus',
    text:'Racun 1 tiap giliran.', poison:true },
  { id:'burung-hantu', name:'Hantu Bintang', suit:'bintang', cost:3, atk:3, hp:3, art:'owl',
    text:'Liar: +1 ATK lawan suit apa pun.' },
  { id:'kijang-komet', name:'Kijang Komet', suit:'bintang', cost:4, atk:5, hp:4, art:'deer',
    text:'Liar: +1 ATK. Tarik 1 kartu.', drawOnPlay:1 },
  { id:'ratu-langit', name:'Ratu Langit', suit:'bintang', cost:6, atk:7, hp:7, art:'queen',
    text:'Liar: +1 ATK. Perisai bintang.', shield:true }
];

/* Spell cards (jurus): played on a lane or on the hero, then discarded.
   kind: heal | shield | poison | draw | stun | storm */
LD.SPELLS = [
  { id:'teh-jahe', name:'Teh Jahe', suit:'lentera', cost:1, kind:'heal', amount:5, art:'cup',
    text:'Sembuh hero 5 HP.' },
  { id:'payung-sakti', name:'Payung Sakti', suit:'hujan', cost:1, kind:'shield', amount:4, art:'umbrella',
    text:'Perisai hero 4.' },
  { id:'sambal-setan', name:'Sambal Setan', suit:'lentera', cost:2, kind:'poison', amount:2, art:'chili',
    text:'Sejalur kena racun 2.' },
  { id:'buku-catatan', name:'Buku Catatan', suit:'daun', cost:2, kind:'draw', amount:2, art:'book',
    text:'Tarik 2 kartu.' },
  { id:'gendang-pecah', name:'Gendang Pecah', suit:'bintang', cost:2, kind:'stun', amount:0, art:'drum',
    text:'Sejalur pusing 1 giliran.' },
  { id:'hujan-badai', name:'Hujan Badai', suit:'hujan', cost:4, kind:'storm', amount:3, art:'storm',
    text:'Semua lawan -3 HP.' }
];

/* Rare draft pool: stronger, splashy, one copy joins your deck. */
LD.RARES = [
  { id:'garuda-lampion', name:'Garuda Lampion', suit:'lentera', cost:4, atk:6, hp:5, art:'bird', rare:true,
    text:'Perisai. Tarik 1 kartu.', shield:true, drawOnPlay:1 },
  { id:'raksasa-beringin', name:'Raksasa Beringin', suit:'daun', cost:6, atk:6, hp:10, art:'bear', rare:true,
    text:'Perisai. Sembuh hero 4.', shield:true, healHeroOnPlay:4 },
  { id:'naga-muara', name:'Naga Muara', suit:'hujan', cost:5, atk:7, hp:6, art:'dragon', rare:true,
    text:'Racun. Musuh sejalur pusing.', poison:true, stunOnPlay:true },
  { id:'penjaga-galaksi', name:'Penjaga Galaksi', suit:'bintang', cost:5, atk:6, hp:8, art:'owl', rare:true,
    text:'Liar: +1 ATK. Perisai.', shield:true },
  { id:'festival-cahaya', name:'Festival Cahaya', suit:'bintang', cost:3, kind:'storm', amount:5, art:'storm', rare:true,
    text:'Semua makhluk lawan -5 HP.' },
  { id:'jamu-dewa', name:'Jamu Dewa', suit:'daun', cost:2, kind:'heal', amount:10, art:'cup', rare:true,
    text:'Sembuh hero 10 HP.' }
];

LD.CARD_BY_ID = {};
for (const c of LD.CREATURES.concat(LD.SPELLS, LD.RARES)) LD.CARD_BY_ID[c.id] = c;
LD.isSpell = function (card) { return !!card.kind; };

/* Starting deck: 20 cards, every suit twice over, cheap curve first. */
LD.START_DECK = [
  'kucing-lampion','kucing-lampion','ngengat-ember','rubah-warung','naga-sate',
  'katak-daun','katak-daun','kura-sirih','rusa-pandan','beruang-bambu',
  'kepiting-hujan','kepiting-hujan','burung-gerimis','ular-sungai','gurita-badai',
  'burung-hantu','teh-jahe','payung-sakti','buku-catatan','hujan-badai'
];

/* Three opponents. aggression: how hard the AI hunts face damage.
   deckBias: suits the AI deck leans on (its intent telegraphs one of them). */
LD.OPPONENTS = [
  { name:'Pak Darma', title:'Penjaga Warung', hp:20, face:'darma', aggression:0.45,
    deckBias:['lentera','lentera','daun','hujan'], taunt:'Warungku, aturanku, Nak.' },
  { name:'Nyi Roro Hujan', title:'Dalang Hujan', hp:24, face:'roro', aggression:0.68,
    deckBias:['hujan','hujan','daun','bintang'], taunt:'Gerimis dulu, badai kemudian.' },
  { name:'Ratu Lampion', title:'Penguasa Pasar Malam', hp:28, face:'ratu', aggression:0.9,
    deckBias:['bintang','lentera','hujan','daun'], taunt:'Semua cahaya di sini milikku.' }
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
LD.HERO = { name:'Kamu', title:'Pendatang Pasar', hp:20, face:'hero' };
