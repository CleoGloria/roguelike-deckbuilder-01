// DAWNSPIRE data: every card, enemy, elite, boss, relic and event in the game.
// Cards are plain data; state.js interprets the `fx` verbs, so a new card is a
// new row here, never new engine code. `up` is the upgraded (+) version.

export const VIEW = { w: 1280, h: 720 };
export const HERO = { name: 'Wren, Dawn Knight', maxHp: 80, energy: 3, draw: 5, gold: 99 };
export const FLOORS = 15; // floor 15 is the boss; the map ends the run there

// fx verbs: dmg (per hit), hits, all (hit every enemy), block, draw, energy,
// strength, vuln, weak, burn, heal, exhaust (card leaves the fight),
// selfDmg, gold. Targeted cards aim at the selected enemy.
export const CARDS = [
  // ---- starter deck ----
  { id: 'strike', name: 'Sun Strike', cost: 1, type: 'attack', rarity: 'starter', icon: '☀', hue: '#f59e0b',
    text: 'Deal 6 damage.', fx: { dmg: 6 }, upText: 'Deal 9 damage.', up: { dmg: 9 } },
  { id: 'guard', name: 'Dawn Guard', cost: 1, type: 'skill', rarity: 'starter', icon: '🛡', hue: '#38bdf8',
    text: 'Gain 5 Block.', fx: { block: 5 }, upText: 'Gain 8 Block.', up: { block: 8 } },
  { id: 'flare', name: 'Flare Jab', cost: 0, type: 'attack', rarity: 'starter', icon: '✦', hue: '#fb7185',
    text: 'Deal 3 damage. Draw 1.', fx: { dmg: 3, draw: 1 }, upText: 'Deal 5 damage. Draw 1.', up: { dmg: 5, draw: 1 } },
  // ---- common attacks ----
  { id: 'cleave', name: 'Arc Cleave', cost: 1, type: 'attack', rarity: 'common', icon: '🌙', hue: '#f59e0b',
    text: 'Deal 5 damage to ALL enemies.', fx: { dmg: 5, all: true }, upText: 'Deal 8 damage to ALL enemies.', up: { dmg: 8, all: true } },
  { id: 'twin', name: 'Twin Rays', cost: 1, type: 'attack', rarity: 'common', icon: '⚡', hue: '#facc15',
    text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 }, upText: 'Deal 6 damage twice.', up: { dmg: 6, hits: 2 } },
  { id: 'pommel', name: 'Pommel Verse', cost: 1, type: 'attack', rarity: 'common', icon: '📖', hue: '#a78bfa',
    text: 'Deal 7 damage. Draw 1.', fx: { dmg: 7, draw: 1 }, upText: 'Deal 10 damage. Draw 2.', up: { dmg: 10, draw: 2 } },
  { id: 'ember', name: 'Ember Brand', cost: 1, type: 'attack', rarity: 'common', icon: '🔥', hue: '#f97316',
    text: 'Deal 5 damage. Apply 3 Burn.', fx: { dmg: 5, burn: 3 }, upText: 'Deal 7 damage. Apply 5 Burn.', up: { dmg: 7, burn: 5 } },
  { id: 'shove', name: 'Shield Shove', cost: 1, type: 'attack', rarity: 'common', icon: '💨', hue: '#38bdf8',
    text: 'Deal 5 damage. Gain 4 Block.', fx: { dmg: 5, block: 4 }, upText: 'Deal 8 damage. Gain 6 Block.', up: { dmg: 8, block: 6 } },
  { id: 'expose', name: 'Expose', cost: 1, type: 'attack', rarity: 'common', icon: '🎯', hue: '#fb7185',
    text: 'Deal 4 damage. Apply 2 Vulnerable.', fx: { dmg: 4, vuln: 2 }, upText: 'Deal 6 damage. Apply 3 Vulnerable.', up: { dmg: 6, vuln: 3 } },
  { id: 'heavy', name: 'Bell Toll', cost: 2, type: 'attack', rarity: 'common', icon: '🔔', hue: '#f59e0b',
    text: 'Deal 14 damage.', fx: { dmg: 14 }, upText: 'Deal 20 damage.', up: { dmg: 20 } },
  { id: 'sweep', name: 'Petal Sweep', cost: 0, type: 'attack', rarity: 'common', icon: '🌸', hue: '#f9a8d4',
    text: 'Deal 4 damage.', fx: { dmg: 4 }, upText: 'Deal 7 damage.', up: { dmg: 7 } },
  // ---- common skills ----
  { id: 'brace', name: 'Brace', cost: 1, type: 'skill', rarity: 'common', icon: '🧱', hue: '#38bdf8',
    text: 'Gain 8 Block.', fx: { block: 8 }, upText: 'Gain 12 Block.', up: { block: 12 } },
  { id: 'sidestep', name: 'Sidestep', cost: 0, type: 'skill', rarity: 'common', icon: '🌀', hue: '#2dd4bf',
    text: 'Gain 4 Block. Draw 1.', fx: { block: 4, draw: 1 }, upText: 'Gain 7 Block. Draw 1.', up: { block: 7, draw: 1 } },
  { id: 'secondwind', name: 'Second Wind', cost: 1, type: 'skill', rarity: 'common', icon: '🍃', hue: '#4ade80',
    text: 'Draw 2 cards.', fx: { draw: 2 }, upText: 'Draw 3 cards.', up: { draw: 3 } },
  { id: 'kindle', name: 'Kindle', cost: 0, type: 'skill', rarity: 'common', icon: '🕯', hue: '#f97316',
    text: 'Gain 1 Energy. Exhaust.', fx: { energy: 1, exhaust: true }, upText: 'Gain 2 Energy. Exhaust.', up: { energy: 2, exhaust: true } },
  { id: 'sap', name: 'Sap Strength', cost: 1, type: 'skill', rarity: 'common', icon: '🌿', hue: '#4ade80',
    text: 'Apply 2 Weak. Gain 4 Block.', fx: { weak: 2, block: 4 }, upText: 'Apply 3 Weak. Gain 6 Block.', up: { weak: 3, block: 6 } },
  { id: 'ward', name: 'Glass Ward', cost: 2, type: 'skill', rarity: 'common', icon: '🔷', hue: '#38bdf8',
    text: 'Gain 14 Block.', fx: { block: 14 }, upText: 'Gain 19 Block.', up: { block: 19 } },
  { id: 'rally', name: 'Rally', cost: 1, type: 'skill', rarity: 'common', icon: '🚩', hue: '#fb7185',
    text: 'Gain 2 Strength this fight.', fx: { strength: 2 }, upText: 'Gain 3 Strength this fight.', up: { strength: 3 } },
  { id: 'bandage', name: 'Field Bandage', cost: 1, type: 'skill', rarity: 'common', icon: '🩹', hue: '#4ade80',
    text: 'Heal 5 HP. Exhaust.', fx: { heal: 5, exhaust: true }, upText: 'Heal 9 HP. Exhaust.', up: { heal: 9, exhaust: true } },
  // ---- uncommon ----
  { id: 'sunfall', name: 'Sunfall', cost: 2, type: 'attack', rarity: 'uncommon', icon: '🌅', hue: '#f97316',
    text: 'Deal 10 damage to ALL. Apply 2 Burn to ALL.', fx: { dmg: 10, all: true, burn: 2, burnAll: true },
    upText: 'Deal 14 damage to ALL. Apply 3 Burn to ALL.', up: { dmg: 14, all: true, burn: 3, burnAll: true } },
  { id: 'riposte', name: 'Riposte', cost: 1, type: 'attack', rarity: 'uncommon', icon: '🤺', hue: '#a78bfa',
    text: 'Deal damage equal to your Block.', fx: { dmgBlock: true }, upText: 'Deal damage equal to your Block + 6.', up: { dmgBlock: true, dmg: 6 } },
  { id: 'flurry', name: 'Verse Flurry', cost: 1, type: 'attack', rarity: 'uncommon', icon: '🎵', hue: '#f9a8d4',
    text: 'Deal 3 damage 3 times.', fx: { dmg: 3, hits: 3 }, upText: 'Deal 4 damage 3 times.', up: { dmg: 4, hits: 3 } },
  { id: 'pyre', name: 'Pyre Hymn', cost: 2, type: 'attack', rarity: 'uncommon', icon: '🎶', hue: '#f97316',
    text: 'Apply 7 Burn. Exhaust.', fx: { burn: 7, exhaust: true }, upText: 'Apply 11 Burn. Exhaust.', up: { burn: 11, exhaust: true } },
  { id: 'bulwark', name: 'Bulwark', cost: 2, type: 'skill', rarity: 'uncommon', icon: '🏰', hue: '#38bdf8',
    text: 'Gain 11 Block. Draw 1.', fx: { block: 11, draw: 1 }, upText: 'Gain 16 Block. Draw 1.', up: { block: 16, draw: 1 } },
  { id: 'meditate', name: 'Meditate', cost: 1, type: 'skill', rarity: 'uncommon', icon: '🧘', hue: '#2dd4bf',
    text: 'Gain 2 Energy. Draw 1. Exhaust.', fx: { energy: 2, draw: 1, exhaust: true },
    upText: 'Gain 2 Energy. Draw 2. Exhaust.', up: { energy: 2, draw: 2, exhaust: true } },
  { id: 'doom', name: 'Doom Verse', cost: 1, type: 'skill', rarity: 'uncommon', icon: '💀', hue: '#a78bfa',
    text: 'Apply 3 Vulnerable and 3 Weak.', fx: { vuln: 3, weak: 3 }, upText: 'Apply 4 Vulnerable and 4 Weak.', up: { vuln: 4, weak: 4 } },
  { id: 'mirror', name: 'Mirror Step', cost: 1, type: 'skill', rarity: 'uncommon', icon: '🪞', hue: '#2dd4bf',
    text: 'Gain Block equal to enemy intent.', fx: { blockIntent: true }, upText: 'Gain Block equal to intent + 5.', up: { blockIntent: true, block: 5 } },
  { id: 'bloodprice', name: 'Blood Price', cost: 0, type: 'skill', rarity: 'uncommon', icon: '🩸', hue: '#fb7185',
    text: 'Lose 3 HP. Gain 2 Energy. Draw 1.', fx: { selfDmg: 3, energy: 2, draw: 1 },
    upText: 'Lose 3 HP. Gain 2 Energy. Draw 2.', up: { selfDmg: 3, energy: 2, draw: 2 } },
  // ---- powers (stay in play all fight) ----
  { id: 'dawnchorus', name: 'Dawn Chorus', cost: 2, type: 'power', rarity: 'uncommon', icon: '🐦', hue: '#facc15',
    text: 'POWER: +1 Strength each turn.', fx: { power: 'chorus' }, upText: 'POWER: +2 Strength each turn.', up: { power: 'chorus2' } },
  { id: 'emberheart', name: 'Ember Heart', cost: 1, type: 'power', rarity: 'uncommon', icon: '❤', hue: '#f97316',
    text: 'POWER: Burn ticks +2 damage.', fx: { power: 'emberheart' }, upText: 'POWER: Burn ticks +4 damage.', up: { power: 'emberheart2' } },
  { id: 'stonechant', name: 'Stone Chant', cost: 2, type: 'power', rarity: 'uncommon', icon: '🗿', hue: '#38bdf8',
    text: 'POWER: Gain 4 Block each turn.', fx: { power: 'stonechant' }, upText: 'POWER: Gain 7 Block each turn.', up: { power: 'stonechant2' } },
  { id: 'thornsong', name: 'Thorn Song', cost: 1, type: 'power', rarity: 'uncommon', icon: '🌹', hue: '#4ade80',
    text: 'POWER: Attackers take 3 damage.', fx: { power: 'thornsong' }, upText: 'POWER: Attackers take 5 damage.', up: { power: 'thornsong2' } },
  // ---- rare ----
  { id: 'nova', name: 'Nova Verse', cost: 3, type: 'attack', rarity: 'rare', icon: '💥', hue: '#f59e0b',
    text: 'Deal 22 damage to ALL enemies.', fx: { dmg: 22, all: true }, upText: 'Deal 30 damage to ALL enemies.', up: { dmg: 30, all: true } },
  { id: 'execution', name: 'Final Verse', cost: 2, type: 'attack', rarity: 'rare', icon: '⚔', hue: '#fb7185',
    text: 'Deal 16 damage. Double vs Vulnerable.', fx: { dmg: 16, doubleVuln: true },
    upText: 'Deal 22 damage. Double vs Vulnerable.', up: { dmg: 22, doubleVuln: true } },
  { id: 'phoenix', name: 'Phoenix Refrain', cost: 2, type: 'skill', rarity: 'rare', icon: '🦅', hue: '#f97316',
    text: 'Heal 10 HP. Gain 8 Block. Exhaust.', fx: { heal: 10, block: 8, exhaust: true },
    upText: 'Heal 16 HP. Gain 12 Block. Exhaust.', up: { heal: 16, block: 12, exhaust: true } },
  { id: 'overdrive', name: 'Overdrive', cost: 1, type: 'skill', rarity: 'rare', icon: '🚀', hue: '#facc15',
    text: 'Draw 3. Gain 1 Energy. Exhaust.', fx: { draw: 3, energy: 1, exhaust: true },
    upText: 'Draw 4. Gain 2 Energy. Exhaust.', up: { draw: 4, energy: 2, exhaust: true } },
  { id: 'aegis', name: 'Aegis of Dawn', cost: 3, type: 'power', rarity: 'rare', icon: '🌞', hue: '#facc15',
    text: 'POWER: +2 Energy each turn.', fx: { power: 'aegis' }, upText: 'POWER: +2 Energy, draw +1 each turn.', up: { power: 'aegis2' } },
  { id: 'wildfire', name: 'Wildfire', cost: 2, type: 'power', rarity: 'rare', icon: '🌋', hue: '#f97316',
    text: 'POWER: Apply 2 Burn to ALL each turn.', fx: { power: 'wildfire' },
    upText: 'POWER: Apply 3 Burn to ALL each turn.', up: { power: 'wildfire2' } },
];

export const cardById = (id) => CARDS.find((c) => c.id === id);
export const STARTER_DECK = ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'flare', 'flare'];
export const RARITY_PRICE = { common: 45, uncommon: 75, rare: 150 };
export const RARITY_COLOR = { starter: '#94a3b8', common: '#64748b', uncommon: '#0ea5e9', rare: '#f59e0b' };

// Enemy shapes are drawn by render.js: blob, bat, knight, golem, moth, crab,
// imp, wraith, boar, cultist, sentinel, hydra, boss.
export const ENEMIES = [
  { id: 'slime', name: 'Dew Slime', hp: [26, 32], shape: 'blob', body: '#4ade80', accent: '#166534',
    moves: [{ kind: 'attack', amt: 7 }, { kind: 'attack', amt: 9 }, { kind: 'defend', amt: 8 }] },
  { id: 'bat', name: 'Gloam Bat', hp: [20, 26], shape: 'bat', body: '#a78bfa', accent: '#5b21b6',
    moves: [{ kind: 'multi', amt: 3, hits: 2 }, { kind: 'attack', amt: 8 }] },
  { id: 'imp', name: 'Cinder Imp', hp: [24, 30], shape: 'imp', body: '#fb923c', accent: '#9a3412',
    moves: [{ kind: 'attack', amt: 8 }, { kind: 'debuff', weak: 1 }, { kind: 'attack', amt: 10 }] },
  { id: 'crab', name: 'Brass Crab', hp: [34, 42], shape: 'crab', body: '#f59e0b', accent: '#92400e',
    moves: [{ kind: 'defend', amt: 10 }, { kind: 'attack', amt: 11 }] },
  { id: 'moth', name: 'Lamp Moth', hp: [28, 36], shape: 'moth', body: '#f9a8d4', accent: '#9d174d',
    moves: [{ kind: 'debuff', vuln: 2 }, { kind: 'attack', amt: 9 }, { kind: 'multi', amt: 4, hits: 2 }] },
  { id: 'boar', name: 'Thorn Boar', hp: [40, 48], shape: 'boar', body: '#84cc16', accent: '#3f6212',
    moves: [{ kind: 'attack', amt: 12 }, { kind: 'buff', strength: 2 }, { kind: 'attack', amt: 13 }] },
  { id: 'cultist', name: 'Dusk Cultist', hp: [36, 44], shape: 'cultist', body: '#818cf8', accent: '#3730a3',
    moves: [{ kind: 'buff', strength: 3 }, { kind: 'attack', amt: 9 }, { kind: 'attack', amt: 11 }] },
  { id: 'knight', name: 'Rust Knight', hp: [46, 56], shape: 'knight', body: '#94a3b8', accent: '#334155',
    moves: [{ kind: 'attack', amt: 13 }, { kind: 'defend', amt: 12 }, { kind: 'multi', amt: 5, hits: 2 }] },
  { id: 'wraith', name: 'Mist Wraith', hp: [38, 46], shape: 'wraith', body: '#67e8f9', accent: '#155e75',
    moves: [{ kind: 'debuff', weak: 2 }, { kind: 'attack', amt: 12 }, { kind: 'attack', amt: 14 }] },
  { id: 'golem', name: 'Stair Golem', hp: [58, 70], shape: 'golem', body: '#d6a05a', accent: '#78350f',
    moves: [{ kind: 'attack', amt: 15 }, { kind: 'defend', amt: 14 }, { kind: 'attack', amt: 17 }] },
  { id: 'sentinel', name: 'Sun Sentinel', hp: [52, 62], shape: 'sentinel', body: '#fde047', accent: '#a16207',
    moves: [{ kind: 'multi', amt: 5, hits: 3 }, { kind: 'buff', strength: 2 }, { kind: 'attack', amt: 14 }] },
  { id: 'hydra', name: 'Petal Hydra', hp: [64, 76], shape: 'hydra', body: '#34d399', accent: '#065f46',
    moves: [{ kind: 'multi', amt: 4, hits: 3 }, { kind: 'attack', amt: 16 }, { kind: 'defend', amt: 12 }] },
];
export const ELITES = [
  { id: 'elite-knight', name: 'ELITE · Gilded Warden', hp: [95, 110], shape: 'knight', body: '#fbbf24', accent: '#92400e',
    moves: [{ kind: 'attack', amt: 16 }, { kind: 'multi', amt: 6, hits: 3 }, { kind: 'defend', amt: 16 }, { kind: 'buff', strength: 2 }] },
  { id: 'elite-moth', name: 'ELITE · Eclipse Moth', hp: [85, 98], shape: 'moth', body: '#c084fc', accent: '#581c87',
    moves: [{ kind: 'debuff', vuln: 2, weak: 1 }, { kind: 'multi', amt: 6, hits: 3 }, { kind: 'attack', amt: 18 }] },
  { id: 'elite-golem', name: 'ELITE · Gate Colossus', hp: [120, 135], shape: 'golem', body: '#b45309', accent: '#451a03',
    moves: [{ kind: 'attack', amt: 20 }, { kind: 'defend', amt: 20 }, { kind: 'attack', amt: 22 }] },
];
export const BOSS = { id: 'boss', name: '☀ THE HOLLOW SUN', hp: [160, 160], shape: 'boss', body: '#f97316', accent: '#7c2d12',
  moves: [{ kind: 'attack', amt: 18 }, { kind: 'multi', amt: 6, hits: 3 }, { kind: 'buff', strength: 3 },
          { kind: 'debuff', vuln: 2 }, { kind: 'attack', amt: 24 }, { kind: 'defend', amt: 18 }] };
export const enemyById = (id) => [...ENEMIES, ...ELITES, BOSS].find((e) => e.id === id);

export const RELICS = [
  { id: 'sunstone', name: 'Sunstone', icon: '🌞', text: 'Start each fight with 8 Block.' },
  { id: 'warhorn', name: 'War Horn', icon: '📯', text: 'Start each fight with 1 Strength.' },
  { id: 'swiftboots', name: 'Swift Boots', icon: '🥾', text: 'Draw 1 extra card each turn.' },
  { id: 'embervial', name: 'Ember Vial', icon: '🧪', text: 'Your Burn deals +2 damage.' },
  { id: 'goldtooth', name: 'Gold Tooth', icon: '🦷', text: 'Gain 40% more gold from fights.' },
  { id: 'heartseed', name: 'Heart Seed', icon: '🌱', text: 'Heal 6 HP after every fight.' },
  { id: 'thornmail', name: 'Thorn Mail', icon: '🦔', text: 'Attackers take 2 damage.' },
  { id: 'bigheart', name: 'Giant Heart', icon: '💗', text: '+14 Max HP. Heal 14.' },
  { id: 'luckycoin', name: 'Lucky Coin', icon: '🪙', text: 'Shops are 25% cheaper.' },
  { id: 'campkit', name: 'Camp Kit', icon: '⛺', text: 'Rest sites heal 50% more.' },
  { id: 'firstlight', name: 'First Light', icon: '🌄', text: 'Your first attack each fight deals +8.' },
  { id: 'dawncrown', name: 'Dawn Crown', icon: '👑', text: '+1 Energy each turn. Elite reward.' },
];
export const relicById = (id) => RELICS.find((r) => r.id === id);

export const EVENTS = [
  { id: 'fountain', title: '⛲ The Singing Fountain', body: 'Water hums a verse you almost remember.',
    choices: [
      { label: 'Drink deep — heal 18 HP', fx: { heal: 18 } },
      { label: 'Fill a vial — gain a random relic', fx: { relic: true } },
      { label: 'Toss a coin — pay 30 gold, upgrade a random card', fx: { gold: -30, upgradeRandom: true } },
    ] },
  { id: 'shrine', title: '🕯 Shrine of Embers', body: 'Offer something of yours to the first light.',
    choices: [
      { label: 'Offer blood — lose 8 HP, gain a rare card', fx: { selfDmg: 8, rareCard: true } },
      { label: 'Offer gold — pay 60 gold, gain a relic', fx: { gold: -60, relic: true } },
      { label: 'Pray — heal 10 HP', fx: { heal: 10 } },
    ] },
  { id: 'peddler', title: '🎒 The Stair Peddler', body: '"Cards, verses, second chances — cheap today!"',
    choices: [
      { label: 'Buy a mystery card — 40 gold', fx: { gold: -40, randomCard: true } },
      { label: 'Sell a memory — remove a random card, gain 50 gold', fx: { gold: 50, removeRandom: true } },
      { label: 'Walk on — heal 6 HP', fx: { heal: 6 } },
    ] },
  { id: 'mirrorpool', title: '🪞 Mirror Pool', body: 'Your reflection holds a deck you do not own. Yet.',
    choices: [
      { label: 'Reach in — upgrade 2 random cards', fx: { upgradeRandom: 2 } },
      { label: 'Shatter it — gain 75 gold, lose 6 HP', fx: { gold: 75, selfDmg: 6 } },
      { label: 'Rest by the pool — heal 14 HP', fx: { heal: 14 } },
    ] },
];

export const NODE_INFO = {
  battle: { icon: '⚔', label: 'Battle', color: '#f97316' },
  elite: { icon: '👑', label: 'ELITE', color: '#dc2626' },
  shop: { icon: '🛒', label: 'Shop', color: '#f59e0b' },
  rest: { icon: '🔥', label: 'Rest', color: '#22c55e' },
  event: { icon: '❓', label: 'Event', color: '#a855f7' },
  treasure: { icon: '💎', label: 'Treasure', color: '#06b6d4' },
  boss: { icon: '☀', label: 'BOSS', color: '#7c2d12' },
};
