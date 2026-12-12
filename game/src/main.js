// Boot + game loop + action dispatch. Wires state (rules), render (art),
// input (mouse/keys) and audio (synth) together; turns state events into
// floating damage numbers, screen shake and sounds.

import { VIEW } from './config.js';
import { Run, cardName } from './state.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { Synth } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);

const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ } },
};

let runCount = store.get('dawnspire-runs', 0);
const run = new Run(params.get('seed') ?? 'dawnspire', store.get('dawnspire-ascension', 0));
const synth = new Synth();
const ui = { hover: { x: -99, y: -99 }, buttons: [], floaters: [], shake: 0, heroHurt: 0, overlay: null, muted: synth.muted };

if (params.get('shot')) stageShot(run, params.get('shot'));
window.__dawnspire = { run, ui };

function resize() {
  const scale = Math.min(innerWidth / VIEW.w, innerHeight / VIEW.h);
  canvas.width = VIEW.w; canvas.height = VIEW.h;
  canvas.style.width = `${Math.floor(VIEW.w * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.h * scale)}px`;
}
addEventListener('resize', resize);
resize();

function enemyX(enemy) {
  const c = run.combat;
  if (!c) return 760;
  const i = Math.max(0, c.enemies.indexOf(enemy));
  return (c.enemies.length === 1 ? [760] : c.enemies.length === 2 ? [640, 905] : [545, 760, 975])[i] ?? 760;
}
function floater(text, x, y, color, size = 34) {
  ui.floaters.push({ text, x: x + (Math.random() - 0.5) * 36, y, color, size, age: 0 });
}

function drainEvents() {
  for (const e of run.events.splice(0)) {
    switch (e.kind) {
      case 'playCard': synth.play('card'); break;
      case 'dmg':
        floater(e.amt > 0 ? `-${e.amt}` : 'BLOCKED', enemyX(e.target), 300, e.amt >= 16 ? '#dc2626' : '#ea580c', e.amt >= 16 ? 46 : 36);
        synth.play(e.amt >= 16 ? 'bigHit' : 'hit');
        if (e.amt >= 14) ui.shake = Math.min(14, e.amt * 0.55);
        break;
      case 'burn': floater(`🔥 -${e.amt}`, enemyX(e.target), 262, '#ea580c', 34); synth.play('burn'); break;
      case 'enemyDown': floater('💨 DOWN!', enemyX(e.target), 330, '#16a34a', 38); break;
      case 'heroHurt':
        floater(`-${e.amt}`, 215, 286, '#dc2626', 40);
        ui.heroHurt = 1; ui.shake = Math.max(ui.shake, 8); synth.play('hurt');
        break;
      case 'blocked': floater(`🛡 -${e.amt}`, 215, 330, '#0284c7', 30); synth.play('block'); break;
      case 'block': floater(`🛡 +${e.amt}`, 215, 330, '#0284c7', 30); synth.play('block'); break;
      case 'heal': floater(`💚 +${e.amt}`, 215, 300, '#16a34a', 34); synth.play('heal'); break;
      case 'buff': floater(e.text, 215, 262, '#dc2626', 30); break;
      case 'denied': synth.play('denied'); break;
      case 'endTurn': synth.play('turn'); break;
      case 'step': synth.play('step'); break;
      case 'draft': case 'buy': synth.play('coin'); break;
      case 'relic': synth.play('relic'); break;
      case 'winCombat': synth.play('coin'); break;
      case 'victory': synth.play('victory'); break;
      case 'defeat': synth.play('defeat'); break;
    }
    if (run.screen === 'victory' && e.kind === 'winCombat') synth.play('victory');
  }
  status.textContent = run.screen === 'combat' && run.combat
    ? `${run.combat.log} HP ${run.hp}/${run.maxHp}, energy ${run.combat.energy}.`
    : `DAWNSPIRE — ${run.screen}, floor ${run.floor}, HP ${run.hp}/${run.maxHp}.`;
}

function dispatch(action, data) {
  synth.ensure();
  if (synth.ctx?.state === 'suspended') synth.ctx.resume();
  if (ui.overlay && action !== 'closeOverlay' && action !== 'deck' && action !== 'help') return;
  switch (action) {
    case 'start': run.startRun(); break;
    case 'restart': {
      if (run.screen === 'victory') {
        run.ascension++;
        store.set('dawnspire-ascension', run.ascension);
      }
      runCount++; store.set('dawnspire-runs', runCount);
      run.seed = `dawnspire-${runCount + 1}`;
      run.startRun();
      break;
    }
    case 'node': run.chooseNode(data); break;
    case 'target': if (run.combat) run.combat.selected = data; break;
    case 'cycleTarget': {
      const c = run.combat;
      if (c) {
        let next = c.selected;
        do { next = (next + 1) % c.enemies.length; } while (c.enemies[next].hp <= 0 && next !== c.selected);
        c.selected = next;
      }
      break;
    }
    case 'card': run.playCard(data); break;
    case 'cardKey': if (run.screen === 'combat') run.playCard(data); break;
    case 'endTurn': run.endTurn(); break;
    case 'endTurnKey':
      if (run.screen === 'combat') run.endTurn();
      else if (run.screen === 'menu') run.startRun();
      break;
    case 'rewardCard': run.pickReward(data); break;
    case 'rewardSkip': run.pickReward(null); break;
    case 'shopCard': run.shopBuyCard(data); break;
    case 'shopRelic': run.shopBuyRelic(); break;
    case 'shopRemoveMode': run.shop.removeMode = true; break;
    case 'shopRemove': run.shopRemove(data); break;
    case 'shopBack': run.shop.removeMode = false; break;
    case 'leaveShop': run.backToMap('Left the shop, pockets lighter, deck stronger.'); break;
    case 'restHeal': run.restHeal(); break;
    case 'restSmith': run.restMode = 'upgrade'; break;
    case 'restUpgrade': run.restUpgrade(data); break;
    case 'restBack': run.restMode = 'choose'; break;
    case 'eventChoice': run.eventChoice(data); break;
    case 'eventDone': run.backToMap('The verse lingers as you climb.'); break;
    case 'deck': ui.overlay = ui.overlay === 'deck' ? null : 'deck'; break;
    case 'help': ui.overlay = ui.overlay === 'help' ? null : 'help'; break;
    case 'closeOverlay': ui.overlay = null; break;
    case 'mute': ui.muted = synth.toggleMute(); break;
  }
  drainEvents();
}

attachInput(canvas, ui, dispatch);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  ui.shake = Math.max(0, ui.shake - dt * 46);
  ui.heroHurt = Math.max(0, ui.heroHurt - dt * 2.2);
  for (const f of ui.floaters) f.age += dt;
  ui.floaters = ui.floaters.filter((f) => f.age < 1.15);
  if (run.combat) for (const e of run.combat.enemies) e.flash = Math.max(0, e.flash - dt * 3.2);
  drawGame(ctx, run, ui, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
