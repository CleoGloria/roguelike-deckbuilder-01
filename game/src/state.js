// The run itself: map climbing, card combat, drafts, shop, rest, events,
// relics, win/lose. Pure rules — no drawing, no DOM — so logic tests can play
// whole runs headlessly. Render/input read this state and call these methods.
// Every visible effect also lands in `events` for floaters, shake and sound.

import { CARDS, cardById, STARTER_DECK, ENEMIES, ELITES, BOSS, RELICS, relicById, EVENTS, HERO, RARITY_PRICE } from './config.js';
import { Rng } from './random.js';
import { generateMap, reachableNodes } from './map.js';

export const makeCard = (id, up = false) => ({ id, up });
export const cardDef = (card) => cardById(card.id);
export const cardFx = (card) => (card.up ? { ...cardDef(card).fx, ...cardDef(card).up } : cardDef(card).fx);
export const cardText = (card) => (card.up ? cardDef(card).upText : cardDef(card).text);
export const cardName = (card) => cardDef(card).name + (card.up ? '+' : '');

export class Run {
  constructor(seed = 'dawn', ascension = 0) {
    this.seed = String(seed);
    this.ascension = ascension;
    this.rng = new Rng(this.seed);
    this.screen = 'menu';
    this.events = [];
    this.stats = { fights: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, turns: 0 };
    this.resetHero();
  }

  resetHero() {
    this.maxHp = HERO.maxHp; this.hp = HERO.maxHp; this.gold = HERO.gold;
    this.deck = STARTER_DECK.map((id) => makeCard(id));
    this.relics = [];
    this.map = null; this.node = null; this.floor = 0;
    this.combat = null; this.reward = null; this.shop = null; this.event = null;
    this.message = '';
  }

  startRun() {
    this.rng = new Rng(this.seed);
    this.resetHero();
    this.map = generateMap(this.rng);
    this.screen = 'map';
    this.message = 'Choose your first room, Wren.';
    this.events.push({ kind: 'start' });
  }

  hasRelic(id) { return this.relics.includes(id); }
  reachable() { return reachableNodes(this.map, this.node); }

  // ---------- map ----------
  chooseNode(node) {
    if (this.screen !== 'map' || !this.reachable().includes(node)) return false;
    this.node = node; this.floor = node.floor;
    node.visited = true;
    this.events.push({ kind: 'step', nodeType: node.type });
    if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') this.startCombat(node.type);
    else if (node.type === 'shop') this.openShop();
    else if (node.type === 'rest') { this.screen = 'rest'; this.restMode = 'choose'; }
    else if (node.type === 'event') { this.event = { def: this.rng.pick(EVENTS), done: false, result: '' }; this.screen = 'event'; }
    else if (node.type === 'treasure') {
      this.reward = { gold: this.rng.int(25, 45), cards: this.draftCards(3), relic: this.randomRelic(), title: '💎 Treasure!' };
      this.gold += this.reward.gold; this.screen = 'reward';
    }
    return true;
  }

  backToMap(message = '') {
    this.combat = null; this.reward = null; this.shop = null; this.event = null;
    this.screen = 'map'; this.message = message || `Floor ${this.floor} cleared. The spire continues…`;
  }

  // ---------- combat setup ----------
  encounterFor(kind) {
    const f = this.floor;
    if (kind === 'boss') return [BOSS];
    if (kind === 'elite') return [this.rng.pick(ELITES)];
    const tier = ENEMIES.filter((e) => {
      const mid = (e.hp[0] + e.hp[1]) / 2;
      return f <= 3 ? mid <= 32 : f <= 8 ? mid <= 50 : mid >= 32;
    });
    const count = f <= 3 ? 1 : this.rng.weighted([[1, 6], [2, 4], [3, f >= 9 ? 1 : 0]]);
    const picks = [];
    for (let i = 0; i < count; i++) picks.push(this.rng.pick(tier));
    if (count === 3) picks.sort((a, b) => a.hp[0] - b.hp[0]).pop(), picks.push(this.rng.pick(tier.slice(0, 4)));
    return picks;
  }

  spawnEnemy(def) {
    const scale = 1 + (this.floor - 1) * 0.018 + this.ascension * 0.09;
    const hp = Math.round(this.rng.int(def.hp[0], def.hp[1]) * scale);
    const enemy = { def, hp, maxHp: hp, block: 0, strength: 0, vuln: 0, weak: 0, burn: 0, intent: null, flash: 0 };
    this.rollIntent(enemy);
    return enemy;
  }

  rollIntent(enemy) {
    const moves = enemy.def.moves;
    let move = this.rng.pick(moves);
    if (move.kind === 'debuff' && enemy.intent?.kind === 'debuff' && moves.length > 1) move = this.rng.pick(moves);
    enemy.intent = { ...move, amt: move.amt ? Math.max(2, move.amt - 2 + Math.floor((this.floor - 1) / 5) + this.ascension) : move.amt };
  }

  intentDamage(enemy) {
    const m = enemy.intent;
    if (!m || (m.kind !== 'attack' && m.kind !== 'multi')) return 0;
    let per = m.amt + enemy.strength;
    if (enemy.weak > 0) per = Math.floor(per * 0.75);
    return per * (m.hits ?? 1);
  }

  startCombat(kind) {
    const enemies = this.encounterFor(kind).map((d) => this.spawnEnemy(d));
    const maxEnergy = HERO.energy + (this.hasRelic('dawncrown') ? 1 : 0);
    this.combat = {
      kind, enemies, turn: 1, energy: maxEnergy, maxEnergy,
      drawPile: this.rng.shuffle(this.deck), hand: [], discard: [], exhausted: [],
      block: this.hasRelic('sunstone') ? 8 : 0,
      strength: this.hasRelic('warhorn') ? 1 : 0,
      vuln: 0, weak: 0, powers: {}, selected: 0, firstAttackUsed: false,
      log: kind === 'boss' ? 'The Hollow Sun rises!' : kind === 'elite' ? 'An elite bars the stair!' : 'Enemies approach!',
    };
    this.stats.fights++;
    if (kind === 'elite') this.stats.elites++;
    this.drawCards(HERO.draw + (this.hasRelic('swiftboots') ? 1 : 0));
    this.screen = 'combat';
    this.events.push({ kind: 'combatStart', combatKind: kind });
  }

  drawCards(n) {
    const c = this.combat;
    for (let i = 0; i < n; i++) {
      if (!c.drawPile.length) {
        if (!c.discard.length) return;
        c.drawPile = this.rng.shuffle(c.discard); c.discard = [];
        this.events.push({ kind: 'shuffle' });
      }
      if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
    }
  }

  aliveEnemies() { return this.combat.enemies.filter((e) => e.hp > 0); }

  // ---------- playing cards ----------
  canPlay(card) { return this.screen === 'combat' && cardDef(card).cost <= this.combat.energy; }

  playCard(handIndex, targetIndex = this.combat?.selected ?? 0) {
    const c = this.combat;
    if (!c || this.screen !== 'combat') return false;
    const card = c.hand[handIndex];
    if (!card || !this.canPlay(card)) { this.events.push({ kind: 'denied' }); return false; }
    const def = cardDef(card), fx = cardFx(card);
    c.energy -= def.cost;
    c.hand.splice(handIndex, 1);
    this.stats.cardsPlayed++;
    const targets = fx.all ? this.aliveEnemies()
      : [c.enemies[targetIndex]?.hp > 0 ? c.enemies[targetIndex] : this.aliveEnemies()[0]].filter(Boolean);
    this.events.push({ kind: 'playCard', card, type: def.type });

    if (fx.power) { c.powers[fx.power] = (c.powers[fx.power] ?? 0) + 1; c.log = `${cardName(card)} takes hold!`; }
    if (fx.strength) { c.strength += fx.strength; this.events.push({ kind: 'buff', text: `+${fx.strength} Strength` }); }
    if (fx.block) this.gainBlock(fx.block);
    if (fx.blockIntent) this.gainBlock(Math.max(...this.aliveEnemies().map((e) => this.intentDamage(e)), 0));
    if (fx.heal) this.heal(fx.heal);
    if (fx.selfDmg) this.damageHero(fx.selfDmg, true);
    if (fx.energy) c.energy += fx.energy;

    const isAttack = def.type === 'attack';
    for (const enemy of targets) {
      if (fx.vuln) enemy.vuln += fx.vuln;
      if (fx.weak) enemy.weak += fx.weak;
      if (fx.burn && (!fx.burnAll || fx.all)) enemy.burn += fx.burn;
      if (isAttack) {
        let base = (fx.dmg ?? 0) + (fx.dmgBlock ? c.block : 0) + c.strength;
        if (!c.firstAttackUsed && this.hasRelic('firstlight')) base += 8;
        if (fx.doubleVuln && enemy.vuln > 0) base *= 2;
        if (c.weak > 0) base = Math.floor(base * 0.75);
        for (let h = 0; h < (fx.hits ?? 1) && enemy.hp > 0; h++) this.damageEnemy(enemy, base);
      }
    }
    if (isAttack) c.firstAttackUsed = true;
    if (fx.draw) this.drawCards(fx.draw);
    if (fx.exhaust || fx.power) c.exhausted.push(card); else c.discard.push(card);
    c.log = `Played ${cardName(card)}.`;
    this.afterAction();
    return true;
  }

  gainBlock(n) {
    this.combat.block += n;
    this.events.push({ kind: 'block', amt: n, target: 'hero' });
  }

  heal(n) {
    const before = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + n);
    if (this.hp > before) this.events.push({ kind: 'heal', amt: this.hp - before, target: 'hero' });
  }

  damageEnemy(enemy, raw) {
    let amt = raw;
    if (enemy.vuln > 0) amt = Math.floor(amt * 1.5);
    const blocked = Math.min(enemy.block, amt);
    enemy.block -= blocked; amt -= blocked;
    enemy.hp = Math.max(0, enemy.hp - amt);
    enemy.flash = 1;
    this.stats.damageDealt += amt;
    this.events.push({ kind: 'dmg', target: enemy, amt, blocked });
    if (enemy.hp <= 0) this.events.push({ kind: 'enemyDown', target: enemy });
  }

  damageHero(raw, ignoreBlock = false) {
    const c = this.combat;
    let amt = raw;
    if (c && !ignoreBlock) {
      if (c.vuln > 0) amt = Math.floor(amt * 1.5);
      const blocked = Math.min(c.block, amt);
      c.block -= blocked; amt -= blocked;
      if (blocked) this.events.push({ kind: 'blocked', amt: blocked, target: 'hero' });
    }
    this.hp = Math.max(0, this.hp - amt);
    if (amt > 0) this.events.push({ kind: 'heroHurt', amt, target: 'hero' });
    if (this.hp <= 0 && this.screen !== 'defeat') {
      this.screen = 'defeat';
      this.events.push({ kind: 'defeat' });
    }
  }

  afterAction() {
    if (this.screen !== 'combat') return;
    if (!this.aliveEnemies().length) this.winCombat();
    else if (this.combat.enemies[this.combat.selected]?.hp <= 0) {
      this.combat.selected = this.combat.enemies.findIndex((e) => e.hp > 0);
    }
  }

  // ---------- turns ----------
  endTurn() {
    const c = this.combat;
    if (!c || this.screen !== 'combat') return false;
    this.stats.turns++;
    c.discard.push(...c.hand); c.hand = [];
    this.events.push({ kind: 'endTurn' });
    // Burn ticks before enemies act — a burning enemy may never swing.
    const burnBonus = (this.hasRelic('embervial') ? 2 : 0) + (c.powers.emberheart ? 2 : 0) + (c.powers.emberheart2 ? 4 : 0);
    for (const enemy of this.aliveEnemies()) {
      if (enemy.burn > 0) {
        const amt = enemy.burn + burnBonus;
        enemy.hp = Math.max(0, enemy.hp - amt);
        enemy.flash = 1; this.stats.damageDealt += amt;
        this.events.push({ kind: 'burn', target: enemy, amt });
        enemy.burn = Math.max(0, enemy.burn - 1);
        if (enemy.hp <= 0) this.events.push({ kind: 'enemyDown', target: enemy });
      }
    }
    if (!this.aliveEnemies().length) { this.winCombat(); return true; }
    for (const enemy of this.aliveEnemies()) this.enemyAct(enemy);
    if (this.hp <= 0) return true;
    this.startPlayerTurn();
    return true;
  }

  enemyAct(enemy) {
    const c = this.combat, m = enemy.intent;
    enemy.block = 0;
    if (m.kind === 'attack' || m.kind === 'multi') {
      let per = m.amt + enemy.strength;
      if (enemy.weak > 0) per = Math.floor(per * 0.75);
      for (let h = 0; h < (m.hits ?? 1); h++) {
        this.damageHero(per);
        const thorns = (this.hasRelic('thornmail') ? 2 : 0) + (c.powers.thornsong ? 3 : 0) + (c.powers.thornsong2 ? 5 : 0);
        if (thorns && enemy.hp > 0) this.damageEnemy(enemy, thorns);
        if (this.hp <= 0) return;
      }
      this.events.push({ kind: 'enemyAttack', target: enemy });
    } else if (m.kind === 'defend') {
      enemy.block += m.amt;
      this.events.push({ kind: 'enemyDefend', target: enemy, amt: m.amt });
    } else if (m.kind === 'buff') {
      enemy.strength += m.strength;
      this.events.push({ kind: 'enemyBuff', target: enemy, amt: m.strength });
    } else if (m.kind === 'debuff') {
      if (m.vuln) c.vuln += m.vuln;
      if (m.weak) c.weak += m.weak;
      this.events.push({ kind: 'enemyDebuff', target: enemy });
    }
    if (enemy.vuln > 0) enemy.vuln--;
    if (enemy.weak > 0) enemy.weak--;
    this.rollIntent(enemy);
  }

  startPlayerTurn() {
    const c = this.combat;
    c.turn++;
    c.block = 0;
    if (c.vuln > 0) c.vuln--;
    if (c.weak > 0) c.weak--;
    c.energy = c.maxEnergy + (c.powers.aegis ? 2 : 0) + (c.powers.aegis2 ? 2 : 0);
    if (c.powers.chorus) c.strength += c.powers.chorus;
    if (c.powers.chorus2) c.strength += 2 * c.powers.chorus2;
    if (c.powers.stonechant) c.block += 4 * c.powers.stonechant;
    if (c.powers.stonechant2) c.block += 7 * c.powers.stonechant2;
    const wild = (c.powers.wildfire ? 2 : 0) + (c.powers.wildfire2 ? 3 : 0);
    if (wild) for (const e of this.aliveEnemies()) e.burn += wild;
    this.drawCards(HERO.draw + (this.hasRelic('swiftboots') ? 1 : 0) + (c.powers.aegis2 ? 1 : 0));
    c.selected = Math.max(0, c.enemies.findIndex((e) => e.hp > 0));
    c.log = `Turn ${c.turn} — your move.`;
    this.events.push({ kind: 'playerTurn', turn: c.turn });
  }

  winCombat() {
    const kind = this.combat.kind;
    this.events.push({ kind: 'winCombat', combatKind: kind });
    if (this.hasRelic('heartseed')) this.heal(6);
    if (kind === 'boss') { this.screen = 'victory'; this.combat = null; return; }
    let gold = kind === 'elite' ? this.rng.int(35, 55) : this.rng.int(14, 26);
    if (this.hasRelic('goldtooth')) gold = Math.round(gold * 1.4);
    this.gold += gold;
    this.reward = {
      gold, cards: this.draftCards(3),
      relic: kind === 'elite' ? this.randomRelic() : null,
      title: kind === 'elite' ? '👑 Elite defeated!' : '⚔ Victory!',
    };
    this.combat = null;
    this.screen = 'reward';
  }

  // ---------- deck building ----------
  draftCards(n, forceRarity = null) {
    const pool = CARDS.filter((c) => c.rarity !== 'starter');
    const picks = [];
    let guard = 0;
    while (picks.length < n && guard++ < 200) {
      const rarity = forceRarity ?? this.rng.weighted([['common', 62], ['uncommon', 30], ['rare', 8]]);
      const card = this.rng.pick(pool.filter((c) => c.rarity === rarity));
      if (!picks.some((p) => p.id === card.id)) picks.push(makeCard(card.id));
    }
    return picks;
  }

  randomRelic() {
    const left = RELICS.filter((r) => !this.hasRelic(r.id) && r.id !== 'dawncrown');
    if (!left.length) return null;
    const relic = this.rng.pick(left);
    return relic.id;
  }

  gainRelic(id) {
    if (!id || this.hasRelic(id)) return false;
    this.relics.push(id);
    if (id === 'bigheart') { this.maxHp += 14; this.hp += 14; }
    this.events.push({ kind: 'relic', relic: relicById(id) });
    return true;
  }

  pickReward(index) {
    if (this.screen !== 'reward') return false;
    const r = this.reward;
    if (r.relic) this.gainRelic(r.relic);
    if (index !== null && r.cards[index]) {
      this.deck.push(r.cards[index]);
      this.events.push({ kind: 'draft', card: r.cards[index] });
      this.backToMap(`Drafted ${cardName(r.cards[index])}. Deck: ${this.deck.length} cards.`);
    } else this.backToMap('Skipped the draft. A lean deck is a fast deck.');
    return true;
  }

  openShop() {
    const discount = this.hasRelic('luckycoin') ? 0.75 : 1;
    const cards = this.draftCards(5).map((card) => ({
      card, price: Math.round(RARITY_PRICE[cardDef(card).rarity] * discount), sold: false,
    }));
    this.shop = { cards, relic: this.randomRelic(), relicPrice: Math.round(150 * discount), removed: false, removePrice: 75 };
    this.screen = 'shop';
  }

  shopBuyCard(i) {
    const item = this.shop?.cards[i];
    if (!item || item.sold || this.gold < item.price) { this.events.push({ kind: 'denied' }); return false; }
    this.gold -= item.price; item.sold = true;
    this.deck.push(item.card);
    this.events.push({ kind: 'buy', card: item.card });
    return true;
  }

  shopBuyRelic() {
    if (!this.shop?.relic || this.gold < this.shop.relicPrice) { this.events.push({ kind: 'denied' }); return false; }
    this.gold -= this.shop.relicPrice;
    this.gainRelic(this.shop.relic);
    this.shop.relic = null;
    return true;
  }

  shopRemove(deckIndex) {
    if (!this.shop || this.shop.removed || this.gold < this.shop.removePrice) { this.events.push({ kind: 'denied' }); return false; }
    if (!this.deck[deckIndex] || this.deck.length <= 5) return false;
    this.gold -= this.shop.removePrice;
    const [gone] = this.deck.splice(deckIndex, 1);
    this.shop.removed = true; this.shop.removeMode = false;
    this.events.push({ kind: 'removeCard', card: gone });
    return true;
  }

  restHealAmount() {
    return Math.round(this.maxHp * 0.38 * (this.hasRelic('campkit') ? 1.5 : 1));
  }

  restHeal() {
    if (this.screen !== 'rest') return false;
    this.heal(this.restHealAmount());
    this.backToMap('Rested by the fire. The dawn feels closer.');
    return true;
  }

  restUpgrade(deckIndex) {
    if (this.screen !== 'rest' || !this.deck[deckIndex] || this.deck[deckIndex].up) return false;
    this.deck[deckIndex].up = true;
    this.events.push({ kind: 'upgrade', card: this.deck[deckIndex] });
    this.backToMap(`Upgraded ${cardName(this.deck[deckIndex])} at the fire.`);
    return true;
  }

  eventChoice(i) {
    if (this.screen !== 'event' || this.event.done) return false;
    const choice = this.event.def.choices[i];
    if (!choice) return false;
    const fx = choice.fx, notes = [];
    if (fx.gold) {
      if (fx.gold < 0 && this.gold < -fx.gold) { this.events.push({ kind: 'denied' }); return false; }
      this.gold += fx.gold; notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} gold`);
    }
    if (fx.heal) { this.heal(fx.heal); notes.push(`healed ${fx.heal} HP`); }
    if (fx.selfDmg) { this.hp = Math.max(1, this.hp - fx.selfDmg); notes.push(`lost ${fx.selfDmg} HP`); }
    if (fx.relic) { const id = this.randomRelic(); if (id) { this.gainRelic(id); notes.push(`gained ${relicById(id).icon} ${relicById(id).name}`); } }
    if (fx.rareCard || fx.randomCard) {
      const [card] = this.draftCards(1, fx.rareCard ? 'rare' : null);
      this.deck.push(card); notes.push(`drafted ${cardName(card)}`);
    }
    if (fx.upgradeRandom) {
      const plain = this.deck.filter((c) => !c.up);
      for (let k = 0; k < (fx.upgradeRandom === true ? 1 : fx.upgradeRandom) && plain.length; k++) {
        const card = plain.splice(this.rng.int(0, plain.length - 1), 1)[0];
        card.up = true; notes.push(`upgraded ${cardName(card)}`);
      }
    }
    if (fx.removeRandom && this.deck.length > 5) {
      const [gone] = this.deck.splice(this.rng.int(0, this.deck.length - 1), 1);
      notes.push(`removed ${cardName(gone)}`);
    }
    this.event.done = true;
    this.event.result = notes.length ? `✦ ${notes.join(' · ')}` : 'Nothing happens.';
    this.events.push({ kind: 'eventDone' });
    return true;
  }

  score() {
    return this.floor * 100 + this.stats.fights * 40 + this.stats.elites * 150
      + this.deck.length * 5 + this.relics.length * 60 + this.gold
      + (this.screen === 'victory' ? 1000 + this.hp * 5 : 0);
  }
}
