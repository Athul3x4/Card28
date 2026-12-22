// Computer players. They only ever use what their seat could know: own cards, cards already
// played, who failed to follow which suit, and the trump card once it is shown.
import * as R from './engine.js';

const count = (cards, suit) => cards.filter((c) => R.suitOf(c) === suit).length;
const sumPoints = (cards) => cards.reduce((n, c) => n + R.pointsOf(c), 0);
const cheapFirst = (a, b) => R.pointsOf(a) - R.pointsOf(b) || R.strength(a) - R.strength(b);

function bestSuit(cards) {
  const score = (s) => count(cards, s) * 10 + sumPoints(cards.filter((c) => R.suitOf(c) === s));
  return R.SUITS.reduce((a, b) => (score(b) > score(a) ? b : a));
}

/** The weakest card of the longest suit goes face down, keeping the strong ones in hand. */
export function chooseTrumpCard(s) {
  const hand = s.hands[s.bidder];
  const suit = bestSuit(hand);
  return hand.filter((c) => R.suitOf(c) === suit).sort(cheapFirst)[0];
}

export function chooseBid(s, rnd = Math.random) {
  const hand = s.hands[s.turn];
  const suit = bestSuit(hand);
  const min = R.minBid(s);
  if (s.phase === 'bid1') {
    const limit = Math.floor(9 + sumPoints(hand) * 0.8 + count(hand, suit) * 2);
    if (min <= Math.min(limit, 23)) return min;
    return R.mustBid(s) ? min : 'pass';
  }
  if (hand.filter((c) => R.rankOf(c) === 'J').length >= 2 && count(hand, suit) >= 4 && thaniOdds(s, rnd) > 0.8) return 'thani';
  const mine = R.teamOf(s.bidder) === R.teamOf(s.turn);
  const sure = sumPoints(hand) >= (mine ? 13 : 15) && count(hand, suit) >= 4;
  return sure && min <= 24 ? min : 'pass';
}

function thaniOdds(s, rnd) {
  const me = s.turn;
  let won = 0;
  const N = 60;
  for (let i = 0; i < N; i++) {
    const w = structuredClone(s);
    if (me === w.firstBidder) w.hands[me].push(w.trumpCard); // it comes back for Thani
    const seen = new Set(w.hands[me]);
    const rest = R.shuffle(R.newDeck().filter((c) => !seen.has(c)), rnd);
    for (let p = 0; p < 4; p++) if (p !== me) w.hands[p] = rest.splice(0, 8);
    Object.assign(w, { thani: true, bidder: me, trumpCard: null, trumpSuit: null, phase: 'play', turn: me, leader: me });
    finish(w);
    if (w.result.made) won++;
  }
  return won / N;
}

/** Quick rule-of-thumb card choice, used to play out imagined deals. */
function quickCard(s) {
  const seat = s.turn;
  const legal = R.legalCards(s);
  if (legal.length === 1) return legal[0];
  const low = [...legal].sort(cheapFirst);
  if (!s.trick.length) {
    if (s.thani && seat === s.bidder) return [...legal].sort((a, b) => R.strength(b) - R.strength(a))[0];
    return legal.find((c) => R.rankOf(c) === 'J' && !(s.exposed && R.suitOf(c) === s.trumpSuit)) ?? low[0];
  }
  const w = R.winningIndex(s);
  const top = s.trick[w];
  const beats = (c) => {
    const trumping = s.exposed && R.suitOf(c) === s.trumpSuit;
    if (trumping !== top.trumping) return trumping;
    return R.suitOf(c) === R.suitOf(top.card) && R.strength(c) > R.strength(top.card);
  };
  const thaniPartner = s.thani && R.teamOf(seat) === R.teamOf(s.bidder) && seat !== s.bidder;
  if (R.teamOf(top.seat) === R.teamOf(seat) && !thaniPartner) {
    const safe = s.trick.length === 3 || R.rankOf(top.card) === 'J' || top.trumping;
    return safe ? [...legal].sort((a, b) => R.pointsOf(b) - R.pointsOf(a) || R.strength(a) - R.strength(b))[0] : low[0];
  }
  const winners = low.filter(beats);
  if (!winners.length || thaniPartner) return low[0];
  return s.trick.length === 3 ? winners[0] : winners.sort((a, b) => R.strength(b) - R.strength(a))[0];
}

function quickStep(s) {
  if (R.forcedExpose(s)) return R.expose(s);
  if (R.canExpose(s) && s.trick.length) {
    const top = s.trick[R.winningIndex(s)];
    const worth = sumPoints(s.trick.map((t) => t.card));
    if (worth >= 2 && R.teamOf(top.seat) !== R.teamOf(s.turn)) return R.expose(s);
  }
  R.play(s, quickCard(s));
}

function finish(s) {
  while (s.phase !== 'done') {
    if (s.phase === 'trickEnd') R.collectTrick(s);
    else quickStep(s);
  }
}

/** Deal the unseen cards to the other players in a way that fits what `me` has observed. */
export function imagine(s, me, rnd = Math.random) {
  const hidden = !s.thani && !s.exposed;
  const knowsTrump = me === s.bidder;
  const played = new Set(s.played.map((p) => p.card));
  const known = new Set([...played, ...s.hands[me]]);
  const shown = !s.thani && s.exposed && !played.has(s.trumpCard) ? s.trumpCard : null;
  if (shown) known.add(shown);
  if (hidden && knowsTrump) known.add(s.trumpCard);
  const unseen = R.newDeck().filter((c) => !known.has(c));
  const slots = [0, 1, 2, 3].filter((p) => p !== me)
    .map((p) => ({ seat: p, need: s.hands[p].length - (shown && p === s.bidder && p !== me ? 1 : 0) }));
  if (hidden && !knowsTrump) slots.push({ seat: 'face-down', need: 1 });

  const fits = (slot, c) => slot.seat === 'face-down' || !s.voids[slot.seat][R.suitOf(c)];
  let dealt;
  for (let attempt = 0; attempt < 40 && !dealt; attempt++) {
    const cards = R.shuffle([...unseen], rnd)
      .sort((a, b) => slots.filter((x) => fits(x, a)).length - slots.filter((x) => fits(x, b)).length);
    const got = slots.map((x) => ({ ...x, cards: [] }));
    const ok = cards.every((c) => {
      const open = got.filter((x) => x.cards.length < x.need && (attempt === 39 || fits(x, c)));
      if (!open.length) return false;
      let r = rnd() * open.reduce((n, x) => n + x.need - x.cards.length, 0);
      (open.find((x) => (r -= x.need - x.cards.length) < 0) ?? open[0]).cards.push(c);
      return true;
    });
    if (ok) dealt = got;
  }
  const w = structuredClone(s);
  for (const x of dealt) {
    if (x.seat === 'face-down') {
      w.trumpCard = x.cards[0];
      w.trumpSuit = R.suitOf(w.trumpCard);
    } else {
      w.hands[x.seat] = shown && x.seat === w.bidder ? [...x.cards, shown] : x.cards;
    }
  }
  return w;
}

/** Returns {expose: true} or {card}. Tries each option across many imagined deals. */
export function chooseMove(s, rnd = Math.random, samples = 60) {
  if (R.forcedExpose(s)) return { expose: true };
  const me = s.turn;
  const options = R.legalCards(s).map((card) => ({ card }));
  if (R.canExpose(s)) options.push({ expose: true });
  if (options.length === 1) return options[0];
  const totals = options.map(() => 0);
  for (let i = 0; i < samples; i++) {
    const world = imagine(s, me, rnd);
    options.forEach((o, k) => {
      const w = structuredClone(world);
      if (o.expose) R.expose(w);
      else if (R.legalCards(w).includes(o.card)) R.play(w, o.card);
      else return;
      finish(w);
      const mine = R.teamOf(me);
      totals[k] += (w.result.team === mine ? 1 : -1) * w.result.gamePoints * 8 + w.points[mine] - w.points[1 - mine];
    });
  }
  // Equal options: keep the cheaper card.
  let best = 0;
  for (let k = 1; k < options.length; k++) {
    const d = totals[k] - totals[best];
    if (d > 0 || (d === 0 && options[k].card && options[best].card && cheapFirst(options[k].card, options[best].card) < 0)) best = k;
  }
  return options[best];
}
