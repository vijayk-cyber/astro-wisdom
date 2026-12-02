'use strict';

const modules = {
  K: {
    title: 'Kundli',
    ta: 'ஜாதகம்',
    icon: '☉',
    start: 'K1',
    desc: 'Explore a birth chart, planetary positions and timing.',
    decision: 'Chart style, unknown birth time and launch languages.'
  },
  MT: {
    title: 'Horoscope Matching',
    ta: 'ஜாதகப் பொருத்தம்',
    icon: '⚭',
    start: 'MT1',
    desc: 'Read a two-profile match and its eight factors.',
    decision: 'Team matching guidance, unknown birth time and method.'
  },
  C: {
    title: 'Calculator',
    ta: 'கணிப்பான்கள்',
    icon: '∑',
    start: 'C1',
    desc: 'Find a calendar Sun sign or a Life Path number.',
    decision: 'Calendar boundary dates and the master-number convention.'
  },
  S: {
    title: 'Stores',
    ta: 'கடை',
    icon: '◇',
    start: 'S1',
    desc: 'Browse the collection and follow a sample order.',
    decision: 'Shop platform and domain, shared sign-in, shipping, GST invoice, COD and refund policy.'
  },
  N: {
    title: 'Numerology',
    ta: 'எண் கணிதம்',
    icon: '№',
    start: 'N1',
    desc: 'Preview Life Path and explore subscriber readings.',
    decision: 'Web gateway, price, renewal terms, result sections and name spelling.'
  },
  V: {
    title: 'Vasthu',
    ta: 'வாஸ்து',
    icon: '⌂',
    start: 'V1',
    desc: 'Review a property by its facing and room layout.',
    decision: 'Eligible property records, measurements, language and RoxyAPI selection.'
  }
};
const names = {
  H1: 'Explore',
  H2: 'Web account',
  H3: 'My profile',
  H5: 'Birth details',
  pricing: 'Pricing',
  wireframes: 'Wireframes',
  K1: 'Create Kundli',
  K2: 'Review birth details',
  K3: 'Birth chart',
  K4: 'Planets',
  K5: 'Dasha timeline',
  MT1: 'Horoscope Matching',
  MT2: 'Choose the second person',
  MT3: 'Review the pair',
  MT4: 'Match summary',
  MT5: 'Eight matching factors',
  C1: 'Quick calculators',
  C2: 'Sun sign calculator',
  C3: 'Life Path calculator',
  C4: 'Chart shortcuts',
  S1: 'Store collection',
  S2: 'Product details',
  S3: 'Your cart',
  S4: 'Delivery and order review',
  S5: 'Demo checkout',
  S6: 'Payment status',
  S7: 'Order details',
  N1: 'Reading details',
  N2: 'Free preview',
  N3: 'Subscription offer',
  N4: 'Subscription status',
  N5: 'Full reading',
  N6: 'Manage subscription',
  V1: 'Choose a property',
  V2: 'Review measurements',
  V3: 'Confirm assessment',
  V4: 'Illustrative assessment'
};
const places = {
  'Chennai, Tamil Nadu, India': 'Asia/Kolkata',
  'Madurai, Tamil Nadu, India': 'Asia/Kolkata',
  'Pune, Maharashtra, India': 'Asia/Kolkata',
  'Salem, Tamil Nadu, India': 'Asia/Kolkata',
  'Salem, Oregon, USA': 'America/Los_Angeles',
  'London, England, UK': 'Europe/London'
};
const placeCoords = {
  'Chennai, Tamil Nadu, India': '13.0827° N · 80.2707° E',
  'Madurai, Tamil Nadu, India': '9.9252° N · 78.1198° E',
  'Pune, Maharashtra, India': '18.5204° N · 73.8567° E',
  'Salem, Tamil Nadu, India': '11.6643° N · 78.1460° E',
  'Salem, Oregon, USA': '44.9429° N · 123.0351° W',
  'London, England, UK': '51.5072° N · 0.1276° W'
};
const products = [{
  name: 'Sky journal',
  category: 'Stationery',
  price: 420,
  img: 'assets/art-book.svg',
  options: ['Indigo', 'Sage'],
  desc: 'A clothbound notebook for recording sky observations and reflections.'
}, {
  name: 'Zodiac art print',
  category: 'Art prints',
  price: 680,
  img: 'assets/art-wheel.svg',
  options: ['A5', 'A4'],
  desc: 'An illustrated zodiac wheel for a desk or reading corner.'
}];
const readings = ['Life Path', 'Expression', 'Soul Urge', 'Personality'];
const defaults = {
  lang: 'en',
  signed: false,
  authMode: 'Sign in',
  loginMethod: 'email',
  authStage: 1,
  authDest: 'H3',
  authFrom: 'H1',
  saveAfter: false,
  profile: {
    fullName: '',
    email: '',
    phone: '',
    gender: 'Prefer not to say',
    city: ''
  },
  birth: {
    name: '',
    gender: '',
    date: '',
    time: '',
    place: '',
    unknown: false
  },
  chartStyle: 'North Indian',
  chartDivision: 'D1',
  k3View: 'basic',
  mtUnknownMode: 'block',
  pinCheck: '',
  s2Qty: 1,
  n6Confirm: '',
  profiles: [],
  pairInputs: [{ name: '', date: '', time: '', place: '' }, { name: '', date: '', time: '', place: '' }],
  pick: '',
  pickBack: '',
  guestPair: false,
  guestInputs: [{}, {}],
  birthOwner: 'K',
  calcDate: '',
  shortcut: '',
  numName: '',
  numSpelling: '',
  numDate: '',
  sub: 'none',
  subPayment: '',
  reading: 0,
  category: 'All',
  product: 0,
  variant: '',
  cart: [],
  orders: [],
  orderId: '',
  ship: {},
  prop: '',
  measure: {},
  roomRows: [],
  shopOutcome: '',
  replacing: false
};
function readStorage(store, key, fallback) {
  try {
    return JSON.parse(store.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
const state = Object.assign({}, defaults, readStorage(sessionStorage, 'aw-b1-session-v1', {}));
const pages = {},
  actions = {},
  submitters = {},
  changes = {};
let screen = '',
  notice = '',
  recordCase = 'normal',
  busyTimer,
  toastTimer;
const main = document.getElementById('content');
function save() {
  try {
    sessionStorage.setItem('aw-b1-session-v1', JSON.stringify(state));
  } catch {}
}
function esc(v = '') {
  return String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[c]);
}
function t(en, ta) {
  return state.lang === 'ta' && ta ? ta : en;
}
const tamilLabels = {
  'Pending client decision':'வாடிக்கையாளர் முடிவு நிலுவையில் உள்ளது',
  'Chart':'ஜாதகக் கட்டம்', 'Planets':'கிரகங்கள்', 'Dasha':'தசா', 'Ascendant':'லக்னம்',
  'Birth date':'பிறந்த தேதி', 'Birth time':'பிறந்த நேரம்', 'Place':'இடம்', 'Method':'முறை',
  'Moon sign':'சந்திர ராசி', 'Nakshatra':'நட்சத்திரம்', 'Calculate':'கணக்கிடுக',
  'Contact name':'தொடர்பு பெயர்', 'Order email':'மின்னஞ்சல்', 'Delivery address':'விநியோக முகவரி',
  'Postcode':'அஞ்சல் குறியீடு', 'Delivery option':'விநியோக முறை', 'Invoice name (optional)':'ரசீதுக்கான பெயர் (விருப்பம்)',
  'Amount':'தொகை', 'Order reference':'ஆர்டர் எண்', 'Order total':'மொத்தத் தொகை', 'Check status':'நிலையைச் சரிபார்க்க',
  'Review details':'விவரங்களைச் சரிபார்க்க', 'Continue':'தொடர்க', 'Back':'பின்னால்', 'Close':'மூடு',
  'Width':'அகலம்', 'Plot width':'மனை அகலம்', 'Plot depth':'மனை நீளம்', 'Units':'அலகுகள்',
  'Building facing':'கட்டிடத்தின் திசை', 'Main entrance':'முதன்மை வாசல் திசை', 'Property type':'சொத்து வகை',
  'Room type':'அறை வகை', 'Room direction':'அறையின் திசை',
  'Gender (optional)':'பாலினம் (விருப்பம்)', 'Mobile number':'கைபேசி எண்', 'City':'நகரம்', 'State':'மாநிலம்',
  'Generate demo chart':'மாதிரி ஜாதகம் உருவாக்க', 'Save birth profile':'பிறப்பு விவரங்களைச் சேமிக்க',
  'Check purchase status':'சந்தா நிலையைச் சரிபார்க்க', 'Return to reading':'விளக்கத்திற்குத் திரும்புக'
};
function labelText(value) {
  return esc(t(value, Object.hasOwn(tamilLabels, value) ? tamilLabels[value] : ''));
}
function group(id = screen) {
  return id.replace(/[0-9]/g, '');
}
function link(id, label, cls = 'btn2') {
  return `<a class="${cls}" href="#${id}">${labelText(label)}</a>`;
}
function act(id, label, value = '', cls = 'btn2', disabled = false) {
  return `<button type="button" class="${cls}" data-act="${esc(id)}" data-value="${esc(value)}" ${disabled ? 'disabled' : ''}>${labelText(label)}</button>`;
}
function primary(id, label, value = '') {
  return act(id, label, value, 'btn');
}
function actionsRow(...items) {
  return `<div class="actions">${items.join('')}</div>`;
}
function field(key, label, value = '', type = 'text', extra = '') {
  return `<label>${labelText(label)}<input name="${key}" type="${type}" value="${esc(value)}" ${extra}></label>`;
}
function choices(key, label, options, value, extra = '') {
  return `<label>${labelText(label)}<select name="${key}" ${extra}>${options.map(x => `<option value="${esc(x)}" ${x === value ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`;
}
function form(id, body, label, extras = '') {
  return `<form data-form="${id}">${body}${actionsRow(`<button class="btn" type="submit">${labelText(label)}</button>`, extras)}</form>`;
}
function tag(label, cls = '') {
  return `<span class="status ${cls}">${labelText(label)}</span>`;
}
function info(s, good = false) {
  return `<div class="${good ? 'result' : 'notice'}" role="status">${s}</div>`;
}
function row(k, v) {
  return `<div class="line"><span>${labelText(k)}</span><strong>${esc(v)}</strong></div>`;
}
function tabs(ids, labels) {
  return `<nav class="tabs" aria-label="Sections">${ids.map((id, i) => link(id, labels[i], id === screen ? 'on' : '')).join('')}</nav>`;
}
function actualDate(value) {
  if (!/^\d{4}-\d\d-\d\d$/.test(value)) return false;
  const d = new Date(value + 'T12:00:00Z');
  return !isNaN(d) && d.toISOString().slice(0, 10) === value;
}
function lifePath(s) {
  if (!actualDate(s)) return null;
  let n = [...s.replaceAll('-', '')].reduce((a, c) => a + Number(c), 0);
  while (n > 9 && ![11, 22, 33].includes(n)) n = [...String(n)].reduce((a, c) => a + Number(c), 0);
  return n;
}
function sunSign(s) {
  if (!actualDate(s)) return null;
  const [, m, d] = s.split('-').map(Number),
    cutoffs = [20, 19, 21, 20, 21, 21, 23, 23, 23, 23, 22, 22],
    signs = ['Capricorn', 'Aquarius', 'Pisces', 'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius'];
  return signs[(m - 1 + (d >= cutoffs[m - 1] ? 1 : 0)) % 12];
}
function mulank(s) {
  if (!actualDate(s)) return null;
  let n = Number(s.split('-')[2]);
  while (n > 9) n = [...String(n)].reduce((a, c) => a + Number(c), 0);
  return n;
}
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function cash(n) {
  return '₹' + Number(n).toLocaleString('en-IN');
}
function isActive() {
  return ['active', 'ending'].includes(state.sub);
}
function go(id) {
  save();
  if (location.hash === '#' + id) render();else location.hash = id;
}
function toast(msg) {
  const e = document.getElementById('announce');
  e.textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => e.textContent = '', 2600);
}
function refresh() {
  save();
  render(false);
}
function warn(msg) {
  notice = msg;
  refresh();
}
function simulate(next, text) {
  const origin = screen;
  notice = t('Processing sample request…', 'மாதிரிக் கோரிக்கை செயலாக்கப்படுகிறது…');
  refresh();
  main.querySelectorAll('button').forEach(b => b.disabled = true);
  clearTimeout(busyTimer);
  busyTimer = setTimeout(() => {
    if (screen !== origin) return;
    notice = '';
    go(next);
    if (text) toast(text);
  }, 340);
}
function needAccount(dest, from = 'H1') {
  state.authFrom = from;
  state.authDest = dest;
  state.authStage = 1;
  go('H2');
}
function person(i) {
  const p = state.pairInputs?.[i];
  if (p && (p.name || p.date)) return p;
  return state.guestPair ? state.guestInputs[i] : undefined;
}
function describe(p) {
  return p ? `${esc(p.name)} · ${esc(p.date)} · ${esc(p.time || 'Time missing')}<br>${esc(p.place)}` : 'Awaiting selection';
}
function backLink(id) {
  return link(id, t('Back', 'பின்னால்'), 'smallbtn');
}
const screenDecisions = {
  H5: 'When the birth time is unknown, should guests see a limited reading or supply a time before continuing?',
  K3: 'Which chart layout should open first? Confirm launch languages and review the translated chart labels.',
  MT1: 'Approve the consent notice and choose how matching handles a missing birth time.',
  MT4: 'Approve a worked example showing how the team’s guidance and Prokerala calculations produce the match. Confirm Mangal dosha and Tamil 10-Porutham options.',
  C2: 'Approve the Sun sign boundary dates and the wording for dates near a change of sign.',
  C3: 'Should Life Path retain the master numbers 11, 22 and 33?',
  S1: 'Confirm the shop platform, subdomain and how customers sign in across both sites.',
  S4: 'Confirm delivery zones, shipping fees and cash-on-delivery eligibility.',
  S7: 'Approve invoice, return and refund policies.',
  N1: 'Confirm which spelling customers should use for name-based readings.',
  N2: 'Which reading sections should the subscription unlock?',
  N3: 'Approve the web payment provider, plan prices and billing periods.',
  N6: 'Confirm when renewal stops and how long access lasts after cancellation.',
  V1: 'Which property records can customers access, and who grants permission?',
  V2: 'Which measurements and room directions are required for an assessment?',
  V4: 'Review the sample finding and its language. Confirm whether Roxy can supply the approved assessment.'
};
function decisionNote(id) {
  const question = screenDecisions[id === 'MT2' ? 'MT1' : id];
  return question ? `<div class="approval-note">${tag('Pending client decision', 'pending')}<p>${esc(question)}</p></div>` : '';
}
function selectProduct(i) {
  state.product = i;
  state.variant = products[i].options[0];
  go('S2');
}
function safeView(id) {
  if (!names[id]) return 'H1';
  const authNeeded = id.startsWith('V') || ['H3', 'N3', 'N4', 'N5', 'N6'].includes(id);
  if (authNeeded && !state.signed) {
    state.authDest = id;
    state.authFrom = id.startsWith('N') ? 'N2' : 'H1';
    state.authStage = 1;
    return 'H2';
  }
  if (['K3', 'K4', 'K5', 'K2'].includes(id) && !state.birth.date) return 'K1';
  if (['MT3', 'MT4', 'MT5'].includes(id) && (!person(0)?.date || !person(1)?.date)) return 'MT1';
  if (['N2', 'N5'].includes(id) && !actualDate(state.numDate)) return 'N1';
  if (id === 'N5' && !isActive()) return 'N2';
  if (['V2', 'V3', 'V4'].includes(id) && !state.prop) return 'V1';
  if (['V3', 'V4'].includes(id) && !validMeasure()) return 'V2';
  if (['S4', 'S5'].includes(id) && !state.cart.length) return 'S3';
  if (['S4', 'S5'].includes(id) && state.cartChange) return 'S3';
  if (id === 'S5' && !/^(60|62)\d{4}$/.test(state.ship.pin || '')) return 'S4';
  if (['S6', 'S7'].includes(id) && !state.orders.some(o => o.id === state.orderId)) return 'S1';
  return id;
}
actions.lang = () => {
  state.lang = state.lang === 'en' ? 'ta' : 'en';
  refresh();
};
actions.product = val => selectProduct(Number(val));
actions.cancelAuth = () => {
  state.saveAfter = false;
  go(state.authFrom || 'H1');
};
function render(focus = true) {
  const requested = location.hash.slice(1) || 'H1',
    id = safeView(requested);
  if (id !== requested) {
    history.replaceState(null, '', '#' + id);
  }
  if (screen !== id) {
    notice = '';
    clearTimeout(busyTimer);
    if (!['S4', 'S5', 'S6'].includes(id)) state.retryOrder = false;
    if (id !== 'N6') state.n6Confirm = '';
  }
  screen = id;
  save();
  document.documentElement.lang = state.lang;
  const m = modules[group()],
    title = names[id];
  document.title = title + ' · Astro Wisdom';
  document.getElementById('mast').innerHTML = `<div class="mast"><a href="#H1" class="brand"><span class="sigil">✧</span>Astro Wisdom</a><nav class="nav" aria-label="Main navigation">${link('H1', t('Explore', 'ஆராய்க'), id === 'H1' ? 'active' : '')}${link('pricing', t('Pricing', 'கட்டணத் திட்டங்கள்'), id === 'pricing' ? 'active' : '')}${link('wireframes', t('Wireframes', 'வயர்ஃப்ரேம்கள்'), id === 'wireframes' ? 'active' : '')}${state.signed ? link('H3', t('My profile', 'என் சுயவிவரம்'), id === 'H3' ? 'active' : '') : link('H2', t('Sign in', 'உள்நுழை'), id === 'H2' ? 'active' : '')}${act('lang', state.lang === 'en' ? 'தமிழ்' : 'English', '', 'lang')}</nav></div>`;
  if (id === 'H1' || id === 'pricing' || id === 'wireframes') {
    main.innerHTML = pages[id]();
  } else {
    const titleText = typeof translatedTitles !== 'undefined' && state.lang === 'ta' ? translatedTitles[id] || title : title;
    const status = group() === 'C' ? tag(t('Browser calculation', 'உலாவி கணக்கீடு'), 'local') : tag(t('Demo flow', 'மாதிரி நடைமுறை'));
    main.innerHTML = `<div class="crumb">${link('H1', t('Explore', 'ஆராய்க'), '')}${m ? ' / ' + esc(t(m.title, m.ta)) : ''} / ${id}</div><div class="tagrow">${status}${group() === 'S' ? tag('Shop subdomain preview', 'shop') : ''}</div><h1 class="title">${esc(titleText)}</h1><div class="layout"><section class="panel">${notice ? info(esc(notice)) : ''}${pages[id]()}</section><aside class="aside">${decisionNote(id)}<strong>About this walkthrough</strong><p>Use fictional details. Accounts, records, provider calls and payments are simulated in this browser tab. Calculator answers run locally.</p>${link('wireframes', 'All walkthroughs', 'smallbtn')}</aside></div>`;
  }
  if (focus) {
    main.focus({
      preventScroll: true
    });
    window.scrollTo(0, 0);
  }
}
