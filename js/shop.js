// The toddy shop: drawn scene, the three friends, their talk and the table sounds. Malayalam version only.
import * as R from './engine.js';
import { LANGS, line } from './lang.js';

const INK = '#24140d';
const ml = LANGS.ml;

/* ---------- the friends ---------- */

const kunukku = (x) => `<g class="kunukku"><path d="M${x} 71v9" stroke="#e9dfc4" stroke-width="1.6"/>
  <ellipse cx="${x}" cy="87" rx="6" ry="7.5" fill="#8fb23e" stroke="${INK}" stroke-width="1.6"/>
  <path d="M${x - 5.6} 83q5.6-7 11.2 0q-5.6 3.4-11.2 0z" fill="#c9b36a" stroke="${INK}" stroke-width="1.2"/></g>`;

const eyes = (y = 58) => `<g class="eyes"><ellipse cx="49" cy="${y}" rx="5" ry="4.4" fill="#fffdf4"/><ellipse cx="71" cy="${y}" rx="5" ry="4.4" fill="#fffdf4"/>
  <g class="pupils"><circle cx="49.6" cy="${y}" r="2.6" fill="${INK}"/><circle cx="70.4" cy="${y}" r="2.6" fill="${INK}"/></g></g>
  <path class="shut" d="M44 ${y + 1}q5-5 10 0M66 ${y + 1}q5-5 10 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;

const mouths = (y, lip) => `<path class="m calm" d="M52 ${y}q8 3 16 0" fill="none" stroke="${lip}" stroke-width="2.6" stroke-linecap="round"/>
  <path class="m happy" d="M48 ${y - 2}q12 3 24 0q-3 12-12 12t-12-12z" fill="#5d1712" stroke="${INK}" stroke-width="1.6"/>
  <path class="m happy" d="M50.500 ${y - 1}q9.500 2.600 19 0l-1 3.200q-8.500 2-17 0z" fill="#fffdf4"/>
  <path class="m sad" d="M51 ${y + 5}q9-7 18 0" fill="none" stroke="${lip}" stroke-width="2.6" stroke-linecap="round"/>
  <ellipse class="m talk" cx="60" cy="${y + 2}" rx="7" ry="5" fill="#5d1712" stroke="${INK}" stroke-width="1.6"/>`;

const brows = (color, y, w) => `<g class="brows" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round">
  <path class="bl" d="M42 ${y}q7-4 13-1"/><path class="br" d="M65 ${y - 1}q6-3 13 1"/></g>`;

const head = (skin, dark) => `<path d="M49 80h22v22q-11 9-22 0z" fill="${dark}"/>
  <ellipse cx="34" cy="62" rx="6" ry="9" fill="${skin}" stroke="${INK}" stroke-width="2"/><ellipse cx="86" cy="62" rx="6" ry="9" fill="${skin}" stroke="${INK}" stroke-width="2"/>
  <path d="M36 50C36 26 84 26 84 50C85 74 76 92 60 92S35 74 36 50z" fill="${skin}" stroke="${INK}" stroke-width="2"/>`;
const nose = (dark) => `<path d="M60 58q-7 11-3 13q4 2 7-1" fill="none" stroke="${dark}" stroke-width="2.6" stroke-linecap="round"/>`;
const BODY = 'M4 150C5 116 30 108 48 100Q60 110 72 100C90 108 115 116 116 150z';

const FRIENDS = {
  // Kuttappan: curly hair, a moustache he is proud of, gold chain
  1: `<path d="${BODY}" fill="#a32a22" stroke="${INK}" stroke-width="2"/>
    ${head('#80492a', '#673820')}
    <path d="M47 101l13 25 13-25q-13 10-26 0z" fill="#80492a"/><path d="M47 100q13 34 26 0" fill="none" stroke="#e9b730" stroke-width="2.4"/>
    <path d="M47 100l-7 12 17 14zM73 100l7 12-17 14z" fill="#8a1f19" stroke="${INK}" stroke-width="1.6"/>
    <path d="M33 53c-7-7-2-15 1-17c-1-9 9-13 13-12c5-8 15-7 19-3c8-4 16 2 16 8c8 3 10 14 5 24c-3-4-3-10-8-13c-8 3-13-2-17-1c-6 3-12-1-16 1c-7 1-9 7-13 13z" fill="#1d1512" stroke="${INK}" stroke-width="1.6"/>
    ${brows('#1d1512', 49, 4)}${eyes()}${nose('#5b2f19')}${mouths(82, '#4a1a12')}
    <path d="M60 73c-6-4-13 1-17 3c-5 2-8-1-9-4c-2 9 7 12 13 10c6-1 9-3 13-3s7 2 13 3c6 2 15-1 13-10c-1 3-4 6-9 4c-4-2-11-7-17-3z" fill="#1d1512"/>`,
  // Vasuettan: bald, grey moustache, glasses, sandal paste, towel on the shoulder
  2: `<path d="${BODY}" fill="#f3efe2" stroke="${INK}" stroke-width="2"/>
    ${head('#a56b3f', '#875430')}
    <path d="M44 103q16 24 32 0q-8 6-16 6t-16-6z" fill="#a56b3f" stroke="${INK}" stroke-width="1.6"/>
    <path d="M78 103l22 9 6 38H84z" fill="#f7f3e6" stroke="${INK}" stroke-width="1.8"/><path d="M82 111l19 4M83 120l20 4M84 129l21 4" stroke="#c03326" stroke-width="2.4"/>
    <path d="M37 60c-6-6-5-16 0-22c1 6 2 12 0 22zM83 60c6-6 5-16 0-22c-1 6-2 12 0 22z" fill="#cfccc4" stroke="${INK}" stroke-width="1.4"/>
    <path d="M52 40h16" stroke="#f0d9a0" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="40" r="2" fill="#c03326"/>
    ${brows('#dcd9d0', 48, 3.4)}${eyes()}${nose('#7a4826')}${mouths(82, '#6a2c1c')}
    <g fill="none" stroke="#3a2b22" stroke-width="2"><circle cx="49" cy="58" r="9"/><circle cx="71" cy="58" r="9"/><path d="M58 57q2-2 4 0M40 57l-5-1M80 57l5-1"/></g>
    <path d="M60 73c-9-4-17 2-18 9c6 1 13-1 18-3c5 2 12 4 18 3c-1-7-9-13-18-9z" fill="#dcd9d0" stroke="${INK}" stroke-width="1.4"/>`,
  // Johnnykutty: thorthu tied round the head, stubble, checked shirt
  3: `<path d="${BODY}" fill="#2f6f8f" stroke="${INK}" stroke-width="2"/>
    <g stroke="#a9d0d6" stroke-width="2" opacity=".75"><path d="M20 118v32M34 110v40M86 110v40M100 118v32M8 128h104M5 142h110"/></g>
    ${head('#bb7f4b', '#9a6438')}
    <path d="M47 101l13 17 13-17q-13 10-26 0z" fill="#bb7f4b"/><path d="M47 100l-8 11 19 9zM73 100l8 11-19 9z" fill="#27607d" stroke="${INK}" stroke-width="1.6"/>
    <path d="M37 64c1 18 11 27 23 27s22-9 23-27c-4 9-10 9-14 8q-9-3-18 0c-4 1-10 1-14-8z" fill="#5b3b28" opacity=".55"/>
    <path d="M33 47c-3-26 14-31 27-31s30 5 27 31c-17-8-37-8-54 0z" fill="#f7f1de" stroke="${INK}" stroke-width="2"/>
    <path d="M34 41c17-8 35-8 52 0M36 34c15-7 33-7 48 0" fill="none" stroke="#2f8a4d" stroke-width="2.4"/>
    <path d="M85 40c10-6 14 0 12 5s-8 3-10 2c4 5 3 13-3 12" fill="#f7f1de" stroke="${INK}" stroke-width="2"/>
    ${brows('#2a1a12', 51, 3.2)}${eyes(59)}${nose('#8c5830')}${mouths(80, '#6a2c1c')}
    <path d="M60 74c-4-3-10 0-12 3c5 0 8-1 12-1s7 1 12 1c-2-3-8-6-12-3z" fill="#2a1a12"/>`,
};

const friend = (p) => `<div class="friend f${p}" data-mood="calm"><svg viewBox="-2 8 124 142">${FRIENDS[p]}${kunukku(33)}${kunukku(87)}</svg></div>`;

/* ---------- the room ---------- */

function thatch() {
  let d = '';
  for (let x = -6; x < 400; x += 9) {
    const h = 20 + ((x * 37) % 13 + 13) % 13;
    d += `<path d="M${x} 0L${x + 13} 0L${x + 5} ${h}z" fill="${['#8f6a35', '#a87f42', '#76552a'][Math.abs(x) % 3]}"/>`;
  }
  return `<svg class="thatch" viewBox="0 0 390 34" preserveAspectRatio="xMidYMin slice">${d}<path d="M0 6H390" stroke="#4d3517" stroke-width="3"/></svg>`;
}

// planks run away from you, so they narrow towards the far edge
function table() {
  const n = 7, near = (i) => -24 + (148 * i) / n, far = (i) => 21 + (58 * i) / n;
  const tone = ['#84502c', '#91592f', '#7b4826', '#8b5530', '#804c29', '#945c33', '#7d4a28'];
  let d = '';
  for (let i = 0; i < n; i++) {
    d += `<path d="M${far(i)} 0H${far(i + 1)}L${near(i + 1)} 100H${near(i)}z" fill="${tone[i]}"/>`;
    for (const f of [0.22, 0.47, 0.76]) {
      const a = far(i + f), b = near(i + f);
      d += `<path d="M${a} 0C${a - 0.6} 30 ${(a + b) / 2 + 1.5} 55 ${b} 100" fill="none" stroke="#5d3519" stroke-opacity=".35" vector-effect="non-scaling-stroke"/>`;
    }
    if (i) d += `<path d="M${far(i)} 0L${near(i)} 100" stroke="#3d2010" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
  }
  return `<svg class="planks" viewBox="0 0 100 100" preserveAspectRatio="none">${d}<path d="M21 0H79" stroke="#c28a54" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`;
}

const windowView = `<svg class="window" viewBox="0 0 90 84"><rect x="2" y="2" width="86" height="80" fill="#4a2d18" stroke="${INK}" stroke-width="2"/>
  <rect x="9" y="9" width="72" height="66" fill="#e98b4a"/><rect x="9" y="9" width="72" height="26" fill="#d9674a"/><circle cx="33" cy="48" r="9" fill="#ffd873"/>
  <rect x="9" y="55" width="72" height="20" fill="#2b5c66"/><path d="M22 60h24M28 66h14" stroke="#ffc56b" stroke-width="2"/>
  <g stroke="#1f2c1c" fill="none" stroke-linecap="round"><path d="M66 75q-5-24 1-42" stroke-width="3.6"/><path d="M67 33q-10-8-18 0M67 33q-6-13-15-11M67 33q3-12 12-11M67 33q8-6 13 3M67 33q-9 0-12 10M67 33q8 2 9 11" stroke-width="3"/></g>
  <path d="M45 9v66" stroke="#4a2d18" stroke-width="4"/></svg>`;

const lamp = `<svg class="lamp" viewBox="0 0 40 80"><path d="M20 0v26" stroke="${INK}" stroke-width="2"/><path d="M9 38Q20 16 31 38z" fill="#2c6e49" stroke="${INK}" stroke-width="2"/>
  <circle cx="20" cy="43" r="7" fill="#fff0b0"/></svg>`;

const glass = (cls) => `<svg class="glass ${cls}" viewBox="0 0 30 40"><ellipse cx="17" cy="36" rx="12" ry="3.5" fill="#2a1409" opacity=".45"/>
  <path d="M5 4h20l-3 31H8z" fill="#dfeee9" fill-opacity=".45" stroke="#f4fbf8" stroke-width="1.6"/><path d="M6 12h18l-2.300 21H8.300z" fill="#f4f2e6"/><ellipse cx="15" cy="12" rx="9" ry="2.5" fill="#fffef8"/></svg>`;

const pot = `<svg class="pot" viewBox="0 0 70 74"><ellipse cx="38" cy="67" rx="28" ry="6" fill="#2a1409" opacity=".45"/>
  <path d="M24 14C6 24 4 64 34 66S64 24 46 14z" fill="#a4482a" stroke="${INK}" stroke-width="2"/><path d="M15 32q19 8 40 0" fill="none" stroke="#d98a5c" stroke-width="2.5"/>
  <path d="M20 8h30l-4 9H24z" fill="#b9583a" stroke="${INK}" stroke-width="2"/><ellipse cx="35" cy="8" rx="15" ry="4.5" fill="#f4f2e6" stroke="${INK}" stroke-width="2"/></svg>`;

// kappa (boiled tapioca) and red fish curry on a banana leaf
const food = `<svg class="food" viewBox="0 0 120 70"><path d="M4 42C14 14 88 4 117 26C108 60 38 76 4 42z" fill="#4f8f3a" stroke="${INK}" stroke-width="2"/>
  <path d="M6 42Q60 34 116 26M34 26l8 12M58 18l6 17M84 15l3 15M40 60l6-21M70 60l0-26" stroke="#7fb85a" stroke-width="1.6" fill="none"/>
  <g fill="#fbf3d2" stroke="#a9935a" stroke-width="1.5"><path d="M20 40l14-10 9 7-13 11z"/><path d="M34 31l13-8 9 8-13 7z"/><path d="M31 47l14-10 11 6-13 10z"/><path d="M46 36l12-5 6 7-11 5z"/></g>
  <ellipse cx="86" cy="38" rx="23" ry="15" fill="#5a2a17" stroke="${INK}" stroke-width="2"/><ellipse cx="86" cy="35" rx="19" ry="11" fill="#c23a17"/>
  <path d="M74 35q9-8 18 0q-9 7-18 0zM91 35l7-4v8z" fill="#e9c08d" stroke="#7a2410" stroke-width="1.3"/><path d="M78 28l6 2M95 42l5-3" stroke="#3f7a2c" stroke-width="2.5"/></svg>`;

const scene = document.createElement('div');
scene.id = 'scene';
scene.setAttribute('aria-hidden', 'true');
scene.innerHTML = `<div class="wall"></div>${windowView}
  <div class="slate"><b></b><b></b><span class="us"></span><span class="them"></span><small></small></div>
  ${lamp}${friend(3)}${friend(1)}${friend(2)}${thatch()}${table()}
  ${glass('g1')}${glass('g2')}${glass('g3')}${pot}${food}`;
const bubble = document.createElement('div');
bubble.id = 'bubble';
bubble.setAttribute('aria-hidden', 'true');

export function mount(tableEl) {
  tableEl.prepend(scene);
  tableEl.append(bubble);
  loadVoice();
}
export function unmount() {
  hush();
  scene.remove();
  bubble.remove();
}

/* ---------- faces ---------- */

const PLAYING = ['bid1', 'bid2', 'trump', 'retrump', 'play'];

function moodOf(p, s) {
  if (s.phase === 'done') return R.teamOf(p) === s.result.team ? 'happy' : 'sad';
  if (s.phase === 'trickEnd') {
    const worth = s.trick.reduce((n, t) => n + R.pointsOf(t.card), 0);
    if (worth >= 3) return R.teamOf(p) === R.teamOf(s.trick[R.winningIndex(s)].seat) ? 'happy' : 'sad';
  }
  return s.turn === p && PLAYING.includes(s.phase) ? 'think' : 'calm';
}

export function draw(game) {
  const s = game.hand;
  for (let p = 1; p < 4; p++) {
    const f = scene.querySelector('.f' + p);
    f.dataset.mood = moodOf(p, s);
    f.classList.toggle('wears', !!game.kunukku?.[R.teamOf(p)]);
  }
  const [us, them] = scene.querySelectorAll('.slate b');
  us.textContent = game.score[0];
  them.textContent = game.score[1];
  scene.querySelector('.us').textContent = ml.ui.us;
  scene.querySelector('.them').textContent = ml.ui.them;
  scene.querySelector('small').textContent = ml.target(game.target);
}

/* ---------- talk ---------- */

let talkTimer = null, delayTimer = null, nagTimer = null;

function hush() {
  clearTimeout(talkTimer); clearTimeout(delayTimer); clearTimeout(nagTimer);
  stopVoice();
  bubble.className = '';
  scene.querySelectorAll('.talking').forEach((f) => f.classList.remove('talking'));
}

function say(event, seat, bid) {
  const said = seat && line(event, seat, bid);
  if (!said) return;
  const { text, clips } = said;
  hush();
  bubble.textContent = text;
  void bubble.offsetWidth; // restart the pop
  bubble.className = 'show b' + seat;
  scene.querySelector('.f' + seat).classList.add('talking');
  const spoken = speak(seat, clips);
  talkTimer = setTimeout(hush, Math.max(1700 + text.length * 35, spoken + 500));
}

const chance = (x) => Math.random() < x;
const oneOf = (a) => a[Math.floor(Math.random() * a.length)];

/** What happened between two states of the hand, told by whoever would speak up. */
export function react(before, game) {
  const s = game.hand;
  const seat = before.turn;
  if (before.phase === 'bid1' || before.phase === 'bid2') {
    const v = s.said[seat];
    if (s.phase === 'redeal') return sound('shuffle');
    sound('tap');
    return say(v === 'pass' ? 'pass' : v === 'thani' ? 'thani' : 'bid', seat, v);
  }
  if (before.phase === 'trump' || before.phase === 'retrump') {
    sound(before.phase === 'trump' ? 'shuffle' : 'slap');
    if (s.phase !== 'redeal') say('trump', seat);
    return;
  }
  if (s.exposed && !before.exposed) {
    sound('slap');
    return say(seat === s.bidder ? 'showOwn' : 'ask', seat);
  }
  if (s.phase === 'done') {
    const winners = s.result.team, losers = 1 - winners;
    sound('clink');
    if (game.kunukku[losers] && !before.kunukku?.[losers]) return say('kunukku', winners ? oneOf([1, 3]) : 2);
    const team = chance(0.7) ? winners : losers;
    return say(team === winners ? 'won' : 'lost', team ? oneOf([1, 3]) : 2);
  }
  if (s.trick.length > before.trick) {
    const last = s.trick.at(-1);
    const cut = last.trumping && R.suitOf(last.card) !== R.ledSuit(s);
    sound('slap', R.rankOf(last.card) === 'J' || cut ? 1 : 0.55);
    if (cut) say('cut', seat);
    else if (R.rankOf(last.card) === 'J' && chance(0.6)) say('jack', seat);
    if (s.phase === 'trickEnd') {
      const wait = Math.max(cut ? 700 : 350, talkLeft());
      if (talkLeft()) talkUntil += 100; // the table waits for the answer too
      delayTimer = setTimeout(() => afterTrick(s), wait);
    }
  }
}

function afterTrick(s) {
  if (s.phase !== 'trickEnd') return;
  const win = s.trick[R.winningIndex(s)];
  const worth = s.trick.reduce((n, t) => n + R.pointsOf(t.card), 0);
  const robbed = s.trick.find((t) => R.rankOf(t.card) === 'J' && R.teamOf(t.seat) !== R.teamOf(win.seat));
  if (robbed?.seat) return say('lostJack', robbed.seat);
  if (worth < 4) return;
  if (win.seat === 0) say('praise', 2);
  else say('big', win.seat);
}

/** They get restless if you sit on your cards. */
export function waitForYou(yes) {
  clearTimeout(nagTimer);
  if (yes) nagTimer = setTimeout(() => say('nag', oneOf([1, 2, 3])), 15000);
}

/* ---------- sound, made on the spot so there is nothing to download ---------- */

let audio = null;
export const sounds = { on: true, voice: true };
// phones only allow sound from inside a tap, and count the tap when the finger lifts
for (const tap of ['pointerdown', 'pointerup', 'click']) document.addEventListener(tap, () => {
  if (!(sounds.on || sounds.voice) || document.documentElement.lang !== 'ml') return;
  try { audio ??= new AudioContext(); if (audio.state !== 'running') audio.resume().catch(() => {}); } catch { /* no audio here */ }
});

function thud(at, freq, length, level) {
  const o = audio.createOscillator(), g = audio.createGain();
  o.frequency.setValueAtTime(freq, at);
  o.frequency.exponentialRampToValueAtTime(freq / 2.5, at + length);
  g.gain.setValueAtTime(level, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + length);
  o.connect(g).connect(audio.destination);
  o.start(at); o.stop(at + length);
}
function hiss(at, freq, length, level) {
  const n = Math.ceil(audio.sampleRate * length);
  const buf = audio.createBuffer(1, n, audio.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.7; g.gain.value = level;
  src.connect(f).connect(g).connect(audio.destination);
  src.start(at);
}
function sound(name, level = 0.6) {
  if (!sounds.on || audio?.state !== 'running') return;
  const t = audio.currentTime;
  if (name === 'slap') { hiss(t, 1500, 0.07, 0.7 * level); thud(t, 150, 0.13, 0.55 * level); }
  else if (name === 'tap') thud(t, 210, 0.07, 0.25);
  else if (name === 'shuffle') for (let i = 0; i < 9; i++) hiss(t + i * 0.055, 2600, 0.045, 0.22);
  else if (name === 'clink') for (const [i, f] of [2350, 3720, 5230].entries()) { ring(t, f, 0.5 - i * 0.1, 0.1); ring(t + 0.16, f * 1.06, 0.45 - i * 0.1, 0.07); }
}
function ring(at, freq, length, level) { // a clear ring, no drop in pitch
  const o = audio.createOscillator(), g = audio.createGain();
  o.frequency.value = freq;
  g.gain.setValueAtTime(level, at);
  g.gain.exponentialRampToValueAtTime(0.0005, at + length);
  o.connect(g).connect(audio.destination);
  o.start(at); o.stop(at + length);
}

/* ---------- the friends' recorded voices ---------- */

let pack = null, loading = false; // { index, bytes }: one file with every clip, see tools/make-voice.py
let talkUntil = 0, turn = 0, speaking = [];

async function loadVoice() {
  if (pack || loading || !sounds.voice) return;
  loading = true;
  try {
    const res = await fetch('voice/friends.bin');
    if (!res.ok) throw new Error(res.status);
    const bytes = await res.arrayBuffer();
    const start = 4 + new DataView(bytes).getUint32(0, true);
    pack = { index: JSON.parse(new TextDecoder().decode(bytes.slice(4, start))), bytes: bytes.slice(start) };
  } catch { /* no voice this time: the bubbles still show */ }
  loading = false;
}

/** Says the clips one after another. Returns how long that takes in ms, or 0 if it stays silent. */
function speak(seat, clips) {
  if (!sounds.voice || !pack || audio?.state !== 'running' || document.hidden) return 0;
  const found = clips.map((c) => pack.index[`${seat}|${c}`]);
  if (found.includes(undefined)) return 0; // a new line nobody has recorded yet
  const mine = turn;
  Promise.all(found.map(([at, size]) => audio.decodeAudioData(pack.bytes.slice(at, at + size)))).then((buffers) => {
    if (mine !== turn) return; // someone else spoke meanwhile
    let t = audio.currentTime;
    for (const buffer of buffers) {
      const src = audio.createBufferSource();
      src.buffer = buffer;
      src.connect(audio.destination);
      src.start(t);
      t += buffer.duration;
      speaking.push(src);
    }
  }).catch(() => {});
  const ms = found.reduce((n, [, , seconds]) => n + seconds * 1000 + 60, 150);
  talkUntil = performance.now() + ms;
  return ms;
}
function stopVoice() {
  turn++;
  talkUntil = 0;
  for (const src of speaking) src.stop();
  speaking = [];
}
export const talkLeft = () => Math.max(0, talkUntil - performance.now());
export function setVoice(on) {
  sounds.voice = on;
  if (on) loadVoice(); else stopVoice();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) stopVoice(); });
