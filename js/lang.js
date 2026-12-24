// Every word the app shows, in English and Malayalam. Seats: 0 you, 1 right, 2 partner, 3 left.
const pts = (n) => `${n} ${n === 1 ? 'point' : 'points'}`;

const EN_NAMES = ['You', 'Right', 'Partner', 'Left'];
const en = {
  title: '28 card game',
  other: 'മലയാളം', // the button that switches away from this language
  names: EN_NAMES,
  suits: { S: 'spades', H: 'hearts', C: 'clubs', D: 'diamonds' },
  card: (rank, suit) => `${rank} of ${en.suits[suit]}`,
  ui: {
    us: 'Your team', them: 'Opponents', menu: 'Rules and settings', settings: 'Settings',
    playedTo: 'Match is played to', six: '6 game points', seven: '7 (final)',
    newMatch: 'Start a new match', back: 'Back to the table', hand: 'Your cards',
    sound: 'Table sounds', voice: 'Friends\u2019 voices', lower: 'Lower bid', raise: 'Raise bid',
  },
  target: (n) => `First to ${n}`,
  dealer: (name) => `${name} (dealer)`,
  called: (v) => (v === 'pass' ? 'Pass' : v === 'thani' ? 'Thani' : `Bid ${v}`),
  btn: {
    dealAgain: 'Deal again', nextHand: 'Deal next hand', newMatch: 'Start a new match',
    bid: (n) => `Bid ${n}`, pass: 'Pass', thani: 'Call Thani', noPoints: 'No points, redeal',
    setTrump: (c) => `Set ${c} as trump`, show: 'Show the trump',
  },
  st: {
    botBid: (p) => `${EN_NAMES[p]} is deciding on a bid.`,
    bid2: 'All cards are out. Raise to 24 or more, call Thani, or pass.',
    open: 'You open the bidding. The lowest bid is 14.',
    yourCall: 'Your call.',
    pickTrump: 'You won the bid. Pick one card to place face down as trump.',
    botTrump: (p) => `${EN_NAMES[p]} is choosing the trump.`,
    botShowed: (p, suit) => `${EN_NAMES[p]} showed the trump: ${en.suits[suit]}.`,
    botPlay: (p) => `${EN_NAMES[p]} to play.`,
    mustShow: 'Show the trump to carry on.',
    mustTrump: (suit) => `Trump is ${en.suits[suit]}. Play a trump if you have one.`,
    yourTurn: 'Your turn.', yourLead: 'Your lead.',
    trick: (p, n) => `${p === 0 ? 'You win' : EN_NAMES[p] + ' wins'} the trick, ${pts(n)}.`,
    jacks: (p) => `${EN_NAMES[p]} ${p ? 'holds' : 'hold'} all four Jacks. Same dealer deals again.`,
    nopoints: (p) => `${EN_NAMES[p]} had no point cards. Same dealer deals again.`,
    trumps: 'The bidding team held all eight trumps. Same dealer deals again.',
    result: (team, made, bid, thani, got) =>
      `${team ? 'Opponents' : 'Your team'} ${made ? 'made' : 'missed'} ${thani ? 'Thani' : `the bid of ${bid} with ${got} points`}.`,
    gain: (team, n) => `${team ? 'Opponents' : 'Your team'} +${n}.`,
    match: (team) => (team ? 'Opponents win the match.' : 'Your team wins the match.'),
  },
  contract: {
    bid: (p, bid, thani) => `${p === 0 ? 'Your' : EN_NAMES[p] + "'s"} ${thani ? 'Thani, no trump' : 'bid ' + bid}`,
    mine: 'Your hidden trump', hidden: 'Trump is hidden',
    trump: (sym, suit) => `Trump: ${sym} ${en.suits[suit]}`,
    points: (a, b) => `Points: you ${a}, them ${b}`,
  },
};

const ML_NAMES = ['നിങ്ങൾ', 'കുട്ടപ്പൻ', 'വാസുവേട്ടൻ', 'ജോണിക്കുട്ടി'];
const ML_OF = ['നിങ്ങളുടെ', 'കുട്ടപ്പന്റെ', 'വാസുവേട്ടന്റെ', 'ജോണിക്കുട്ടിയുടെ'];
const ML_TO = ['നിങ്ങൾക്ക്', 'കുട്ടപ്പന്', 'വാസുവേട്ടന്', 'ജോണിക്കുട്ടിക്ക്'];
const ML_RANKS = { J: 'ഗുലാൻ', 9: 'ഒമ്പത്', A: 'ഏയ്സ്', 10: 'പത്ത്', K: 'രാജ', Q: 'റാണി', 8: 'എട്ട്', 7: 'ഏഴ്' };
const ml = {
  title: '28 ഇരുപത്തിയെട്ട്',
  other: 'English',
  names: ML_NAMES,
  suits: { S: 'ഇസ്പേട്', H: 'ആഡ്യൻ', C: 'ക്ലാവർ', D: 'ഡയമണ്ട്' },
  card: (rank, suit) => `${ml.suits[suit]} ${ML_RANKS[rank]}`,
  ui: {
    us: 'നമ്മൾ', them: 'അവർ', menu: 'നിയമം', settings: 'ക്രമീകരണം',
    playedTo: 'കളി എത്ര വരെ', six: '6 പോയിന്റ്', seven: '7 പോയിന്റ് (ഫൈനൽ)',
    newMatch: 'പുതിയ കളി തുടങ്ങുക', back: 'മേശയിലേക്ക് മടങ്ങുക', hand: 'നിങ്ങളുടെ ചീട്ടുകൾ',
    sound: 'മേശയിലെ ശബ്ദങ്ങൾ', voice: 'കൂട്ടുകാരുടെ സംസാരം', lower: 'വിളി കുറയ്ക്കുക', raise: 'വിളി കൂട്ടുക',
  },
  target: (n) => `${n} വരെ`,
  dealer: (name) => name, // the shop table shows a small deck beside the dealer instead
  dealerMark: 'കശക്കിയത്',
  called: (v) => (v === 'pass' ? 'പാസ്' : v === 'thani' ? 'തനി' : `${v}`),
  btn: {
    dealAgain: 'വീണ്ടും കശക്കുക', nextHand: 'അടുത്ത കൈ ഇടുക', newMatch: 'പുതിയ കളി തുടങ്ങുക',
    bid: (n) => `${n} വിളിക്കുക`, pass: 'പാസ്', thani: 'തനി വിളിക്കുക', noPoints: 'പോയിന്റില്ല, വീണ്ടും ഇടുക',
    setTrump: (c) => `${c} തുറുപ്പായി കമിഴ്ത്തുക`, show: 'തുറുപ്പ് കാണിക്കുക',
  },
  st: {
    botBid: (p) => `${ML_NAMES[p]} വിളി ആലോചിക്കുന്നു.`,
    bid2: 'എല്ലാ ചീട്ടും കിട്ടി. 24-ഓ അതിനു മുകളിലോ വിളിക്കാം, തനി വിളിക്കാം, അല്ലെങ്കിൽ പാസ്.',
    open: 'കൈവിളി നിങ്ങളുടേത്. കുറഞ്ഞത് 14 വിളിക്കണം.',
    yourCall: 'ഇനി നിങ്ങളുടെ വിളി.',
    pickTrump: 'വിളി നിങ്ങൾക്ക് കിട്ടി. തുറുപ്പായി കമിഴ്ത്താൻ ഒരു ചീട്ട് തൊടുക.',
    botTrump: (p) => `${ML_NAMES[p]} തുറുപ്പ് വെക്കുന്നു.`,
    botShowed: (p, suit) => `തുറുപ്പ് മലർത്തി: ${ml.suits[suit]}. ${ML_NAMES[p]} ഇറക്കണം.`,
    botPlay: (p) => `${ML_OF[p]} ഊഴം.`,
    mustShow: 'തുടരാൻ തുറുപ്പ് കാണിക്കണം.',
    mustTrump: (suit) => `തുറുപ്പ് ${ml.suits[suit]}. കൈയിലുണ്ടെങ്കിൽ തുറുപ്പ് തന്നെ ഇറക്കണം.`,
    yourTurn: 'നിങ്ങളുടെ ഊഴം.', yourLead: 'ആദ്യത്തെ ചീട്ട് നിങ്ങൾ ഇറക്കണം.',
    trick: (p, n) => `പിടി ${ML_TO[p]}. ${n ? `${n} പോയിന്റ്` : 'പോയിന്റൊന്നുമില്ല'}.`,
    jacks: (p) => `നാല് ഗുലാനും ${ML_OF[p]} കൈയിൽ. വീണ്ടും കശക്കണം.`,
    nopoints: (p) => `${ML_OF[p]} കൈയിൽ പോയിന്റുള്ള ചീട്ടില്ല. വീണ്ടും കശക്കണം.`,
    trumps: 'എട്ട് തുറുപ്പും വിളിച്ച ടീമിന്റെ കൈയിൽ. വീണ്ടും കശക്കണം.',
    result: (team, made, bid, thani, got) => {
      const who = team ? 'അവർ' : 'നമ്മൾ';
      if (thani) return `${who} വിളിച്ച തനി ${made ? 'ജയിച്ചു' : 'പൊട്ടി'}.`;
      return `${who} വിളിച്ചത് ${bid}, കിട്ടിയത് ${got}. ${made ? 'വിളി ജയിച്ചു' : 'വിളി പൊട്ടി'}.`;
    },
    gain: (team, n) => `${team ? 'അവർക്ക്' : 'നമുക്ക്'} +${n}.`,
    match: (team) => (team ? 'കളി അവർ ജയിച്ചു.' : 'കളി നമ്മൾ ജയിച്ചു!'),
  },
  contract: {
    bid: (p, bid, thani) => (thani ? `${ML_OF[p]} തനി, തുറുപ്പില്ല` : `${ML_OF[p]} വിളി ${bid}`),
    mine: 'നിങ്ങൾ വെച്ച തുറുപ്പ്', hidden: 'തുറുപ്പ് കമിഴ്ത്തി',
    trump: (sym, suit) => `തുറുപ്പ് ${sym} ${ml.suits[suit]}`,
    points: (a, b) => `നമ്മൾ ${a}, അവർ ${b}`,
  },
};

export const LANGS = { en, ml };

const NUMBERS = {
  14: 'പതിനാല്', 15: 'പതിനഞ്ച്', 16: 'പതിനാറ്', 17: 'പതിനേഴ്', 18: 'പതിനെട്ട്', 19: 'പത്തൊമ്പത്', 20: 'ഇരുപത്',
  21: 'ഇരുപത്തിയൊന്ന്', 22: 'ഇരുപത്തിരണ്ട്', 23: 'ഇരുപത്തിമൂന്ന്', 24: 'ഇരുപത്തിനാല്', 25: 'ഇരുപത്തിയഞ്ച്',
  26: 'ഇരുപത്തിയാറ്', 27: 'ഇരുപത്തിയേഴ്', 28: 'ഇരുപത്തിയെട്ട്',
};

// Table talk. Nothing here may hint at a hidden card: lines are picked only from what everyone has seen.
// 1 Kuttappan boasts, 2 Vasuettan (your partner) keeps calm, 3 Johnnykutty thinks about food.
const TALK = {
  bid: {
    1: ['{n}! ധൈര്യമുണ്ടേൽ കേറ്റി വിളി.', '{n}! ഇത് ഞാൻ പിടിച്ചിരിക്കും.', '{n}!'],
    2: ['{n}. നോക്കാം നമുക്ക്.', '{n}... ആ, പോട്ടെ.', '{n}.'],
    3: ['{n}! വരുന്നിടത്തു വെച്ചു കാണാം.', '{n}! ഒരു കപ്പ കൂടി പറ.', '{n}!'],
  },
  pass: {
    1: ['പാസ്. ഇത്തവണ വിട്ടിരിക്കുന്നു.', 'പാസ്.'],
    2: ['ഞാനില്ല, പാസ്.', 'പാസ്.'],
    3: ['പാസ്. ആ മീൻകറി ഇങ്ങോട്ടെടുത്തേ.', 'പാസ്, പാസ്.'],
  },
  thani: {
    1: ['തനി! ഒറ്റയ്ക്ക് മതി എനിക്ക്.'], 2: ['തനി! നീ നോക്കിയിരുന്നോ.'], 3: ['തനി! ഇന്ന് എന്റെ ദിവസമാ.'],
  },
  trump: {
    1: ['തുറുപ്പ് ദാ കമിഴ്ത്തി. കണ്ടുപിടിക്ക്!'], 2: ['തുറുപ്പ് വെച്ചു. ഇനി കളി കാണാം.'],
    3: ['തുറുപ്പ് വെച്ചു. ആരും എത്തിനോക്കരുത്!'],
  },
  ask: {
    1: ['ആ തുറുപ്പൊന്ന് മലർത്തിക്കേ!'], 2: ['തുറുപ്പ് കാണട്ടെ.'], 3: ['മതി ഒളിച്ചുകളി, തുറുപ്പ് കാണിക്ക്!'],
  },
  showOwn: { 1: ['ദാ, കണ്ണു തുറന്ന് കണ്ടോ, തുറുപ്പ്!'], 2: ['ഇതാ തുറുപ്പ്.'], 3: ['ദാ തുറുപ്പ്!'] },
  cut: { 1: ['വെട്ടി!', 'ദാ കിടക്കുന്നു, വെട്ട്!'], 2: ['വെട്ടി! ക്ഷമിക്കണേ.', 'വെട്ടി.'], 3: ['വെട്ടിയേ!', 'വെട്ടി! ഹ ഹ!'] },
  jack: { 1: ['ഇന്നാ പിടിച്ചോ, ഗുലാൻ!'], 2: ['ഗുലാൻ. മാറി നിന്നോ.'], 3: ['ഗുലാൻ വന്നേ!'] },
  lostJack: { 1: ['എന്റെ ഗുലാനെയാണോ വെട്ടിയത്!'], 2: ['അയ്യോ, എന്റെ ഗുലാൻ പോയി.'], 3: ['എന്റെ ഗുലാനേ... പോയല്ലോ!'] },
  big: {
    1: ['ഇതാണ് കളി!', 'പിടി ഇങ്ങോട്ട് പോരട്ടെ.'], 2: ['പതുക്കെപ്പതുക്കെ നമ്മൾ കേറും.', 'കണ്ടോ, പരിചയം!'],
    3: ['കോളടിച്ചു!', 'ഇതിനൊരു താറാവ് റോസ്റ്റ് പറയണം.'],
  },
  praise: { 2: ['കലക്കി!', 'അങ്ങനെ വേണം കളിക്കാൻ!', 'അതാണ്!'] },
  nag: {
    1: ['ഒന്ന് വേഗം ഇറക്ക്, നേരം വെളുക്കും.'], 2: ['ആലോചിച്ചു മതി, ധൃതിയില്ല.'], 3: ['വേഗമാവട്ടെ, കപ്പ തണുക്കുന്നു.'],
  },
  won: { 1: ['എന്നോടാണോ കളി!'], 2: ['ജയിച്ചു! നമ്മളോടാ കളി!'], 3: ['ജയിച്ചേ! ഒരു പാട്ട് പാടട്ടെ?'] },
  lost: { 1: ['ഇത് ചീട്ട് മോശമായതുകൊണ്ടാ.'], 2: ['സാരമില്ല, അടുത്തതിൽ പിടിക്കാം.'], 3: ['കശക്കിയത് ശരിയായില്ല!'] },
  kunukku: {
    1: ['കുണുക്കിട്ടോ, കുണുക്ക്!'], 2: ['മച്ചിങ്ങ എടുത്തോ, രണ്ടുപേർക്കും കുണുക്കിടാം.'],
    3: ['ആ ചെവി ഇങ്ങോട്ട് കാണിച്ചേ, കുണുക്കിടട്ടെ!'],
  },
};
const lastLine = {};
export function line(event, seat, bid) {
  const options = TALK[event][seat];
  if (!options) return null;
  const key = event + seat;
  let i = Math.floor(Math.random() * options.length);
  if (i === lastLine[key]) i = (i + 1) % options.length;
  lastLine[key] = i;
  const text = options[i].replace('{n}', NUMBERS[bid]);
  return { text, clips: clipsOf(options[i], bid) };
}

// The recorded voice (voice/friends.bin, made by tools/make-voice.py) says a bid as two clips: the number, then the rest.
function clipsOf(option, bid) {
  if (!option.startsWith('{n}')) return [option];
  const rest = option.replace(/^\{n\}[.!\s]*/, '');
  return rest ? [NUMBERS[bid], rest] : [NUMBERS[bid]];
}
/** Every [seat, text] that needs a recording. */
export function allClips() {
  const all = new Map();
  for (const seats of Object.values(TALK)) for (const [seat, options] of Object.entries(seats)) for (const o of options) {
    for (const bid of o.startsWith('{n}') ? Object.keys(NUMBERS) : [0]) for (const c of clipsOf(o, bid)) all.set(seat + c, [+seat, c]);
  }
  return [...all.values()];
}
