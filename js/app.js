import * as R from './engine.js';
import * as AI from './ai.js';

const NAMES = ['You', 'Right', 'Partner', 'Left'];
const SYMBOL = { S: '♠', H: '♥', C: '♣', D: '♦' };
const SUIT_NAME = { S: 'spades', H: 'hearts', C: 'clubs', D: 'diamonds' };
const KEY = 'card28-v1';
const $ = (id) => document.getElementById(id);

let game = load() ?? freshMatch(6);
let picked = null; // trump card being chosen
let bidValue = 14;
let timer = null;

function freshMatch(target) {
  const dealer = Math.floor(Math.random() * 4);
  return { target, score: [0, 0], dealer, hand: R.deal(dealer), scored: false };
}
function load() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(game)); } catch { /* private mode: play without saving */ }
}

const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
};
const button = (text, onclick, className = '') => el('button', { type: 'button', textContent: text, onclick, className });

function cardNode(card, tag = 'div') {
  const s = R.suitOf(card);
  const node = el(tag, { className: 'card' + (s === 'H' || s === 'D' ? ' red' : '') },
    el('span', { className: 'corner' }, R.rankOf(card), el('span', { textContent: SYMBOL[s] })),
    el('span', { className: 'pip', textContent: SYMBOL[s] }));
  node.setAttribute('aria-label', `${R.rankOf(card)} of ${SUIT_NAME[s]}`);
  return node;
}

function sortHand(cards) {
  const order = ['S', 'H', 'C', 'D'];
  return [...cards].sort((a, b) => order.indexOf(R.suitOf(a)) - order.indexOf(R.suitOf(b)) || R.strength(b) - R.strength(a));
}

const matchWinner = () => (Math.max(...game.score) >= game.target ? game.score.indexOf(Math.max(...game.score)) : null);

/** Apply a move, save, redraw. */
function act(fn) {
  const s = game.hand;
  fn(s);
  if (s.phase === 'done' && !game.scored) {
    game.score[s.result.team] += s.result.gamePoints;
    game.scored = true;
  }
  picked = null;
  save();
  render();
}

function nextHand(rotate) {
  if (rotate) game.dealer = R.next(game.dealer);
  game.hand = R.deal(game.dealer);
  game.scored = false;
  bidValue = 14;
  save();
  render();
}

/** Computer turns and finished tricks move on by themselves. */
function schedule() {
  clearTimeout(timer);
  const s = game.hand;
  if ($('menu').open) return;
  if (s.phase === 'trickEnd') timer = setTimeout(() => act(R.collectTrick), 1500);
  else if (s.turn !== 0 && ['bid1', 'bid2', 'trump', 'retrump', 'play'].includes(s.phase)) {
    timer = setTimeout(() => act(botTurn), s.phase === 'play' ? 800 : 650);
  }
}

function botTurn(s) {
  if (s.phase === 'bid1' || s.phase === 'bid2') {
    if (R.canRedealNoPoints(s)) return R.redeal(s, 'nopoints', s.turn);
    R.call(s, AI.chooseBid(s));
  } else if (s.phase === 'trump' || s.phase === 'retrump') {
    R.chooseTrump(s, AI.chooseTrumpCard(s));
  } else if (s.phase === 'play') {
    const move = AI.chooseMove(s);
    if (move.expose) R.expose(s);
    else R.play(s, move.card);
  }
}

const called = (v) => (v === 'pass' ? 'Pass' : v === 'thani' ? 'Thani' : `Bid ${v}`);

function statusText(s) {
  const who = NAMES[s.turn];
  const mine = s.turn === 0;
  switch (s.phase) {
    case 'bid1':
    case 'bid2':
      if (!mine) return `${who} is deciding on a bid.`;
      if (s.phase === 'bid2') return 'All cards are out. Raise to 24 or more, call Thani, or pass.';
      return R.mustBid(s) ? 'You open the bidding. The lowest bid is 14.' : 'Your call.';
    case 'trump':
    case 'retrump':
      return mine ? 'You won the bid. Pick one card to place face down as trump.' : `${who} is choosing the trump.`;
    case 'play':
      if (!mine) return s.mustTrump === s.turn ? `${who} showed the trump: ${SUIT_NAME[s.trumpSuit]}.` : `${who} to play.`;
      if (R.forcedExpose(s)) return 'Show the trump to carry on.';
      if (s.mustTrump === 0) return `Trump is ${SUIT_NAME[s.trumpSuit]}. Play a trump if you have one.`;
      return s.trick.length ? 'Your turn.' : 'Your lead.';
    case 'trickEnd': {
      const w = s.trick[R.winningIndex(s)].seat;
      const pts = s.trick.reduce((n, t) => n + R.pointsOf(t.card), 0);
      return `${w === 0 ? 'You win' : NAMES[w] + ' wins'} the trick, ${pts} ${pts === 1 ? 'point' : 'points'}.`;
    }
    case 'redeal': {
      const { reason, seat } = s.redealReason;
      if (reason === 'jacks') return `${NAMES[seat]} ${seat ? 'holds' : 'hold'} all four Jacks. Same dealer deals again.`;
      if (reason === 'nopoints') return `${NAMES[seat]} had no point cards. Same dealer deals again.`;
      return 'The bidding team held all eight trumps. Same dealer deals again.';
    }
    case 'done': {
      const bidTeam = R.teamOf(s.bidder);
      const what = s.thani ? 'Thani' : `the bid of ${s.bid}`;
      const got = s.thani ? '' : ` with ${s.points[bidTeam]} points`;
      const head = `${bidTeam ? 'Opponents' : 'Your team'} ${s.result.made ? 'made' : 'missed'} ${what}${got}.`;
      const gain = `${s.result.team ? 'Opponents' : 'Your team'} +${s.result.gamePoints}.`;
      const w = matchWinner();
      return `${head} ${gain}${w === null ? '' : w ? ' Opponents win the match.' : ' Your team wins the match.'}`;
    }
  }
}

function renderActions(s) {
  const box = $('actions');
  box.replaceChildren();
  if (s.phase === 'redeal') return box.append(button('Deal again', () => nextHand(false)));
  if (s.phase === 'done') {
    if (matchWinner() === null) return box.append(button('Deal next hand', () => nextHand(true)));
    return box.append(button('Start a new match', () => { game = freshMatch(game.target); save(); render(); }));
  }
  if (s.turn !== 0) return;
  if (s.phase === 'bid1' || s.phase === 'bid2') {
    const min = R.minBid(s);
    if (min <= 28) {
      bidValue = Math.min(28, Math.max(min, bidValue));
      const step = (d) => () => { bidValue += d; renderActions(s); };
      const less = button('−', step(-1), 'quiet');
      const more = button('+', step(1), 'quiet');
      less.disabled = bidValue <= min;
      more.disabled = bidValue >= 28;
      less.ariaLabel = 'Lower bid';
      more.ariaLabel = 'Raise bid';
      box.append(el('div', { className: 'stepper' }, less, el('output', { textContent: bidValue }), more),
        button(`Bid ${bidValue}`, () => act((h) => R.call(h, bidValue))));
    }
    if (!R.mustBid(s)) box.append(button('Pass', () => act((h) => R.call(h, 'pass')), 'quiet'));
    if (s.phase === 'bid2') box.append(button('Call Thani', () => act((h) => R.call(h, 'thani')), 'quiet'));
    if (R.canRedealNoPoints(s)) box.append(button('No points, redeal', () => act((h) => R.redeal(h, 'nopoints', 0)), 'quiet'));
  } else if ((s.phase === 'trump' || s.phase === 'retrump') && picked) {
    box.append(button(`Set ${R.rankOf(picked)}${SYMBOL[R.suitOf(picked)]} as trump`, () => act((h) => R.chooseTrump(h, picked))));
  } else if (s.phase === 'play' && (R.canExpose(s) || R.forcedExpose(s))) {
    box.append(button('Show the trump', () => act(R.expose)));
  }
}

function renderHand(s) {
  const choosing = s.turn === 0 && (s.phase === 'trump' || s.phase === 'retrump');
  const playing = s.turn === 0 && s.phase === 'play';
  const legal = playing && !R.forcedExpose(s) ? R.legalCards(s) : [];
  $('hand').replaceChildren(...sortHand(s.hands[0]).map((card) => {
    const node = cardNode(card, 'button');
    node.type = 'button';
    node.disabled = !(choosing || legal.includes(card));
    if (!playing) node.classList.add('idle');
    if (card === picked) node.classList.add('picked');
    node.onclick = () => {
      if (choosing) { picked = card; renderHand(s); renderActions(s); }
      else act((h) => R.play(h, card));
    };
    return node;
  }));
}

function renderSeats(s) {
  for (let p = 0; p < 4; p++) {
    const seat = $('seat' + p);
    const active = s.turn === p && !['done', 'redeal', 'trickEnd'].includes(s.phase);
    const label = NAMES[p] + (s.dealer === p ? ' (dealer)' : '');
    seat.replaceChildren(el('span', { className: 'name' + (active ? ' active' : ''), textContent: label }));
    if (p) seat.append(el('div', { className: 'backs' }, ...s.hands[p].map(() => el('i'))));
    const bidding = ['bid1', 'bid2', 'trump', 'retrump'].includes(s.phase);
    if (bidding && s.said[p] !== null) seat.append(el('span', { className: 'said', textContent: called(s.said[p]) }));
  }
}

function renderCentre(s) {
  const win = s.phase === 'trickEnd' ? R.winningIndex(s) : -1;
  $('centre').replaceChildren(...s.trick.map((t, i) => {
    const node = cardNode(t.card);
    node.classList.add('p' + t.seat);
    if (i === win) node.classList.add('won');
    else if (i === s.trick.length - 1 && win < 0) node.classList.add('new');
    return node;
  }));
}

function renderContract(s) {
  const box = $('contract');
  box.replaceChildren();
  if (s.bidder === null) return;
  const who = s.bidder === 0 ? 'Your' : `${NAMES[s.bidder]}'s`;
  const lines = [`${who} ${s.thani ? 'Thani, no trump' : 'bid ' + s.bid}`];
  if (s.trumpCard && !s.exposed) {
    // Only the bidder may look at the face-down card.
    const card = s.bidder === 0 ? cardNode(s.trumpCard) : el('div', { className: 'card back' });
    box.append(card);
    lines.push(s.bidder === 0 ? 'Your hidden trump' : 'Trump is hidden');
  } else if (s.exposed) {
    lines.push(`Trump: ${SYMBOL[s.trumpSuit]} ${SUIT_NAME[s.trumpSuit]}`);
  }
  if (s.phase === 'play' || s.phase === 'trickEnd') lines.push(`Points: you ${s.points[0]}, them ${s.points[1]}`);
  box.append(el('div', {}, ...lines.map((t) => el('div', { textContent: t }))));
}

function render() {
  const s = game.hand;
  $('score0').textContent = game.score[0];
  $('score1').textContent = game.score[1];
  $('target').textContent = `First to ${game.target}`;
  renderSeats(s);
  renderCentre(s);
  renderContract(s);
  $('status').textContent = statusText(s);
  renderActions(s);
  renderHand(s);
  schedule();
}

$('menuBtn').onclick = () => {
  clearTimeout(timer);
  for (const r of document.getElementsByName('target')) r.checked = +r.value === game.target;
  $('menu').showModal();
};
$('menu').addEventListener('change', (e) => { game.target = +e.target.value; save(); });
$('menu').addEventListener('close', render);
$('newMatch').onclick = () => { game = freshMatch(game.target); save(); $('menu').close(); };

render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
