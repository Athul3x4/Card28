// Rules of 28. No DOM here, so the app, the computer players and the tests all share it.
// Seats go counterclockwise: 0 you (bottom), 1 right, 2 partner (top), 3 left.

export const SUITS = ['S', 'H', 'C', 'D'];
export const RANKS = ['J', '9', 'A', '10', 'K', 'Q', '8', '7']; // strongest first
export const POINTS = { J: 3, 9: 2, A: 1, 10: 1, K: 0, Q: 0, 8: 0, 7: 0 };

export const suitOf = (c) => c.slice(-1);
export const rankOf = (c) => c.slice(0, -1);
export const pointsOf = (c) => POINTS[rankOf(c)];
export const strength = (c) => 8 - RANKS.indexOf(rankOf(c));
export const teamOf = (seat) => seat % 2;
export const next = (seat) => (seat + 1) % 4;

export function newDeck() {
  return SUITS.flatMap((s) => RANKS.map((r) => r + s));
}

export function shuffle(a, rnd = Math.random) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function deal(dealer, rnd = Math.random) {
  const deck = shuffle(newDeck(), rnd);
  const first = next(dealer);
  const hands = [[], [], [], []];
  for (let i = 0; i < 16; i++) hands[(first + i) % 4].push(deck[i]);
  return {
    dealer, hands, stock: deck.slice(16),
    phase: 'bid1', turn: first, calls: 0,
    bid: 0, bidder: null, thani: false,
    trumpSuit: null, trumpCard: null, exposed: false,
    trick: [], played: [], leader: first, tricksPlayed: 0,
    points: [0, 0], tricksWon: [0, 0],
    voids: [{}, {}, {}, {}], // public knowledge: suits a seat failed to follow
    mustTrump: null, result: null, redealReason: null,
    said: [null, null, null, null],
  };
}

export function canRedealNoPoints(s) {
  return s.phase === 'bid1' && s.calls === 0 && s.hands[s.turn].every((c) => pointsOf(c) === 0);
}

/** Lowest number the seat to act may call. */
export function minBid(s) {
  let min = s.phase === 'bid2' ? 24 : 14;
  if (s.bidder !== null) {
    min = Math.max(min, s.bid + 1);
    if (teamOf(s.bidder) === teamOf(s.turn) && s.bidder !== s.turn) min = Math.max(min, 20);
  }
  return min;
}

/** The opening player has to open; everyone else may pass. */
export const mustBid = (s) => s.phase === 'bid1' && s.calls === 0;

/** call: a number, 'pass', or 'thani' (second round only). Each seat calls once per round. */
export function call(s, value) {
  const seat = s.turn;
  if (s.phase !== 'bid1' && s.phase !== 'bid2') throw new Error('not bidding');
  if (value === 'pass') {
    if (mustBid(s)) throw new Error('opening player must bid');
  } else if (value === 'thani') {
    if (s.phase !== 'bid2') throw new Error('Thani only after all eight cards');
    s.thani = true;
    s.bidder = seat;
  } else {
    if (value < minBid(s) || value > 28) throw new Error('bid out of range');
    s.bid = value;
    s.bidder = seat;
  }
  s.said[seat] = value;
  s.calls++;
  s.turn = next(seat);

  if (s.phase === 'bid1' && s.calls === 4) {
    s.phase = 'trump';
    s.turn = s.bidder;
  } else if (s.phase === 'bid2' && (s.thani || s.calls === 4)) {
    finishSecondRound(s);
  }
}

/** The bidder sets one card face down. Its suit is trump. */
export function chooseTrump(s, card) {
  if (s.phase !== 'trump' && s.phase !== 'retrump') throw new Error('not choosing trump');
  const hand = s.hands[s.bidder];
  const i = hand.indexOf(card);
  if (i < 0) throw new Error('card not held');
  hand.splice(i, 1);
  s.trumpCard = card;
  s.trumpSuit = suitOf(card);
  if (s.phase === 'trump') {
    for (let k = 0; k < 16; k++) s.hands[(next(s.dealer) + k) % 4].push(s.stock[k]);
    s.stock = [];
    const four = s.hands.findIndex((h, seat) => allCards(s, seat).filter((c) => rankOf(c) === 'J').length === 4);
    if (four >= 0) return redeal(s, 'jacks', four);
    s.phase = 'bid2';
    s.turn = next(s.dealer);
    s.calls = 0;
    s.said = [null, null, null, null];
    s.firstBidder = s.bidder;
  } else {
    startPlay(s);
  }
}

export function redeal(s, reason, seat = null) {
  s.phase = 'redeal';
  s.redealReason = { reason, seat };
}

const allCards = (s, seat) => (seat === s.bidder && s.trumpCard && !s.exposed ? [...s.hands[seat], s.trumpCard] : s.hands[seat]);

function finishSecondRound(s) {
  // Someone outbid the first bidder: the face-down card goes back and they choose afresh.
  if (s.thani || s.bidder !== s.firstBidder) {
    s.hands[s.firstBidder].push(s.trumpCard);
    s.trumpCard = null;
    s.trumpSuit = null;
    if (s.thani) return startPlay(s);
    s.phase = 'retrump';
    s.turn = s.bidder;
    return;
  }
  startPlay(s);
}

function startPlay(s) {
  if (!s.thani) {
    const team = teamOf(s.bidder);
    const trumps = [0, 1, 2, 3].filter((p) => teamOf(p) === team)
      .flatMap((p) => allCards(s, p)).filter((c) => suitOf(c) === s.trumpSuit);
    if (trumps.length === 8) return redeal(s, 'trumps');
  }
  s.phase = 'play';
  s.leader = s.thani ? s.bidder : next(s.dealer);
  s.turn = s.leader;
}

export const ledSuit = (s) => (s.trick.length ? suitOf(s.trick[0].card) : null);

/** May the seat to act turn up the trump now? */
export function canExpose(s) {
  if (s.phase !== 'play' || s.thani || s.exposed || !s.trick.length) return false;
  const led = ledSuit(s);
  const hand = s.hands[s.turn];
  if (hand.some((c) => suitOf(c) === led)) return false;
  // The bidder cannot turn it up when the concealed suit itself was led.
  if (s.turn === s.bidder && led === s.trumpSuit) return false;
  return true;
}

export function expose(s) {
  if (!canExpose(s) && !forcedExpose(s)) throw new Error('cannot show trump now');
  doExpose(s);
  s.mustTrump = s.turn;
}

function doExpose(s) {
  s.exposed = true;
  s.hands[s.bidder].push(s.trumpCard);
}

/** The bidder has nothing playable without turning the trump up. */
export function forcedExpose(s) {
  if (s.phase !== 'play' || s.thani || s.exposed || s.turn !== s.bidder) return false;
  const hand = s.hands[s.turn];
  if (!hand.length) return true;
  const led = ledSuit(s);
  return led !== null && led !== s.trumpSuit && hand.every((c) => suitOf(c) === s.trumpSuit);
}

export function legalCards(s) {
  if (s.phase !== 'play') return [];
  const seat = s.turn;
  const hand = s.hands[seat];
  const led = ledSuit(s);
  const hidden = !s.thani && !s.exposed;
  if (led === null) {
    if (hidden && seat === s.bidder) {
      const other = hand.filter((c) => suitOf(c) !== s.trumpSuit);
      return other.length ? other : [...hand];
    }
    return [...hand];
  }
  const follow = hand.filter((c) => suitOf(c) === led);
  if (follow.length) return follow;
  if (s.mustTrump === seat) {
    const trumps = hand.filter((c) => suitOf(c) === s.trumpSuit);
    if (trumps.length) return trumps;
  }
  if (hidden && seat === s.bidder) return hand.filter((c) => suitOf(c) !== s.trumpSuit);
  return [...hand];
}

/** Index in the trick of the card that is currently winning. */
export function winningIndex(s) {
  const t = s.trick;
  let best = 0;
  for (let i = 1; i < t.length; i++) {
    const a = t[i], b = t[best];
    if (a.trumping && !b.trumping) best = i;
    else if (a.trumping === b.trumping && suitOf(a.card) === suitOf(b.card) && strength(a.card) > strength(b.card)) best = i;
  }
  return best;
}

export function play(s, card) {
  if (!legalCards(s).includes(card)) throw new Error('illegal card ' + card);
  const seat = s.turn;
  const led = ledSuit(s);
  if (led && suitOf(card) !== led) s.voids[seat][led] = true;
  s.hands[seat].splice(s.hands[seat].indexOf(card), 1);
  // A trump only has power if it is played after the trump is showing.
  s.trick.push({ seat, card, trumping: s.exposed && suitOf(card) === s.trumpSuit });
  s.played.push({ seat, card });
  s.mustTrump = null;
  if (s.trick.length < 4) s.turn = next(seat);
  else s.phase = 'trickEnd';
}

export function collectTrick(s) {
  if (s.phase !== 'trickEnd') throw new Error('trick not complete');
  const winner = s.trick[winningIndex(s)].seat;
  const team = teamOf(winner);
  s.points[team] += s.trick.reduce((n, t) => n + pointsOf(t.card), 0);
  s.tricksWon[team]++;
  s.tricksPlayed++;
  s.trick = [];
  s.leader = s.turn = winner;
  s.phase = 'play';
  if (s.tricksPlayed === 8 || (s.thani && winner !== s.bidder)) finishHand(s);
}

export function stakes(bid, thani) {
  if (thani) return { win: 3, lose: 4 };
  return bid >= 20 ? { win: 2, lose: 3 } : { win: 1, lose: 2 };
}

function finishHand(s) {
  const team = teamOf(s.bidder);
  const made = s.thani ? s.tricksPlayed === 8 && s.leader === s.bidder : s.points[team] >= s.bid;
  const st = stakes(s.bid, s.thani);
  s.result = { made, team: made ? team : 1 - team, gamePoints: made ? st.win : st.lose };
  s.phase = 'done';
}
