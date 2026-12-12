// Screenshot scenes (?shot=cover|map|reward|boss): real runs staged through
// the real rules — same map generator, same combat, same drafts — posed at
// the moments that show the whole game: combat with intents + map rail,
// the branching map, a card draft, and the boss.

import { makeCard } from './state.js';
import { enemyById } from './config.js';

function climbTo(run, floor) {
  // Walk the real map edges up to `floor`, marking the road travelled.
  let node = run.reachable()[0];
  node.visited = true;
  while (node.floor < floor && node.next.length) {
    node = node.next[0];
    node.visited = true;
  }
  run.node = node;
  run.floor = node.floor;
  return node;
}

function richDeck(run) {
  run.deck.push(
    makeCard('sunfall', true), makeCard('twin'), makeCard('expose'), makeCard('brace', true),
    makeCard('ember'), makeCard('dawnchorus'), makeCard('flurry'), makeCard('kindle'),
    makeCard('nova'), makeCard('bulwark'), makeCard('rally'), makeCard('pyre'),
  );
  run.relics.push('sunstone', 'embervial', 'swiftboots');
}

export function stageShot(run, name) {
  run.seed = 'dawnspire';
  run.startRun();
  if (name === 'map') {
    richDeck(run);
    run.hp = 54; run.gold = 187;
    climbTo(run, 6);
    run.screen = 'map';
    run.message = 'Floor 6 cleared — drafted Sunfall+ ✦  Deck: 22 cards.';
    return;
  }
  if (name === 'reward') {
    richDeck(run);
    run.hp = 47; run.gold = 263;
    climbTo(run, 9);
    run.reward = {
      gold: 48, title: '👑 Elite defeated!', relic: 'dawncrown',
      cards: [makeCard('nova'), makeCard('dawnchorus'), makeCard('execution')],
    };
    run.screen = 'reward';
    return;
  }
  if (name === 'boss') {
    richDeck(run);
    run.deck.push(makeCard('aegis'), makeCard('wildfire'), makeCard('phoenix', true));
    run.relics.push('dawncrown', 'heartseed');
    run.hp = 41; run.gold = 312;
    climbTo(run, 15);
    run.startCombat('boss');
    const c = run.combat, boss = c.enemies[0];
    boss.hp = 132; boss.burn = 6; boss.vuln = 2;
    boss.intent = { kind: 'multi', amt: 6, hits: 3 };
    c.hand = [makeCard('nova'), makeCard('execution', true), makeCard('bulwark'), makeCard('kindle'), makeCard('flurry'), makeCard('phoenix', true)];
    c.energy = 4; c.maxEnergy = 4; c.block = 14; c.strength = 3;
    c.powers = { wildfire: 1, chorus: 1 };
    c.turn = 7;
    c.log = 'The Hollow Sun burns! Finish it, Wren!';
    return;
  }
  // cover: mid-fight on floor 7 — hand, energy, intents, deck, map rail
  richDeck(run);
  run.hp = 58; run.gold = 214;
  climbTo(run, 7);
  run.startCombat('battle');
  const c = run.combat;
  c.enemies = [run.spawnEnemy(enemyById('knight')), run.spawnEnemy(enemyById('moth'))];
  c.enemies[0].hp = 38; c.enemies[0].maxHp = 52; c.enemies[0].burn = 4;
  c.enemies[0].intent = { kind: 'attack', amt: 13 };
  c.enemies[1].hp = 24; c.enemies[1].maxHp = 32; c.enemies[1].vuln = 2;
  c.enemies[1].intent = { kind: 'multi', amt: 4, hits: 2 };
  c.hand = [makeCard('sunfall', true), makeCard('expose'), makeCard('brace', true), makeCard('twin'), makeCard('kindle')];
  c.energy = 3; c.maxEnergy = 3; c.block = 8; c.strength = 1; c.turn = 3; c.selected = 0;
  c.log = 'Turn 3 — Knight strikes for 13! Block, or burn it down?';
}
