import * as R from './engine.js';
import * as AI from './ai.js';
import * as shop from './shop.js';
import { LANGS } from './lang.js';

const SYMBOL = { S: '♠', H: '♥', C: '♣', D: '♦' };
const KEY = 'card28-v1';
const $ = (id) => document.getElementById(id);

// index.html sets the language before the first paint; ?lang=ml or ?lang=en in the address picks one
let lang = document.documentElement.lang === 'ml' ? 'ml' : 'en';
let T = LANGS[lang];
const remember = (key, value) => { try { localStorage.setItem(key, value); } catch { /* private mode */ } };
try {
  shop.sounds.on = localStorage.getItem('card28-sound') !== 'off';
  shop.sounds.voice = localStorage.getItem('card28-voice') !== 'off';
} catch { /* private mode */ }

let game = load() ?? freshMatch(6);
let picked = null; // trump card being chosen
let bidValue = 14;
let timer = null;

function freshMatch(target) {
  const dealer = Math.floor(Math.random() * 4);
  return { target, score: [0, 0], dealer, hand: R.deal(dealer), scored: false, kunukku: [false, false] };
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
  node.setAttribute('aria-label', T.card(R.rankOf(card), s));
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
  const before = { phase: s.phase, turn: s.turn, exposed: s.exposed, trick: s.trick.length, kunukku: game.kunukku };
  fn(s);
  if (s.phase === 'done' && !game.scored) {
    game.score[s.result.team] += s.result.gamePoints;
    game.scored = true;
    hangKunukku(s.result.team, !s.result.made);
  }
  picked = null;
  save();
  render();
  if (lang === 'ml') shop.react(before, game);
}

/** Just for fun: miss your bid or lose the match and your side wears kunukku until it next wins a hand. */
function hangKunukku(winners, missed) {
  const worn = [...(game.kunukku ?? [false, false])];
  worn[winners] = false;
  if (missed || matchWinner() !== null) worn[1 - winners] = true;
  game.kunukku = worn;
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
  shop.waitForYou(false);
  if ($('menu').open) return;
  const ml = lang === 'ml'; // the friends need a moment to be heard
  if (ml) shop.waitForYou(s.turn === 0 && ['bid1', 'bid2', 'play'].includes(s.phase));
  if (s.phase === 'trickEnd') later(R.collectTrick, ml ? 2000 : 1500);
  else if (s.turn !== 0 && ['bid1', 'bid2', 'trump', 'retrump', 'play'].includes(s.phase)) {
    later(botTurn, s.phase === 'play' ? (ml ? 1000 : 800) : ml ? 1500 : 650);
  }
}
/** Make a move after a pause, but let whoever is speaking finish first. */
function later(move, ms) {
  timer = setTimeout(() => {
    const left = shop.talkLeft();
    if (left > 0) later(move, left); else act(move);
  }, ms);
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

function statusText(s) {
  const st = T.st;
  const mine = s.turn === 0;
  switch (s.phase) {
    case 'bid1':
    case 'bid2':
      if (!mine) return st.botBid(s.turn);
      if (s.phase === 'bid2') return st.bid2;
      return R.mustBid(s) ? st.open : st.yourCall;
    case 'trump':
    case 'retrump':
      return mine ? st.pickTrump : st.botTrump(s.turn);
    case 'play':
      if (!mine) return s.mustTrump === s.turn ? st.botShowed(s.turn, s.trumpSuit) : st.botPlay(s.turn);
      if (R.forcedExpose(s)) return st.mustShow;
      if (s.mustTrump === 0) return st.mustTrump(s.trumpSuit);
      return s.trick.length ? st.yourTurn : st.yourLead;
    case 'trickEnd':
      return st.trick(s.trick[R.winningIndex(s)].seat, s.trick.reduce((n, t) => n + R.pointsOf(t.card), 0));
    case 'redeal': {
      const { reason, seat } = s.redealReason;
      return reason === 'trumps' ? st.trumps : st[reason](seat);
    }
    case 'done': {
      const bidTeam = R.teamOf(s.bidder);
      const parts = [st.result(bidTeam, s.result.made, s.bid, s.thani, s.points[bidTeam]), st.gain(s.result.team, s.result.gamePoints)];
      const w = matchWinner();
      if (w !== null) parts.push(st.match(w));
      return parts.join(' ');
    }
  }
}

function renderActions(s) {
  const box = $('actions');
  box.replaceChildren();
  if (s.phase === 'redeal') return box.append(button(T.btn.dealAgain, () => nextHand(false)));
  if (s.phase === 'done') {
    if (matchWinner() === null) return box.append(button(T.btn.nextHand, () => nextHand(true)));
    return box.append(button(T.btn.newMatch, newMatch));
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
      less.ariaLabel = T.ui.lower;
      more.ariaLabel = T.ui.raise;
      box.append(el('div', { className: 'stepper' }, less, el('output', { textContent: bidValue }), more),
        button(T.btn.bid(bidValue), () => act((h) => R.call(h, bidValue))));
    }
    if (!R.mustBid(s)) box.append(button(T.btn.pass, () => act((h) => R.call(h, 'pass')), 'quiet'));
    if (s.phase === 'bid2') box.append(button(T.btn.thani, () => act((h) => R.call(h, 'thani')), 'quiet'));
    if (R.canRedealNoPoints(s)) box.append(button(T.btn.noPoints, () => act((h) => R.redeal(h, 'nopoints', 0)), 'quiet'));
  } else if ((s.phase === 'trump' || s.phase === 'retrump') && picked) {
    box.append(button(T.btn.setTrump(R.rankOf(picked) + SYMBOL[R.suitOf(picked)]), () => act((h) => R.chooseTrump(h, picked))));
  } else if (s.phase === 'play' && (R.canExpose(s) || R.forcedExpose(s))) {
    box.append(button(T.btn.show, () => act(R.expose)));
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
    const label = s.dealer === p ? T.dealer(T.names[p]) : T.names[p];
    seat.replaceChildren(el('span', { className: 'name' + (active ? ' active' : ''), textContent: label }));
    if (T.dealerMark && s.dealer === p) seat.firstChild.append(el('small', { textContent: T.dealerMark }));
    if (lang === 'ml' && p === 0 && game.kunukku?.[0]) seat.firstChild.classList.add('wears');
    if (p) seat.append(el('div', { className: 'backs' }, ...s.hands[p].map(() => el('i'))));
    const bidding = ['bid1', 'bid2', 'trump', 'retrump'].includes(s.phase);
    if (bidding && s.said[p] !== null) seat.append(el('span', { className: 'said', textContent: T.called(s.said[p]) }));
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
  const c = T.contract;
  const lines = [c.bid(s.bidder, s.bid, s.thani)];
  if (s.trumpCard && !s.exposed) {
    // Only the bidder may look at the face-down card.
    box.append(s.bidder === 0 ? cardNode(s.trumpCard) : el('div', { className: 'card back' }));
    lines.push(s.bidder === 0 ? c.mine : c.hidden);
  } else if (s.exposed) {
    lines.push(c.trump(SYMBOL[s.trumpSuit], s.trumpSuit));
  }
  if (s.phase === 'play' || s.phase === 'trickEnd') lines.push(c.points(...s.points));
  box.append(el('div', {}, ...lines.map((t) => el('div', { textContent: t }))));
}

function render() {
  const s = game.hand;
  $('score0').textContent = game.score[0];
  $('score1').textContent = game.score[1];
  $('target').textContent = T.target(game.target);
  if (lang === 'ml') shop.draw(game);
  renderSeats(s);
  renderCentre(s);
  renderContract(s);
  $('status').textContent = statusText(s);
  renderActions(s);
  renderHand(s);
  schedule();
}

function newMatch() {
  // whoever lost the last match keeps the kunukku on into the new one
  const kunukku = matchWinner() === null ? [false, false] : game.kunukku;
  game = { ...freshMatch(game.target), kunukku };
  bidValue = 14;
  picked = null;
  save();
  render();
}

function setLang(next) {
  lang = next;
  T = LANGS[lang];
  document.documentElement.lang = lang;
  document.title = T.title;
  for (const node of document.querySelectorAll('[data-t]')) node.textContent = T.ui[node.dataset.t];
  $('hand').setAttribute('aria-label', T.ui.hand);
  $('langBtn').textContent = T.other;
  $('langBtn').lang = lang === 'ml' ? 'en' : 'ml';
  if (lang === 'ml') shop.mount($('table')); else shop.unmount();
  render();
}

$('langBtn').onclick = () => {
  const next = lang === 'ml' ? 'en' : 'ml';
  remember('card28-lang', next);
  if (location.search.includes('lang=')) history.replaceState(null, '', location.pathname); // the button beats the address
  setLang(next);
};
$('menuBtn').onclick = () => {
  clearTimeout(timer);
  shop.waitForYou(false);
  for (const r of document.getElementsByName('target')) r.checked = +r.value === game.target;
  $('sound').checked = shop.sounds.on;
  $('voice').checked = shop.sounds.voice;
  $('menu').showModal();
};
$('menu').addEventListener('change', (e) => {
  if (e.target.name === 'target') { game.target = +e.target.value; save(); }
  else if (e.target.id === 'sound') { shop.sounds.on = e.target.checked; remember('card28-sound', shop.sounds.on ? 'on' : 'off'); }
  else if (e.target.id === 'voice') { shop.setVoice(e.target.checked); remember('card28-voice', e.target.checked ? 'on' : 'off'); }
});
$('menu').addEventListener('close', render);
$('newMatch').onclick = () => { newMatch(); $('menu').close(); };

setLang(lang);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
