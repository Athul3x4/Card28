import assert from 'node:assert/strict';
import * as R from '../js/engine.js';
import * as AI from '../js/ai.js';

let seed = 1;
const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
const HANDS = +process.argv[2] || 3000;
const SMART = +process.argv[3] || 0; // hands using the full computer player
const stats = { done: 0, redeal: {}, made: 0, bids: {}, thani: 0, exposed: 0, retrump: 0 };

function run(smart, teamSmart) {
  const s = R.deal(Math.floor(rnd() * 4), rnd);
  for (let guard = 0; guard < 200; guard++) {
    if (s.phase === 'done' || s.phase === 'redeal') return s;
    if (s.phase === 'bid1' || s.phase === 'bid2') R.call(s, AI.chooseBid(s, rnd));
    else if (s.phase === 'trump') R.chooseTrump(s, AI.chooseTrumpCard(s));
    else if (s.phase === 'retrump') { stats.retrump++; R.chooseTrump(s, AI.chooseTrumpCard(s)); }
    else if (s.phase === 'trickEnd') R.collectTrick(s);
    else {
      // every card is in exactly one place
      const held = s.hands.flat().length + s.played.length + (s.trumpCard && !s.exposed ? 1 : 0);
      assert.equal(held, 32);
      if (smart && (teamSmart === null || R.teamOf(s.turn) === teamSmart)) {
        const m = AI.chooseMove(s, rnd, 40);
        m.expose ? R.expose(s) : R.play(s, m.card);
      } else if (rnd() < 0.5 || smart) {
        // simple player
        const m = AI.chooseMove(s, rnd, 1);
        m.expose ? R.expose(s) : R.play(s, m.card);
      } else {
        // random legal play, to reach odd corners of the rules
        if (R.forcedExpose(s) || (R.canExpose(s) && rnd() < 0.5)) R.expose(s);
        else { const l = R.legalCards(s); assert.ok(l.length, 'no legal card'); R.play(s, l[Math.floor(rnd() * l.length)]); }
      }
    }
  }
  throw new Error('hand never ended: ' + s.phase);
}

for (let i = 0; i < HANDS; i++) {
  const s = run(false, null);
  if (s.phase === 'redeal') { stats.redeal[s.redealReason.reason] = (stats.redeal[s.redealReason.reason] || 0) + 1; continue; }
  stats.done++;
  if (!s.thani) assert.ok(s.points[0] + s.points[1] === 28);
  stats.made += s.result.made; stats.thani += s.thani; stats.exposed += s.exposed;
  const k = s.thani ? 'T' : s.bid; stats.bids[k] = (stats.bids[k] || 0) + 1;
}
console.log(stats);

if (SMART) {
  const net = [0, 0]; let t = Date.now();
  for (let i = 0; i < SMART; i++) {
    const s = run(true, i % 2);
    if (s.phase !== 'done') continue;
    net[s.result.team === i % 2 ? 0 : 1] += s.result.gamePoints;
  }
  console.log('game points, full player vs simple player:', net, 'ms/hand', (Date.now() - t) / SMART);
}
