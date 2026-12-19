/* Buget: pregătiri, trei conturi, borcane în savings și ținta de 10.000 €.
   Toate datele stau doar pe telefon (localStorage). Nimic nu pleacă pe internet. */

const KEY = 'buget-v1';
const $ = s => document.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
const sum = a => a.reduce((s, x) => s + (+x || 0), 0);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- date ---------- */
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const today = () => ymd(new Date());
const weekStart = s => { const d = parse(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ymd(d); };
const monthOf = s => s.slice(0, 7);
const ZILE = ['Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă', 'Duminică'];
const LUNI = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
const dShort = s => { const d = parse(s); return `${d.getDate()} ${LUNI[d.getMonth()].slice(0, 3)}`; };
const dLong = s => { const d = parse(s); return `${ZILE[(d.getDay() + 6) % 7]}, ${d.getDate()} ${LUNI[d.getMonth()]}`; };
const mName = m => { const [y, mo] = m.split('-').map(Number); return `${LUNI[mo - 1]} ${y}`; };
const addMonths = (m, n) => { const [y, mo] = m.split('-').map(Number); const d = new Date(y, mo - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const weekLabel = ws => { const we = addDays(ws, 6); const a = parse(ws), b = parse(we); return a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${LUNI[b.getMonth()]}` : `${dShort(ws)} – ${dShort(we)}`; };
const mondaysIn = m => { const out = []; let d = parse(m + '-01'); while (monthOf(ymd(d)) === m) { if (d.getDay() === 1) out.push(ymd(d)); d.setDate(d.getDate() + 1); } return out; };
const lastFriday = m => { const [y, mo] = m.split('-').map(Number); const d = new Date(y, mo, 0); while (d.getDay() !== 5) d.setDate(d.getDate() - 1); return ymd(d); };

/* ---------- format ---------- */
const fmt = (v, d = 0) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('ro-RO', { minimumFractionDigits: d, maximumFractionDigits: d });
const lei = (v, d = 0) => `${fmt(v, d)} lei`;
const eur = (v, d = 0) => `${fmt(v, d)} €`;
const r10 = v => Math.ceil(v / 10) * 10;

/* ---------- culori ---------- */
const PAL = ['#6C5CE7', '#FF8A65', '#12B5A0', '#FFB938', '#E86BA8', '#4F9DF7', '#8BC34A', '#B07CF0', '#F26B6B', '#26A69A'];
const ACC = { prep: '#7D62EA', daily: '#FF8A65', sav: '#16B3A3', xtb: '#4F9DF7', tv: '#FFB938' };

/* ---------- categorii ---------- */
const CATS = [
  { id: 'oras', n: 'Mâncare în oraș', c: '#FF8A65' },
  { id: 'livrari', n: 'Livrări', c: '#F26B6B' },
  { id: 'curse', n: 'Uber / Bolt', c: '#FFB938' },
  { id: 'transport', n: 'Transport public', c: '#8BC34A' },
  { id: 'iesiri', n: 'Ieșiri & prieteni', c: '#B07CF0' },
  { id: 'haine', n: 'Haine & cumpărături', c: '#E86BA8' },
  { id: 'ingrijire', n: 'Sănătate & îngrijire', c: '#26A69A' },
  { id: 'super', n: 'Supermarket', c: '#4F9DF7' },
  { id: 'cadouri', n: 'Cadouri', c: '#6C5CE7' },
  { id: 'calatorii', n: 'Călătorii', c: '#12B5A0' },
  { id: 'facturi', n: 'Chirie & facturi', c: '#8E8AA0' },
  { id: 'altele', n: 'Altele', c: '#A29CB3' },
];
const cat = id => CATS.find(c => c.id === id) || CATS[CATS.length - 1];

/* ---------- icoane ---------- */
const I = {
  left: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  right: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>',
  rec: '<svg viewBox="0 0 24 24"><path d="M6 3.5h12v17l-2.5-1.6L13 20.5l-2.5-1.6-2 1.6L6 18.9z"/><path d="M9 8.5h6M9 12h6M9 15.5h3.5"/></svg>',
  jar: '<svg viewBox="0 0 24 24"><path d="M8 3.5h8M7.5 6.5h9"/><path d="M7.5 6.5C5.5 8 5 9.5 5 12v6a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18v-6c0-2.5-.5-4-2.5-5.5"/><path d="M5 13h14"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  card: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18"/></svg>',
  trend: '<svg viewBox="0 0 24 24"><path d="M4 16l5-5 4 4 7-7"/><path d="M15 8h5v5"/></svg>',
  bill: '<svg viewBox="0 0 24 24"><path d="M4 11.5 12 5l8 6.5"/><path d="M6 10v9h12v-9"/></svg>',
};

/* ---------- stare ---------- */
const DEFAULT = () => ({
  v: 1,
  settings: {
    theme: 'auto', planStart: '2027-01-04', rate: 5.35, goalEur: 10000, dad: 2500, pluxee: 800, restPot: 'extra', model: 2,
    plan: { spend: 300, xtb: 400, tv: 100 },
    acc: { prep: 'Pregătiri', daily: 'Zi cu zi', sav: 'Savings' },
  },
  pots: [
    { id: 'extra', name: 'Extra', monthly: 0, target: '', start: 0, color: '#12B5A0', locked: false },
    { id: 'tradeville', kind: 'tv', name: 'Tradeville (BET-TR)', monthly: 0, target: '', start: 0, color: '#FFB938', locked: false },
  ], goals: [], students: [], sessions: [], expenses: [], bills: [], billAmt: {}, billPaid: {},
  assets: [], moves: {}, cmoves: {}, adj: [], startedAt: '',
});
let S = load();
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v) return normalize(s); } catch (e) { }
  return null;
}
function normalize(s) {
  const d = DEFAULT();
  const o = Object.assign(d, s);
  o.settings = Object.assign(DEFAULT().settings, s.settings || {});
  o.settings.plan = Object.assign(DEFAULT().settings.plan, (s.settings || {}).plan || {});
  o.settings.acc = Object.assign(DEFAULT().settings.acc, (s.settings || {}).acc || {});
  if (((s.settings || {}).model || 1) < 2) migrate2(o);
  return o;
}
/* planul 2: cardul de pregătiri se golește luni (cheltuit, XTB, Tradeville în Savings), cash-ul se împarte la început de lună.
   Borcanele Vacanțe, Neprevăzute și Vara se adună în Extra, cu bani, obiective și istoric cu tot. */
function migrate2(o) {
  const has = id => o.pots.find(p => p.id === id);
  let ex = has('extra');
  if (!ex) { const c = has('calatorii'); ex = { id: 'extra', name: 'Extra', monthly: 0, target: '', start: 0, color: c ? c.color : '#12B5A0', locked: false }; o.pots.push(ex); }
  ['calatorii', 'neprevazute', 'vara'].forEach(id => {
    const p = has(id); if (!p) return; const k = 'pot:' + id;
    ex.start = (+ex.start || 0) + (+p.start || 0);
    o.goals.forEach(g => { if (g.pot === id) g.pot = 'extra'; });
    o.expenses.forEach(e => { if (e.src === k) e.src = 'pot:extra'; });
    o.adj.forEach(a => { if (a.pot === id) a.pot = 'extra'; });
    Object.values(o.moves).forEach(m => {
      const x = m[k]; if (!x) return; delete m[k]; if (!x.done) return;
      const y = m['pot:extra']; m['pot:extra'] = { a: (y && y.done ? +y.a || 0 : 0) + (+x.a || 0), done: true };
    });
    o.pots.splice(o.pots.indexOf(p), 1);
  });
  o.pots.forEach(p => { if (p.monthly == null) p.monthly = p.locked || p.id === 'extra' ? 0 : (+p.weekly || 0) * 4; delete p.weekly; });
  if (!o.pots.some(p => p.kind === 'tv')) o.pots.push({ id: 'tradeville', kind: 'tv', name: 'Tradeville (BET-TR)', monthly: 0, target: '', start: 0, color: '#FFB938', locked: false });
  const rank = p => p.locked ? 0 : p.kind === 'tv' ? 3 : p.id === 'extra' ? 2 : 1;
  o.pots.sort((a, b) => rank(a) - rank(b));
  o.cmoves = o.cmoves || {};
  o.settings.restPot = 'extra'; o.settings.model = 2; delete o.settings.bills;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Nu s-a putut salva'); } }

/* ---------- ui state ---------- */
const UI = { tab: ['acasa','pregatiri','cheltuieli','economii','setari'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'acasa', week: weekStart(today()), month: monthOf(today()), expView: 'sapt' };

/* ============================================================
   Calcule
   ============================================================ */
const R = () => S.settings.rate || 5.35;
const myPart = e => e.share != null && e.share !== '' ? +e.share : +e.amount;

function sesEnd(s) { const [h, m] = (s.time || '23:59').split(':').map(Number); const d = parse(s.date); d.setHours(h, m + (+s.dur || 60)); return d; }
function status(s) { if (s.status === 'cancelled') return 'cancelled'; if (s.status === 'done') return 'done'; return sesEnd(s) < new Date() ? 'done' : 'planned'; }

function billAmount(b, m) { const k = m + ':' + b.id; return S.billAmt[k] != null ? +S.billAmt[k] : +b.amount; }
function billsMonth(m) { return sum(S.bills.map(b => billAmount(b, m))); }
function billsGap(m) { return Math.max(0, billsMonth(m) - S.settings.dad); }

function weekSessions(ws) { const we = addDays(ws, 6); return S.sessions.filter(s => s.date >= ws && s.date <= we); }
function weekIncome(ws) {
  const ss = weekSessions(ws).filter(s => status(s) !== 'cancelled');
  return { all: sum(ss.map(s => s.price)), card: sum(ss.filter(s => s.method !== 'cash').map(s => s.price)), cash: sum(ss.filter(s => s.method === 'cash').map(s => s.price)), done: sum(ss.filter(s => status(s) === 'done').map(s => s.price)), paid: sum(ss.filter(s => s.paid).map(s => s.price)), unpaid: sum(ss.filter(s => status(s) === 'done' && !s.paid).map(s => s.price)), n: ss.length };
}

/* luni se golește cardul de pregătiri: cheltuit, XTB, Tradeville (în Savings); ce trece peste merge în Extra */
const restPot = () => S.pots.find(x => x.id === S.settings.restPot && !x.locked && x.kind !== 'tv') || S.pots.find(x => !x.locked && x.kind !== 'tv');
const tvPot = () => S.pots.find(x => x.kind === 'tv');
function split(ws) {
  const p = S.settings.plan, A = S.settings.acc, inc = weekIncome(ws).card;
  const base = [
    { k: 'spend', n: 'Bani de cheltuit', to: A.daily, a: p.spend, c: ACC.daily, ic: I.card },
    { k: 'xtb', n: 'XTB, pie', to: 'XTB', a: p.xtb, c: ACC.xtb, ic: I.trend },
    { k: 'tv', n: 'Tradeville, BET-TR', to: `${A.sav}, borcanul Tradeville`, a: p.tv, c: ACC.tv, ic: I.jar },
  ];
  let left = inc - sum(base.map(b => b.a));
  const pots = [], rp = restPot();
  if (rp) pots.push({ k: 'pot:' + rp.id, pot: rp, n: rp.name, a: Math.max(0, left), plan: 0 });
  return { inc, base, pots, short: left < 0 ? -left : 0, savTotal: p.tv + Math.max(0, left) };
}
/* la început de lună: cash-ul lunii trecute plătește diferența la facturi, apoi borcanele cu sumă pe lună, restul în Extra */
function cashOf(m) { return sum(S.sessions.filter(s => s.method === 'cash' && monthOf(s.date) === m && status(s) !== 'cancelled').map(s => +s.price || 0)); }
function cashSplit(m) {
  const from = addMonths(m, -1), cash = cashOf(from), gap = billsGap(m), rp = restPot();
  const rows = [{ k: 'bills', n: 'Diferența la facturi', to: `Facturile din ${LUNI[+m.slice(5) - 1]}`, a: Math.min(gap, cash), plan: gap, c: '#8E8AA0', ic: I.bill }];
  let left = cash - rows[0].a;
  S.pots.filter(x => !x.locked && x.kind !== 'tv' && x !== rp && +x.monthly > 0).forEach(pt => { const a = Math.min(+pt.monthly, left); rows.push({ k: 'pot:' + pt.id, pot: pt, n: pt.name, a, plan: +pt.monthly }); left -= a; });
  if (rp) rows.push({ k: 'pot:' + rp.id, pot: rp, n: rp.name, a: left, plan: 0 });
  return { from, cash, rows, short: Math.max(0, gap - cash), savTotal: sum(rows.filter(r => r.pot).map(r => r.a)) };
}
function cmv(m, k) { return ((S.cmoves || {})[m] || {})[k]; }
function setCmv(m, k, val) { S.cmoves = S.cmoves || {}; S.cmoves[m] = S.cmoves[m] || {}; S.cmoves[m][k] = val; }
const PS = () => weekStart(S.settings.planStart || '2000-01-03');
const planOn = ws => ws >= PS();
const curPlanWeek = () => { const w = weekStart(today()); return w < PS() ? PS() : w; };
function mv(ws, k) { return (S.moves[ws] || {})[k]; }
function setMv(ws, k, val) { S.moves[ws] = S.moves[ws] || {}; if (val == null) delete S.moves[ws][k]; else S.moves[ws][k] = val; }

/* soldul unui borcan */
function potBalance(pt) {
  let b = +pt.start || 0;
  const add = (store, key) => Object.values(store || {}).forEach(m => { const x = m[key]; if (x && x.done) b += +x.a || 0; });
  add(S.moves, 'pot:' + pt.id); add(S.cmoves, 'pot:' + pt.id); if (pt.kind === 'tv') add(S.moves, 'tv');
  S.expenses.forEach(e => { if (e.src === 'pot:' + pt.id) b -= myPart(e); });
  S.adj.forEach(a => { if (a.pot === pt.id) b += +a.a || 0; });
  return b;
}
function savTotal() { return sum(S.pots.map(potBalance)); }

/* obiectivele unui borcan: banii se împart pe rând, de la cel mai apropiat */
function potGoals(pt) {
  let bal = Math.max(0, potBalance(pt));
  return S.goals.filter(g => g.pot === pt.id).sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999')).map(g => {
    const have = Math.min(bal, +g.amount); bal -= have;
    const left = Math.max(0, g.amount - have);
    const weeks = g.date ? Math.max(0, Math.ceil((parse(g.date) - parse(today())) / 6048e5)) : 0;
    return { ...g, have, left, pct: g.amount ? have / g.amount : 0, perWeek: weeks ? left / weeks : left, weeks };
  });
}

/* active: investițiile cresc automat cu ce ai bifat ca mutat după ultima actualizare */
function assetValue(a) {
  let v = +a.value || 0;
  if (a.link === 'tv') S.adj.forEach(x => { if (x.buy && x.date > (a.since || a.updated || '')) v += -x.a; });
  if (a.link === 'xtb') {
    Object.entries(S.moves).forEach(([ws, m]) => { const x = m[a.link]; if (x && x.done && addDays(ws, 6) >= (a.updated || '')) { const l = +x.a || 0; v += a.cur === 'EUR' ? l * 0.995 / R() : l; } });
  }
  return v;
}
const toLei = (v, cur) => cur === 'EUR' ? v * R() : v;
function netWorth() {
  const inv = sum(S.assets.map(a => toLei(assetValue(a), a.cur)));
  return { lei: inv + savTotal(), inv, sav: savTotal() };
}

/* ============================================================
   Randare
   ============================================================ */
function render() {
  document.documentElement.dataset.theme = S && S.settings.theme !== 'auto' ? S.settings.theme : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  if (!S) { $('#tabbar').style.display = 'none'; $('#fab').style.display = 'none'; $('#view').innerHTML = welcome(); return; }
  $('#tabbar').style.display = '';
  document.querySelectorAll("#tabbar button").forEach(b => b.classList.toggle("on", b.dataset.v === UI.tab));
  const fabTabs = { acasa: 'exp', cheltuieli: 'exp', pregatiri: 'ses' };
  $('#fab').style.display = fabTabs[UI.tab] ? '' : 'none';
  $('#fab').dataset.act = fabTabs[UI.tab] === 'ses' ? 'addSes' : 'addExp';
  const v = { acasa: home, pregatiri: prep, cheltuieli: expenses, economii: savings, setari: settings }[UI.tab]();
  $('#view').innerHTML = v;
  if (UI.tab === 'acasa') initDots();
}

function welcome() {
  return `<div class="welcome">
    <img class="logo" src="icons/icon-192.png" alt="">
    <h1>Buget</h1>
    <p class="sub" style="max-width:340px;margin:8px auto 26px">Banii din pregătiri, împărțiți săptămânal pe cele trei conturi. Datele rămân doar pe telefonul tău.</p>
    <label class="btn grad" style="display:block;max-width:340px;margin:0 auto">Importă fișierul de date<input type="file" accept=".json,application/json" data-chg="import" hidden></label>
    <button class="btn sec" style="max-width:340px;margin:10px auto 0;display:block" data-act="startEmpty">Începe fără date</button>
  </div>`;
}

function wnav(label, sub, prev, next) {
  return `<div class="wnav"><button class="ibtn" data-act="${prev}" aria-label="Înapoi">${I.left}</button><div class="lbl">${label}${sub ? `<small>${sub}</small>` : ''}</div><button class="ibtn" data-act="${next}" aria-label="Înainte">${I.right}</button></div>`;
}
const weekSub = ws => ws === weekStart(today()) ? 'săptămâna asta' : ws < weekStart(today()) ? 'trecută' : 'viitoare';

function donut(parts, size = 132, th = 20, center = '') {
  const tot = sum(parts.map(p => Math.max(0, p.v))) || 1, r = (size - th) / 2, c = size / 2;
  const live = parts.filter(p => p.v > 0);
  let a = -Math.PI / 2, out = `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--soft)" stroke-width="${th}"/>`;
  if (live.length === 1) out += `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${live[0].c}" stroke-width="${th}"/>`;
  else live.forEach(p => {
    const ang = p.v / tot * Math.PI * 2, g = 0.035, a1 = a + g / 2, a2 = a + ang - g / 2;
    if (a2 > a1) out += `<path d="M${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)} A${r} ${r} 0 ${a2 - a1 > Math.PI ? 1 : 0} 1 ${c + r * Math.cos(a2)} ${c + r * Math.sin(a2)}" stroke="${p.c}" stroke-width="${th}" fill="none" stroke-linecap="round"/>`;
    a += ang;
  });
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img">${out}${center}</svg>`;
}
function ring(pct, size = 64, th = 7, col = '#fff', bg = 'rgba(255,255,255,.22)') {
  const r = (size - th) / 2, c = size / 2, L = 2 * Math.PI * r, p = clamp(pct, 0, 1);
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${bg}" stroke-width="${th}"/>${p > 0.005 ? `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${col}" stroke-width="${th}" stroke-linecap="round" stroke-dasharray="${L * p} ${L}" transform="rotate(-90 ${c} ${c})"/>` : ''}<text x="50%" y="53%" text-anchor="middle" dominant-baseline="middle" fill="${col}" font-size="${size * .24}" font-weight="800" font-family="ui-rounded,-apple-system,sans-serif">${Math.round(p * 100)}%</text></svg>`;
}

/* ---------- Acasă ---------- */
function weekSpent(ws) { const we = addDays(ws, 6); return sum(S.expenses.filter(e => e.date >= ws && e.date <= we && e.src === 'daily').map(myPart)); }

function home() {
  const ws = UI.week, inc = weekIncome(ws), sp = split(ws), A = S.settings.acc, p = S.settings.plan;
  const spent = weekSpent(ws), left = p.spend - spent;
  const isNow = ws === weekStart(today());
  const dayIdx = isNow ? (new Date().getDay() + 6) % 7 : ws < weekStart(today()) ? 6 : 0;
  const pace = p.spend * (dayIdx + 1) / 7;
  const st = spent > p.spend ? ['b', 'Peste buget'] : spent > pace + 20 ? ['w', 'Cheltui prea repede'] : ['g', 'În grafic'];
  const daysLeft = 7 - dayIdx;
  const moved = sum([...sp.base, ...sp.pots].map(x => { const m = mv(ws, x.k); return m && m.done ? +m.a : 0; }));
  const short = { spend: 'Cheltuit', xtb: 'XTB', tv: 'Tradeville' };
  const pie = [...sp.base.map(x => ({ n: short[x.k], v: +x.a || 0, c: x.c })), ...sp.pots.map(x => ({ n: x.n, v: x.a, c: x.pot.color }))];
  const mo = monthOf(ws), cs = cashSplit(mo), cashNow = cashOf(mo), cmoved = sum(cs.rows.map(x => { const m = cmv(mo, x.k); return m && m.done ? +m.a : 0; }));
  const sav = savTotal(), nw = netWorth(), goalLei = S.settings.goalEur * R(), gp = nw.lei / goalLei;

  const accs = `<div class="accs" id="accs">
    <button class="acc prep" data-act="tab" data-v="pregatiri"><div class="k"><span>${esc(A.prep)}</span><span>${inc.n} ședințe</span></div>
      <div class="accrow"><div><div class="v">${lei(inc.card)}</div><div class="d">pe card${inc.cash ? `, plus ${lei(inc.cash)} cash` : ''}</div><div class="d">${inc.paid ? `${lei(inc.paid)} încasați` : 'Nimic încasat încă'}${inc.unpaid ? `, ${lei(inc.unpaid)} de încasat` : ''}</div></div>
      ${inc.card && planOn(ws) ? `<div class="accpie">${donut(pie, 70, 13)}</div>` : ''}</div>
      ${inc.card && planOn(ws) ? `<div class="acclg">${pie.filter(x => x.v > 0).map(x => `<span><i style="background:${x.c}"></i>${x.n} ${fmt(x.v)}</span>`).join('')}</div>` : ''}
      <div class="mini"><span style="width:${inc.card ? clamp(moved / inc.card, 0, 1) * 100 : 0}%"></span></div><div class="d">${lei(moved)} mutați luni din ${lei(inc.card)}</div></button>
    <button class="acc daily" data-act="tab" data-v="cheltuieli"><div class="k"><span>${esc(A.daily)}</span><span>din ${lei(p.spend)}</span></div>
      ${planOn(ws) ? `<div class="v">${left >= 0 ? lei(left) : '−' + lei(-left)}</div><div class="d">${left >= 0 ? `rămași de cheltuit, ~${lei(left / daysLeft)} pe zi` : 'ai trecut peste bugetul săptămânii'}</div>` : `<div class="v">${lei(spent)}</div><div class="d">cheltuiți săptămâna asta. Bugetul de ${lei(p.spend)} pornește pe ${dShort(PS())}.</div>`}
      <div class="mini"><span style="width:${clamp(spent / p.spend, 0, 1) * 100}%"></span></div><div class="d">${lei(spent)} cheltuiți</div></button>
    <button class="acc sav" data-act="tab" data-v="economii"><div class="k"><span>${esc(A.sav)}</span><span>${S.pots.length} borcane</span></div>
      <div class="v">${lei(sav)}</div><div class="d">${!planOn(ws) ? `Primele borcane se umplu din săptămâna ${weekLabel(PS())}` : `+${lei(sp.savTotal)} luni din card${cs.savTotal ? `, +${lei(cs.savTotal)} din cash luna asta` : ''}`}</div>
      <div class="mini">${S.pots.map((pt, i) => '').join('')}<span style="width:${clamp(sav / Math.max(1, sum(S.pots.map(x => Math.max(+x.target || 0, potBalance(x))))), 0, 1) * 100}%"></span></div><div class="d">din obiectivele borcanelor</div></button>
  </div><div class="dots" id="dots"><i></i><i></i><i></i></div>`;

  const rows = [...sp.base, ...sp.pots.filter(x => x.a > 0 || mv(ws, x.k))].map(x => flowRow(x, mv(ws, x.k), `data-k="${x.k}"`, 'editMove', 'toggleMove')).join('');
  const crows = cs.rows.filter(x => x.a > 0 || x.plan > 0 || cmv(mo, x.k)).map(x => flowRow(x, cmv(mo, x.k), `data-k="${x.k}" data-m="${mo}"`, 'editCMove', 'toggleCMove')).join('');
  const tvMonth = monthOf(ws), lf = lastFriday(tvMonth), tvBuy = lf >= ws && lf <= addDays(ws, 6), tp = tvPot();
  const L = m => LUNI[+m.slice(5) - 1];

  const upcoming = S.goals.filter(g => g.date && g.date >= today()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 2).map(g => {
    const pt = S.pots.find(x => x.id === g.pot); const gg = pt ? potGoals(pt).find(x => x.id === g.id) : null; if (!gg) return '';
    return `<div class="goal"><div style="flex:none">${ring(gg.pct, 48, 6, pt.color, 'var(--soft)')}</div><div class="grow"><div class="gt">${esc(g.name)}</div><div class="gs">${dShort(g.date)}. ${gg.left > 0 ? `Mai ai de strâns ${lei(gg.left)}` : 'Strâns tot'}</div></div><div class="amt">${lei(g.amount)}</div></div>`;
  }).join('');

  return `<div class="top"><div><p class="hello">${dLong(today())}</p><h1>Banii tăi</h1></div></div>
  ${accs}
  ${wnav(weekLabel(ws), weekSub(ws), 'wPrev', 'wNext')}
  ${!planOn(ws) ? `<div class="card"><h3>Planul pornește luni, ${dShort(PS())}</h3><div class="small muted">Până atunci nu ai nimic de mutat și nu se umple niciun borcan. Poți nota deja ședințele și cheltuielile.</div><button class="btn sec" style="margin-top:12px" data-act="goPlan">Vezi săptămâna ${weekLabel(PS())}</button></div>` : `<div class="card">
    <div class="row between" style="margin-bottom:4px"><h3 style="margin:0">Luni golești cardul</h3><span class="pill p">${lei(inc.card)}</span></div>
    <div class="small muted">Banii intrați pe ${esc(A.prep)} săptămâna asta îi muți luni, ${dShort(addDays(ws, 7))}. În borcane intră doar ce bifezi ca mutat. Atinge o sumă ca s-o schimbi.</div>
    ${!inc.n && moved ? `<div class="note w">Ai bifat transferuri de ${lei(moved)}, dar săptămâna asta nu mai are ședințe. Debifează ce n-ai mutat de fapt.</div>` : ''}
    <div class="flow" style="margin-top:6px">${inc.n || moved ? rows : `<div class="empty">Nu ai ședințe trecute săptămâna asta.<br><button class="btn sm" style="margin-top:12px" data-act="tab" data-v="pregatiri">Adaugă ședințe</button></div>`}</div>
    ${sp.short && inc.n ? `<div class="note b">Pe card lipsesc <b>${lei(sp.short)}</b> săptămâna asta. Pune mai puțin la XTB, nu lua din borcane.</div>` : ''}
    ${tvBuy && tp ? `<div class="note w">Vineri, ${dShort(lf)}, cumperi BET-TR cu banii din borcanul Tradeville (${lei(potBalance(tp))} acum). <button class="btn sm" style="margin-top:8px" data-act="addBuy">Am cumpărat</button></div>` : ''}
  </div>
  <div class="card">
    <div class="row between" style="margin-bottom:4px"><h3 style="margin:0">Cash-ul din ${L(cs.from)}</h3><span class="pill p">${lei(cs.cash)}</span></div>
    <div class="small muted">La început de ${L(mo)} plătești din el diferența la facturi, apoi umpli borcanele. Bifează ce ai făcut.</div>
    <div class="flow" style="margin-top:6px">${crows}</div>
    ${cs.short ? `<div class="note b">Cash-ul nu ajunge la facturi: lipsesc <b>${lei(cs.short)}</b>. Ia-i din Extra.</div>` : ''}
    <div class="small muted" style="margin-top:8px">În plicul din ${L(mo)} se strâng ${lei(cashNow)} cash din ședințe. Îi împarți la începutul lui ${L(addMonths(mo, 1))}.</div>
  </div>
  <div class="card">
    <div class="row between"><h3 style="margin:0">Bugetul de cheltuit</h3><span class="pill ${st[0]}"><i></i>${st[1]}</span></div>
    <div class="row between" style="margin:12px 0 8px"><div><span class="big">${lei(spent)}</span> <span class="muted">din ${lei(p.spend)}</span></div></div>
    <div class="bar"><span style="width:${clamp(spent / p.spend, 0, 1) * 100}%;background:${st[0] === 'g' ? 'var(--good)' : st[0] === 'w' ? 'var(--warn)' : 'var(--bad)'}"></span>${isNow ? `<i class="mark" style="left:${pace / p.spend * 100}%"></i>` : ''}</div>
    <div class="small muted" style="margin-top:8px">${isNow ? `Linia arată cât ar fi normal să fi cheltuit până azi (${lei(pace)}).` : ''}</div>
  </div>`}
  <button class="goalhero" style="border:0;width:100%;text-align:left" data-act="tab" data-v="economii">
    <div class="ring">${ring(gp, 74, 8)}</div>
    <div class="l">Ținta de ${eur(S.settings.goalEur)}</div>
    <div class="v">${eur(nw.lei / R())}</div>
    <div class="d">Mai ai ${eur(Math.max(0, S.settings.goalEur - nw.lei / R()))}. ${projection()}</div>
  </button>
  ${upcoming ? `<h2>Urmează</h2><div class="card">${upcoming}</div>` : ''}`;
}
function flowRow(x, m, attrs, edit, toggle) {
  const done = m && m.done, a = done ? +m.a : x.a, A = S.settings.acc;
  const col = x.pot ? x.pot.color : x.c, to = x.pot ? `${esc(A.sav)}, borcanul ${esc(x.pot.name)}` : esc(x.to);
  return `<div class="frow"><div class="ico" style="background:${col}">${x.pot ? I.jar : x.ic}</div>
    <button class="grow" style="border:0;background:none;text-align:left;padding:0" data-act="${edit}" ${attrs}><div class="t">${esc(x.n)}</div><div class="s">${to}${x.plan && x.a < x.plan ? `, plan ${lei(x.plan)}` : ''}</div></button>
    <div class="amt" style="${done ? 'color:var(--good)' : ''}">${lei(a)}</div>
    <button class="chk ${done ? 'on' : ''}" data-act="${toggle}" ${attrs} aria-label="Mutat">${I.check}</button></div>`;
}
function initDots() {
  const el = $('#accs'); if (!el) return; const dots = [...document.querySelectorAll('#dots i')];
  const upd = () => { const i = Math.round(el.scrollLeft / (el.scrollWidth - el.clientWidth || 1) * 2); dots.forEach((d, j) => d.style.background = j === i ? 'var(--primary)' : ''); };
  el.addEventListener('scroll', upd, { passive: true }); upd();
}
function projection() {
  const nw = netWorth(), need = S.settings.goalEur * R() - nw.lei; if (need <= 0) return 'Ai atins ținta!';
  const recent = []; let w = weekStart(today()); for (let i = 0; i < 6; i++) { w = addDays(w, -7); const x = weekIncome(w).all; if (x) recent.push(x); }
  const avgInc = recent.length ? sum(recent) / recent.length : 1170;
  const p = S.settings.plan, inv = p.xtb + p.tv, sav = Math.max(0, avgInc - p.spend - inv - billsGap(monthOf(curPlanWeek())) * 12 / 52);
  const wk = Math.ceil(need / (inv + sav)), d = addDays(curPlanWeek(), wk * 7);
  return `În ritmul ăsta ajungi pe la ${dShort(d)} ${parse(d).getFullYear()}.`;
}

/* ---------- Pregătiri ---------- */
function prep() {
  const ws = UI.week, inc = weekIncome(ws), ss = weekSessions(ws);
  const days = [0, 1, 2, 3, 4, 5, 6].map(i => {
    const d = addDays(ws, i), list = ss.filter(s => s.date === d).sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    if (!list.length) return '';
    return `<div class="dayhead ${d === today() ? 'today' : ''}"><span>${dLong(d)}</span><span>${lei(sum(list.filter(s => status(s) !== 'cancelled').map(s => s.price)))}</span></div><div class="list">${list.map(sesRow).join('')}</div>`;
  }).join('');
  const prevHas = weekSessions(addDays(ws, -7)).length;
  const studs = S.students.filter(s => s.active !== false);
  return `<div class="top"><div><p class="hello">${esc(S.settings.acc.prep)}</p><h1>Pregătiri</h1></div></div>
  ${wnav(weekLabel(ws), weekSub(ws), 'wPrev', 'wNext')}
  <div class="tiles">
    <div class="tile"><div class="l">Venit săptămâna asta</div><div class="v" style="color:${ACC.prep}">${lei(inc.all)}</div><div class="n">${lei(inc.card)} card, ${lei(inc.cash)} cash</div></div>
    <div class="tile"><div class="l">De încasat</div><div class="v ${inc.unpaid ? 'warn' : ''}">${lei(inc.unpaid)}</div><div class="n">${lei(inc.paid)} încasați</div></div>
  </div>
  ${days || `<div class="card empty">Nicio ședință în săptămâna asta.${prevHas ? '' : '<br>Apasă + ca s-o adaugi pe prima.'}</div>`}
  ${prevHas ? `<button class="btn sec" data-act="copyWeek" style="margin-top:6px">Copiază ședințele de săptămâna trecută</button>` : ''}
  <h2>Elevii mei <button class="act" data-act="addStudent">Adaugă</button></h2>
  <div class="list">${studs.length ? studs.map((s, i) => `<button class="li" data-act="editStudent" data-id="${s.id}"><div class="av" style="background:${s.color || PAL[i % PAL.length]}">${esc(s.name[0] || '?')}</div><div class="grow"><div class="t">${esc(s.name)}</div><div class="s">${s.time ? s.time + ', ' : ''}${s.dur || 60} min, ${s.method === 'cash' ? 'cash' : 'card'}${s.grade ? `, clasa a ${esc(s.grade)}-a` : ''}</div></div><div class="amt">${lei(s.price)}</div></button>`).join('') : '<div class="empty">Adaugă elevii, ca să-i alegi din listă când pui o ședință.</div>'}</div>
  ${S.students.some(s => s.active === false) ? `<div class="small muted" style="margin:0 6px">${S.students.filter(s => s.active === false).map(s => esc(s.name)).join(', ')} nu mai vin. Îi găsești în Setări.</div>` : ''}`;
}
function sesRow(s) {
  const st = status(s), stu = S.students.find(x => x.id === s.student) || { name: s.name || '?' };
  const idx = S.students.indexOf(stu);
  const pill = st === 'cancelled' ? '<span class="pill">Anulată</span>' : s.paid ? '<span class="pill g">Încasat</span>' : st === 'done' ? `<span class="pill w">${s.method === 'cash' ? 'Cash' : 'Card'}: de încasat</span>` : `<span class="pill">${s.method === 'cash' ? 'Cash' : 'Card'}</span>`;
  return `<button class="li ${st === 'cancelled' ? 'cancel' : ''}" data-act="editSes" data-id="${s.id}"><div class="time">${s.time || '–'}</div><div class="av" style="background:${stu.color || PAL[(idx < 0 ? 0 : idx) % PAL.length]};width:30px;height:30px;font-size:12px">${esc((stu.name || '?')[0])}</div><div class="grow"><div class="t">${esc(stu.name)}</div><div class="s">${s.dur || 60} min</div></div><div class="right"><div class="amt">${lei(s.price)}</div><div style="margin-top:3px">${pill}</div></div></button>`;
}

/* ---------- Cheltuieli ---------- */
function expenses() {
  const v = UI.expView;
  let from, to, title, sub, nav;
  if (v === 'sapt') { from = UI.week; to = addDays(from, 6); title = weekLabel(from); sub = weekSub(from); nav = wnav(title, sub, 'wPrev', 'wNext'); }
  else { from = UI.month + '-01'; to = UI.month + '-31'; nav = wnav(mName(UI.month), '', 'mPrev', 'mNext'); }
  const ex = S.expenses.filter(e => e.date >= from && e.date <= to).sort((a, b) => b.date.localeCompare(a.date) || (b.t || 0) - (a.t || 0));
  const daily = ex.filter(e => e.src === 'daily'), plux = ex.filter(e => e.src === 'pluxee'), fromPots = ex.filter(e => (e.src || '').startsWith('pot:'));
  const budget = v === 'sapt' ? S.settings.plan.spend : S.settings.plan.spend * mondaysIn(UI.month).length;
  const byCat = {}; ex.filter(e => e.src !== 'bills').forEach(e => byCat[e.cat] = (byCat[e.cat] || 0) + myPart(e));
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]); const max = cats.length ? cats[0][1] : 1;
  const m = v === 'luna' ? UI.month : monthOf(from);
  const bills = S.bills.map(b => { const k = m + ':' + b.id, paid = !!S.billPaid[k]; return `<div class="frow"><div class="ico" style="background:#8E8AA0">${I.bill}</div><button class="grow" style="border:0;background:none;text-align:left;padding:0" data-act="editBillMonth" data-id="${b.id}" data-m="${m}"><div class="t">${esc(b.name)}</div><div class="s">pe ${b.day || 5} ${LUNI[+m.slice(5) - 1]}</div></button><div class="amt">${lei(billAmount(b, m))}</div><button class="chk ${paid ? 'on' : ''}" data-act="toggleBill" data-k="${k}" aria-label="Plătit">${I.check}</button></div>`; }).join('');
  const sp = sum(daily.map(myPart));
  const pluxLeft = S.settings.pluxee - sum(S.expenses.filter(e => e.src === 'pluxee' && monthOf(e.date) === m).map(myPart));
  const fundNeed = billsGap(m), fundPut = (cmv(m, 'bills') || {}).done ? +cmv(m, 'bills').a || 0 : 0;
  const billsPaid = sum(S.bills.filter(b => S.billPaid[m + ':' + b.id]).map(b => billAmount(b, m)));
  return `<div class="top"><div><p class="hello">${esc(S.settings.acc.daily)}</p><h1>Cheltuieli</h1></div></div>
  <div class="seg" style="margin-bottom:12px"><button class="${v === 'sapt' ? 'on' : ''}" data-act="expView" data-v="sapt">Săptămâna</button><button class="${v === 'luna' ? 'on' : ''}" data-act="expView" data-v="luna">Luna</button></div>
  ${nav}
  <div class="tiles">
    <div class="tile"><div class="l">Din bugetul de cheltuit</div><div class="v ${sp > budget ? 'bad' : ''}">${lei(sp)}</div><div class="n">din ${lei(budget)}</div></div>
    <div class="tile"><div class="l">Pluxee</div><div class="v">${lei(sum(plux.map(myPart)))}</div><div class="n">${pluxLeft >= 0 ? `rămași ${fmt(pluxLeft)}` : `peste cu ${fmt(-pluxLeft)}`} din ${lei(S.settings.pluxee)}, ${LUNI[+m.slice(5) - 1]}</div></div>
  </div>
  ${fromPots.length ? `<div class="card small">Din borcane: <b>${lei(sum(fromPots.map(myPart)))}</b> (${[...new Set(fromPots.map(e => potName(e.src)))].join(', ')})</div>` : ''}
  ${cats.length ? `<div class="card"><h3>Pe ce s-au dus</h3>${cats.map(([c, a]) => `<div class="cbar"><div class="tp"><span>${esc(cat(c).n)}</span><b class="num">${lei(a)}</b></div><div class="bar"><span style="width:${a / max * 100}%;background:${cat(c).c}"></span></div></div>`).join('')}</div>` : ''}
  <h2>Toate cheltuielile</h2>
  <div class="list">${ex.length ? ex.map(expRow).join('') : '<div class="empty">Nicio cheltuială aici. Apasă + ca s-o adaugi.</div>'}</div>
  ${S.bills.length ? `<h2>Facturi, ${LUNI[+m.slice(5) - 1]}</h2><div class="card"><div class="flow">${bills}</div>
    <div class="cbar" style="margin-top:12px"><div class="tp"><span>Plătite</span><b class="num">${lei(billsPaid)} din ${lei(billsMonth(m))}</b></div><div class="bar"><span style="width:${clamp(billsPaid / Math.max(1, billsMonth(m)), 0, 1) * 100}%;background:var(--good)"></span></div></div>
    <div class="cbar"><div class="tp"><span>Partea ta, pusă din cash</span><b class="num">${lei(fundPut)} din ${lei(fundNeed)}</b></div><div class="bar"><span style="width:${clamp(fundPut / Math.max(1, fundNeed), 0, 1) * 100}%;background:#8E8AA0"></span></div>
    <div class="small muted" style="margin-top:4px">${fundPut >= fundNeed ? 'Ai strâns toată partea ta pe luna asta.' : `Mai ai de pus ${lei(fundNeed - fundPut)}, din cash-ul din ${LUNI[+addMonths(m, -1).slice(5) - 1]}. Bifează „Diferența la facturi” pe Acasă.`}</div></div>
    <div class="note">Total ${lei(billsMonth(m))}. Tata dă ${lei(S.settings.dad)}, deci pui tu ${lei(billsGap(m))} din cash, la început de lună.</div></div>` : ''}`;
}
function potName(src) { const p = S.pots.find(x => 'pot:' + x.id === src); return p ? p.name : 'borcan'; }
function srcName(src) { return src === 'daily' ? S.settings.acc.daily : src === 'pluxee' ? 'Pluxee' : src === 'bills' ? 'Facturi' : potName(src); }
function expRow(e) {
  const c = cat(e.cat), shared = e.share != null && e.share !== '' && +e.share !== +e.amount;
  return `<button class="li" data-act="editExp" data-id="${e.id}"><div class="ico" style="background:${c.c};width:34px;height:34px;border-radius:11px">${esc(c.n[0])}</div><div class="grow"><div class="t ell">${esc(e.note || c.n)}</div><div class="s">${dShort(e.date)}, ${esc(srcName(e.src))}${shared ? `, din ${lei(e.amount, 2)} plătiți` : ''}</div></div><div class="amt">${lei(myPart(e), myPart(e) % 1 ? 2 : 0)}</div></button>`;
}

/* ---------- Economii & avere ---------- */
function savings() {
  const pots = S.pots.map(p => ({ p, b: potBalance(p) })), tot = sum(pots.map(x => Math.max(0, x.b)));
  const center = `<text x="50%" y="46%" text-anchor="middle" font-size="12" fill="var(--muted)" font-family="-apple-system,sans-serif">în savings</text><text x="50%" y="60%" text-anchor="middle" font-size="19" font-weight="800" fill="var(--text)" font-family="ui-rounded,-apple-system,sans-serif">${fmt(tot)}</text>`;
  const nw = netWorth(), gl = S.settings.goalEur * R();
  const assets = S.assets.map((a, i) => ({ a, v: toLei(assetValue(a), a.cur), c: a.color || PAL[(i + 5) % PAL.length] }));
  const all = [...assets.map(x => ({ n: x.a.name, v: x.v, c: x.c })), { n: S.settings.acc.sav + ' (borcane)', v: nw.sav, c: ACC.sav }];
  return `<div class="top"><div><p class="hello">${esc(S.settings.acc.sav)}</p><h1>Economii</h1></div></div>
  <div class="card">
    <div class="donutwrap">${donut(pots.map(x => ({ v: x.b, c: x.p.color })), 150, 22, center)}
      <ul class="legend">${pots.map(x => `<li><span class="dot" style="background:${x.p.color}"></span><span class="ell">${esc(x.p.name)}</span><span class="v">${fmt(x.b)}</span></li>`).join('')}</ul></div>
  </div>
  ${pots.map(({ p, b }) => potCard(p, b)).join('')}
  <button class="btn sec" data-act="addPot">Borcan nou</button>
  <h2>Ținta de ${eur(S.settings.goalEur)}</h2>
  <div class="goalhero"><div class="ring">${ring(nw.lei / gl, 74, 8)}</div><div class="l">Tot ce ai</div><div class="v">${eur(nw.lei / R())}</div><div class="d">${lei(nw.lei)}. Mai ai ${eur(Math.max(0, S.settings.goalEur - nw.lei / R()))} până la țintă. ${projection()}</div></div>
  <div class="card"><div class="donutwrap">${donut(all, 120, 18)}<ul class="legend">${all.map(x => `<li><span class="dot" style="background:${x.c}"></span><span class="ell">${esc(x.n)}</span><span class="pc">${fmt(x.v / nw.lei * 100)}%</span></li>`).join('')}</ul></div></div>
  <h2>Investiții și alte active <button class="act" data-act="addAsset">Adaugă</button></h2>
  <div class="list">${assets.map(({ a, v, c }) => { const val = assetValue(a), auto = val - (+a.value || 0); return `<button class="li" data-act="editAsset" data-id="${a.id}"><div class="dot" style="background:${c};width:12px;height:12px"></div><div class="grow"><div class="t">${esc(a.name)}</div><div class="s">${a.updated ? `actualizat ${dShort(a.updated)}` : ''}${auto > 0.5 ? `, +${a.cur === 'EUR' ? eur(auto) : lei(auto)} bifate de atunci` : ''}${a.goal ? `, țintă ${a.cur === 'EUR' ? eur(a.goal) : lei(a.goal)}` : ''}</div>${a.goal ? `<div class="bar" style="height:6px;margin-top:6px"><span style="width:${clamp(val / a.goal, 0, 1) * 100}%;background:${c}"></span></div>` : ''}</div><div class="right"><div class="amt">${a.cur === 'EUR' ? eur(val, 2) : lei(val)}</div>${a.cur === 'EUR' ? `<div class="tiny muted">${lei(v)}</div>` : ''}${a.goal && val < a.goal ? `<div class="tiny muted">mai ai ${a.cur === 'EUR' ? eur(a.goal - val) : lei(a.goal - val)}</div>` : ''}</div></button>`; }).join('')}</div>
  <div class="small muted" style="margin:0 6px">XTB crește singur cu transferurile bifate, Tradeville cu ce cumperi din borcanul Tradeville. Le actualizezi din când în când cu valoarea reală din aplicații.</div>`;
}
function potCard(p, b) {
  const goals = potGoals(p), tgt = +p.target || 0;
  const pct = tgt ? b / tgt : goals.length ? sum(goals.map(g => g.have)) / sum(goals.map(g => g.amount)) : 0;
  return `<div class="pot"><button style="border:0;background:none;padding:0;width:100%;text-align:left" data-act="editPot" data-id="${p.id}">
    <div class="hd"><div class="ico" style="background:${p.color};width:34px;height:34px;border-radius:11px">${I.jar}</div><div><div class="nm">${esc(p.name)}</div><div class="tiny muted">${p.locked ? 'nu se atinge' : p.kind === 'tv' ? `+${lei(S.settings.plan.tv)} pe săptămână din card, până cumperi BET-TR` : restPot() === p ? 'primește ce rămâne, din card și din cash' : +p.monthly ? `+${lei(p.monthly)} pe lună din cash` : ''}</div></div><div class="bal">${lei(b)}</div></div>
    ${tgt || goals.length ? `<div class="bar"><span style="width:${clamp(pct, 0, 1) * 100}%;background:${p.color}"></span></div><div class="ft"><span>${Math.round(clamp(pct, 0, 9) * 100)}% strâns</span><span>${tgt ? (b >= tgt ? 'obiectiv atins' : `mai ai ${lei(tgt - b)} până la ${lei(tgt)}`) : `mai ai ${lei(sum(goals.map(g => g.left)))}`}</span></div>` : ''}</button>
    ${goals.map(g => `<button class="goal" style="border-left:0;border-right:0;border-bottom:0;background:none;width:100%;text-align:left" data-act="editGoal" data-id="${g.id}"><div style="flex:none">${ring(g.pct, 46, 6, p.color, 'var(--soft)')}</div><div class="grow"><div class="gt">${esc(g.name)}</div><div class="gs">${g.date ? dShort(g.date) + '. ' : ''}${g.left > 0 ? `Mai ai ${lei(g.left)}${g.weeks ? `, ~${lei(r10(g.left / Math.max(1, Math.ceil(g.weeks / 4.345))))} pe lună` : ''}` : 'Strâns tot'}</div></div><div class="right"><div class="amt">${lei(g.have)}</div><div class="tiny muted">din ${lei(g.amount)}</div></div></button>`).join('')}
    ${potPlanLine(p)}
    <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">${p.kind === 'tv' ? '<button class="btn sm" data-act="addBuy">Am cumpărat BET-TR</button>' : ''}<button class="btn sec sm" data-act="potHist" data-id="${p.id}">Istoric</button><button class="btn sec sm" data-act="addGoal" data-id="${p.id}">Obiectiv nou</button><button class="btn sec sm" data-act="adjPot" data-id="${p.id}">Pune sau scoate</button></div>
  </div>`;
}

/* ---------- Setări ---------- */
function settings() {
  const s = S.settings, A = s.acc;
  const inp = (k, v, lbl, type = 'number') => `<label class="f"><span>${lbl}</span><input class="in" type="${type}" inputmode="${type === 'number' ? 'decimal' : 'text'}" data-set="${k}" value="${esc(v)}"></label>`;
  return `<div class="top"><div><p class="hello">Planul tău</p><h1>Setări</h1></div></div>
  <div class="card"><h3>Luni, din cardul ${esc(A.prep)}</h3>
    <div class="grid3">${inp('plan.spend', s.plan.spend, 'De cheltuit')}${inp('plan.xtb', s.plan.xtb, 'XTB')}${inp('plan.tv', s.plan.tv, 'Tradeville')}</div>
    <div class="small muted" style="margin-top:8px">Tradeville merge în borcanul Tradeville din ${esc(A.sav)}, până cumperi BET-TR. Diferența la facturi și borcanele cu sumă pe lună se plătesc din cash, la început de lună.</div>
    <label class="f"><span>Ce rămâne, din card și din cash, merge în</span><select class="in" data-set="restPot">${S.pots.filter(p => !p.locked && p.kind !== 'tv').map(p => `<option value="${p.id}" ${s.restPot === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>
  </div>
  <div class="card"><h3>Pe lună</h3><div class="grid2">${inp('dad', s.dad, 'De la tata')}${inp('pluxee', s.pluxee, 'Pluxee')}</div></div>
  <div class="card"><h3>Conturile tale</h3>${inp('acc.prep', A.prep, 'Unde intră pregătirile', 'text')}${inp('acc.daily', A.daily, 'De zi cu zi', 'text')}${inp('acc.sav', A.sav, 'Economii', 'text')}</div>
  <h2>Facturi fixe <button class="act" data-act="addBill">Adaugă</button></h2>
  <div class="list">${S.bills.map(b => `<button class="li" data-act="editBill" data-id="${b.id}"><div class="grow"><div class="t">${esc(b.name)}</div><div class="s">pe ${b.day || 5} ale lunii</div></div><div class="amt">${lei(b.amount)}</div></button>`).join('') || '<div class="empty">Nicio factură</div>'}</div>
  <div class="card"><h3>Începutul planului</h3>${inp('planStart', s.planStart, 'Din ce zi împart banii pe săptămâni', 'date')}<div class="small muted" style="margin-top:8px">Înainte de această zi nu se calculează transferuri, buget sau borcane.</div></div>
  <div class="card"><h3>Ținta și cursul</h3><div class="grid2">${inp('goalEur', s.goalEur, 'Ținta (€)')}${inp('rate', s.rate, 'Curs lei / €')}</div></div>
  <div class="card"><h3>Aspect</h3><div class="seg">${[['auto', 'Automat'], ['light', 'Luminos'], ['dark', 'Întunecat']].map(([k, n]) => `<button class="${s.theme === k ? 'on' : ''}" data-act="theme" data-v="${k}">${n}</button>`).join('')}</div></div>
  ${S.students.some(x => x.active === false) ? `<h2>Elevi care nu mai vin</h2><div class="list">${S.students.filter(x => x.active === false).map(x => `<button class="li" data-act="editStudent" data-id="${x.id}"><div class="grow t">${esc(x.name)}</div><div class="amt">${lei(x.price)}</div></button>`).join('')}</div>` : ''}
  <div class="card"><h3>Backup</h3><div class="small muted">Datele stau doar pe telefon. Dacă ștergi aplicația de pe ecranul principal, iOS le șterge și pe ele, așa că salvează din când în când un backup în Files sau iCloud Drive.</div>
    <div class="btns"><button class="btn" data-act="export">Salvează backup</button><label class="btn sec" style="text-align:center">Importă<input type="file" accept=".json,application/json" data-chg="import" hidden></label></div></div>
  <button class="btn danger" data-act="wipe" style="margin-top:6px">Șterge toate datele</button>`;
}

/* ============================================================
   Foi (sheets)
   ============================================================ */
let sheetSave = null;
function openSheet(html, onSave) {
  $('#sheet').innerHTML = `<div class="grab"></div>${html}`;
  sheetSave = onSave || null;
  $('#sheet-wrap').classList.add('open');
}
function closeSheet() { $('#sheet-wrap').classList.remove('open'); sheetSave = null; }
const fv = n => { const el = $('#sheet').querySelector(`[name="${n}"]`); return el ? el.value : ''; };
const field = (lbl, inner) => `<label class="f"><span>${lbl}</span>${inner}</label>`;
const input = (n, v, type = 'text', extra = '') => `<input class="in" name="${n}" type="${type}" value="${esc(v ?? '')}" ${type === 'number' ? 'inputmode="decimal" step="any"' : ''} ${extra}>`;
const segF = (n, val, opts) => `<input type="hidden" name="${n}" value="${esc(val)}"><div class="seg" data-seg="${n}">${opts.map(([k, l]) => `<button type="button" class="${String(val) === String(k) ? 'on' : ''}" data-segv="${esc(k)}">${l}</button>`).join('')}</div>`;
const btns = (del) => `<div class="btns">${del ? `<button class="btn danger" data-act="sheetDel">Șterge</button>` : `<button class="btn sec" data-act="closeSheet">Renunță</button>`}<button class="btn" data-act="sheetSave">Salvează</button></div>`;

/* ședință */
function sesSheet(s) {
  const isNew = !s; s = s || { id: uid(), date: UI.week <= today() && today() <= addDays(UI.week, 6) ? today() : UI.week, time: '', dur: 60, price: '', method: 'card', status: 'planned', paid: false, student: '' };
  const studs = S.students.filter(x => x.active !== false || x.id === s.student);
  openSheet(`<h2>${isNew ? 'Ședință nouă' : 'Ședință'}</h2>
    ${field('Elev', `<input type="hidden" name="student" value="${s.student}"><div class="chips" data-studpick>${studs.map((x, i) => `<button type="button" class="chip ${x.id === s.student ? 'on' : ''}" data-stud="${x.id}"><span class="dot" style="background:${x.color || PAL[i % PAL.length]}"></span>${esc(x.name)}</button>`).join('') || '<span class="small muted">Adaugă întâi elevii, din ecranul Pregătiri.</span>'}</div>`)}
    <div class="grid2">${field('Data', input('date', s.date, 'date'))}${field('Ora', input('time', s.time, 'time'))}</div>
    <div class="grid2">${field('Durata (min)', input('dur', s.dur, 'number'))}${field('Preț (lei)', input('price', s.price, 'number'))}</div>
    ${field('Plată', segF('method', s.method, [['card', 'Card'], ['cash', 'Cash']]))}
    ${field('Stare', segF('status', s.status === 'done' || (!isNew && status(s) === 'done') ? 'done' : s.status, [['planned', 'Planificată'], ['done', 'Ținută'], ['cancelled', 'Anulată']]))}
    <div class="toggle"><span>Am încasat banii</span><button type="button" class="sw ${s.paid ? 'on' : ''}" data-sw="paid"></button></div><input type="hidden" name="paid" value="${s.paid ? 1 : ''}">
    ${btns(!isNew)}`, () => {
    if (!fv('student')) { toast('Alege elevul'); return false; }
    Object.assign(s, { student: fv('student'), date: fv('date') || s.date, time: fv('time'), dur: num(fv('dur')) || 60, price: num(fv('price')), method: fv('method'), status: fv('status'), paid: !!fv('paid') });
    if (isNew) S.sessions.push(s);
    toast(isNew ? 'Ședință adăugată' : 'Ședință salvată'); return true;
  });
  $('#sheet').dataset.del = isNew ? '' : 'ses:' + s.id;
}

/* elev */
function studentSheet(st) {
  const isNew = !st; st = st || { id: uid(), name: '', price: 150, dur: 60, time: '', method: 'card', grade: '', active: true, color: PAL[S.students.length % PAL.length] };
  openSheet(`<h2>${isNew ? 'Elev nou' : esc(st.name)}</h2>
    ${field('Nume', input('name', st.name))}
    <div class="grid2">${field('Preț pe ședință', input('price', st.price, 'number'))}${field('Durata (min)', input('dur', st.dur, 'number'))}</div>
    <div class="grid2">${field('Ora obișnuită', input('time', st.time, 'time'))}${field('Clasa', input('grade', st.grade, 'text', 'inputmode="numeric"'))}</div>
    ${field('Plătește', segF('method', st.method, [['card', 'Card'], ['cash', 'Cash']]))}
    ${field('Culoare', `<input type="hidden" name="color" value="${st.color}"><div class="chips" data-colpick>${PAL.map(c => `<button type="button" class="chip ${c === st.color ? 'on' : ''}" data-col="${c}" style="padding:6px"><span class="dot" style="background:${c};width:18px;height:18px"></span></button>`).join('')}</div>`)}
    <div class="toggle"><span>Încă vine la pregătiri</span><button type="button" class="sw ${st.active !== false ? 'on' : ''}" data-sw="active"></button></div><input type="hidden" name="active" value="${st.active !== false ? 1 : ''}">
    ${btns(!isNew)}`, () => {
    if (!fv('name').trim()) { toast('Scrie numele'); return false; }
    Object.assign(st, { name: fv('name').trim(), price: num(fv('price')), dur: num(fv('dur')) || 60, time: fv('time'), grade: fv('grade'), method: fv('method'), color: fv('color'), active: !!fv('active') });
    if (isNew) S.students.push(st); toast('Salvat'); return true;
  });
  $('#sheet').dataset.del = isNew ? '' : 'stud:' + st.id;
}

/* cheltuială */
function defaultSrc(c) { return c === 'super' ? 'pluxee' : c === 'facturi' ? 'bills' : 'daily'; }
function expSheet(e) {
  const isNew = !e; e = e || { id: uid(), date: today(), amount: '', share: null, cat: 'oras', src: 'daily', note: '' };
  const shared = e.share != null && e.share !== '';
  const srcs = [['daily', S.settings.acc.daily], ['pluxee', 'Pluxee'], ...S.pots.filter(p => !p.locked).map(p => ['pot:' + p.id, p.name])];
  openSheet(`<h2>${isNew ? 'Cheltuială nouă' : 'Cheltuială'}</h2>
    ${input('amount', e.amount, 'number', 'class="in bigin" placeholder="0" autofocus')}
    ${field('Categorie', `<input type="hidden" name="cat" value="${e.cat}"><div class="chips" data-catpick>${CATS.map(c => `<button type="button" class="chip ${c.id === e.cat ? 'on' : ''}" data-cat="${c.id}"><span class="dot" style="background:${c.c}"></span>${c.n}</button>`).join('')}</div>`)}
    ${field('Plătit din', `<input type="hidden" name="src" value="${e.src}"><div class="chips" data-srcpick>${srcs.map(([k, n]) => `<button type="button" class="chip ${k === e.src ? 'on' : ''}" data-src="${k}">${esc(n)}</button>`).join('')}</div>`)}
    <div class="grid2">${field('Data', input('date', e.date, 'date'))}${field('Notă', input('note', e.note, 'text', 'placeholder="ex. Bolt Food"'))}</div>
    <div class="toggle"><span>Am împărțit-o cu cineva</span><button type="button" class="sw ${shared ? 'on' : ''}" data-sw="shared"></button></div><input type="hidden" name="shared" value="${shared ? 1 : ''}">
    <div id="sharebox" style="${shared ? '' : 'display:none'}">${field('Partea mea (lei)', input('share', shared ? e.share : '', 'number', 'placeholder="jumătate"'))}</div>
    ${btns(!isNew)}`, () => {
    const a = num(fv('amount')); if (!a) { toast('Scrie suma'); return false; }
    const sh = fv('shared') ? (fv('share') === '' ? a / 2 : num(fv('share'))) : null;
    Object.assign(e, { amount: a, share: sh, cat: fv('cat'), src: fv('src'), date: fv('date') || today(), note: fv('note').trim(), t: e.t || Date.now() });
    if (isNew) S.expenses.push(e); toast(isNew ? 'Cheltuială adăugată' : 'Salvat'); return true;
  });
  $('#sheet').dataset.del = isNew ? '' : 'exp:' + e.id;
}

/* transfer */
function cMoveSheet(mo, k) {
  const x = cashSplit(mo).rows.find(y => y.k === k); if (!x) return;
  const m = cmv(mo, k) || {};
  openSheet(`<h2>${esc(x.n)}</h2><p class="sub">Din cash-ul din ${LUNI[+addMonths(mo, -1).slice(5) - 1]}. Recomandat: ${lei(x.a)}.</p>
    ${input('a', m.a ?? x.a, 'number', 'class="in bigin"')}
    <div class="toggle"><span>Am pus banii</span><button type="button" class="sw ${m.done ? 'on' : ''}" data-sw="done"></button></div><input type="hidden" name="done" value="${m.done ? 1 : ''}">
    ${btns(false)}`, () => { setCmv(mo, k, { a: num(fv('a')), done: !!fv('done') }); return true; });
}
function moveSheet(k) {
  const ws = UI.week, sp = split(ws), x = [...sp.base, ...sp.pots].find(y => y.k === k); if (!x) return;
  const m = mv(ws, k) || {};
  openSheet(`<h2>${esc(x.n)}</h2><p class="sub">Săptămâna ${weekLabel(ws)}. Recomandat: ${lei(x.a)}.</p>
    ${input('a', m.a ?? x.a, 'number', 'class="in bigin"')}
    <div class="toggle"><span>Am făcut transferul</span><button type="button" class="sw ${m.done ? 'on' : ''}" data-sw="done"></button></div><input type="hidden" name="done" value="${m.done ? 1 : ''}">
    ${btns(false)}`, () => { setMv(ws, k, { a: num(fv('a')), done: !!fv('done') }); return true; });
}

/* borcan */
function potSheet(p) {
  const isNew = !p; p = p || { id: uid(), name: '', monthly: 100, target: '', start: 0, color: PAL[(S.pots.length + 2) % PAL.length], locked: false };
  openSheet(`<h2>${isNew ? 'Borcan nou' : esc(p.name)}</h2>
    ${field('Nume', input('name', p.name, 'text', 'placeholder="ex. Vacanță"'))}
    <div class="grid2">${p.kind === 'tv' || p.id === S.settings.restPot ? '' : field('Pe lună, din cash', input('monthly', p.monthly, 'number'))}${field('Obiectiv (opțional)', input('target', p.target, 'number', 'placeholder="fără"'))}</div>
    ${p.kind === 'tv' ? `<div class="small muted">Primește ${lei(S.settings.plan.tv)} pe săptămână din card (schimbi suma în Setări).</div>` : p.id === S.settings.restPot ? '<div class="small muted">Primește tot ce rămâne, din card și din cash.</div>' : ''}
    ${field('Sold de pornire', input('start', p.start, 'number'))}
    ${field('Culoare', `<input type="hidden" name="color" value="${p.color}"><div class="chips" data-colpick>${PAL.map(c => `<button type="button" class="chip ${c === p.color ? 'on' : ''}" data-col="${c}" style="padding:6px"><span class="dot" style="background:${c};width:18px;height:18px"></span></button>`).join('')}</div>`)}
    <div class="toggle"><span>Nu se atinge (ex. fondul de urgență)</span><button type="button" class="sw ${p.locked ? 'on' : ''}" data-sw="locked"></button></div><input type="hidden" name="locked" value="${p.locked ? 1 : ''}">
    ${btns(!isNew)}`, () => {
    if (!fv('name').trim()) { toast('Scrie numele'); return false; }
    Object.assign(p, { name: fv('name').trim(), monthly: num(fv('monthly')), target: fv('target') === '' ? '' : num(fv('target')), start: num(fv('start')), color: fv('color'), locked: !!fv('locked') });
    if (isNew) S.pots.push(p); return true;
  });
  $('#sheet').dataset.del = isNew ? '' : 'pot:' + p.id;
}
function goalSheet(g, potId) {
  const isNew = !g; g = g || { id: uid(), pot: potId, name: '', amount: '', date: '' };
  openSheet(`<h2>${isNew ? 'Obiectiv nou' : esc(g.name)}</h2>
    ${field('Pentru ce', input('name', g.name, 'text', 'placeholder="ex. Banchet"'))}
    <div class="grid2">${field('Suma', input('amount', g.amount, 'number'))}${field('Până pe', input('date', g.date, 'date'))}</div>
    ${field('Borcan', `<select class="in" name="pot">${S.pots.map(p => `<option value="${p.id}" ${p.id === g.pot ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>`)}
    <div class="small muted" style="margin-top:10px">Banii din borcan acoperă obiectivele pe rând, de la cel mai apropiat ca dată.</div>
    ${btns(!isNew)}`, () => {
    if (!fv('name').trim() || !num(fv('amount'))) { toast('Scrie numele și suma'); return false; }
    Object.assign(g, { name: fv('name').trim(), amount: num(fv('amount')), date: fv('date'), pot: fv('pot') });
    if (isNew) S.goals.push(g); return true;
  });
  $('#sheet').dataset.del = isNew ? '' : 'goal:' + g.id;
}
function potPlanLine(p) {
  if (p.locked) return '';
  const ws = curPlanWeek(), sp = split(ws), out = [];
  const wk = p.kind === 'tv' ? sp.base.find(x => x.k === 'tv') : sp.pots.find(x => x.pot.id === p.id);
  if (wk) { const m = mv(ws, wk.k); if (m && m.done) out.push(`Săptămâna ${weekLabel(ws)}: ai pus ${lei(m.a)} din card.`); else if (wk.a > 0) out.push(`Săptămâna ${weekLabel(ws)}: ai de pus ${lei(wk.a)} din card.`); }
  const mo = monthOf(ws), cr = cashSplit(mo).rows.find(x => x.k === 'pot:' + p.id), L = LUNI[+addMonths(mo, -1).slice(5) - 1];
  if (cr) { const m = cmv(mo, cr.k); if (m && m.done) out.push(`Din cash-ul din ${L}: ai pus ${lei(m.a)}.`); else if (cr.a > 0) out.push(`Din cash-ul din ${L}: ai de pus ${lei(cr.a)}.`); }
  if (!out.length) return '';
  const done = out.every(t => t.includes('ai pus'));
  return `<div class="note ${done ? 'g' : ''}" style="margin-top:10px">${out.join('<br>')}${done ? '' : '<br>Bifează pe Acasă după ce muți banii.'}</div>`;
}
function buySheet() {
  const p = tvPot(); if (!p) return; const b = potBalance(p);
  openSheet(`<h2>Am cumpărat BET-TR</h2><p class="sub">În borcanul Tradeville ai ${lei(b)}. Suma iese din Savings și se adaugă la Tradeville, în investiții.</p>
    ${input('a', b > 0 ? Math.round(b * 100) / 100 : '', 'number', 'class="in bigin"')}
    ${field('Data', input('date', today(), 'date'))}
    ${btns(false)}`, () => { const a = num(fv('a')); if (!a) return false; S.adj.push({ id: uid(), pot: p.id, a: -a, buy: true, date: fv('date') || today(), note: 'Cumpărat BET-TR' }); toast('Am trecut suma la Tradeville'); return true; });
}
function potHistSheet(id) {
  const p = S.pots.find(x => x.id === id), items = [];
  Object.entries(S.moves).forEach(([ws, m]) => { const x = m['pot:' + id] || (p.kind === 'tv' ? m.tv : null); if (x && x.done) items.push({ d: addDays(ws, 7), t: `Din card, săptămâna ${weekLabel(ws)}`, a: +x.a }); });
  Object.entries(S.cmoves || {}).forEach(([mo, m]) => { const x = m['pot:' + id]; if (x && x.done) items.push({ d: mo + '-01', t: `Din cash-ul din ${LUNI[+addMonths(mo, -1).slice(5) - 1]}`, a: +x.a }); });
  S.expenses.forEach(e => { if (e.src === 'pot:' + id) items.push({ d: e.date, t: e.note || cat(e.cat).n, a: -myPart(e) }); });
  S.adj.forEach(a => { if (a.pot === id) items.push({ d: a.date, t: a.note || (a.a > 0 ? 'Pus manual' : 'Scos manual'), a: +a.a }); });
  items.sort((a, b) => b.d.localeCompare(a.d));
  openSheet(`<h2>${esc(p.name)}</h2><p class="sub">Sold: ${lei(potBalance(p))}${+p.start ? `, din care ${lei(p.start)} sold de pornire` : ''}</p>
    <div class="list">${items.length ? items.map(i => `<div class="li"><div class="grow"><div class="t">${esc(i.t)}</div><div class="s">${dShort(i.d)}</div></div><div class="amt ${i.a < 0 ? 'bad' : 'good'}">${i.a > 0 ? '+' : '−'}${lei(Math.abs(i.a))}</div></div>`).join('') : '<div class="empty">Încă nimic. Banii intră aici când bifezi transferul pe Acasă.</div>'}</div>
    <button class="btn sec" data-act="closeSheet">Închide</button>`);
}
function adjSheet(potId) {
  const p = S.pots.find(x => x.id === potId);
  openSheet(`<h2>${esc(p.name)}</h2><p class="sub">Sold acum: ${lei(potBalance(p))}</p>
    ${field('Ce faci', segF('dir', '1', [['1', 'Pun bani'], ['-1', 'Scot bani']]))}
    ${input('a', '', 'number', 'class="in bigin" placeholder="0" style="margin-top:12px"')}
    ${field('Notă', input('note', '', 'text', 'placeholder="opțional"'))}
    ${btns(false)}`, () => { const a = num(fv('a')); if (!a) return false; S.adj.push({ id: uid(), pot: potId, a: a * num(fv('dir')), date: today(), note: fv('note') }); return true; });
}
function assetSheet(a) {
  const isNew = !a; a = a || { id: uid(), name: '', cur: 'RON', value: '', updated: today(), link: '', goal: '' };
  openSheet(`<h2>${isNew ? 'Activ nou' : esc(a.name)}</h2>
    ${field('Nume', input('name', a.name))}
    <div class="grid2">${field('Valoare acum', input('value', a.value, 'number'))}${field('Monedă', segF('cur', a.cur, [['RON', 'lei'], ['EUR', '€']]))}</div>
    ${field('Se adaugă automat din transferuri', segF('link', a.link || '', [['', 'Nu'], ['xtb', 'XTB'], ['tv', 'Tradeville']]))}
    ${field('Țintă (opțional)', input('goal', a.goal, 'number', 'placeholder="fără"'))}
    <div class="small muted" style="margin-top:10px">Când salvezi, valoarea devine noul punct de pornire de azi.</div>
    ${btns(!isNew)}`, () => {
    if (!fv('name').trim()) return false;
    const nv = num(fv('value')); const changed = isNew || nv !== +a.value || fv('cur') !== a.cur;
    Object.assign(a, { name: fv('name').trim(), value: nv, cur: fv('cur'), link: fv('link'), goal: fv('goal') === '' ? '' : num(fv('goal')) });
    if (changed) { a.updated = addDays(weekStart(today()), 7); a.since = today(); }
    if (isNew) S.assets.push(a); return true;
  });
  $('#sheet').dataset.del = isNew ? '' : 'asset:' + a.id;
}
function billSheet(b) {
  const isNew = !b; b = b || { id: uid(), name: '', amount: '', day: 5 };
  openSheet(`<h2>${isNew ? 'Factură nouă' : esc(b.name)}</h2>
    ${field('Nume', input('name', b.name))}
    <div class="grid2">${field('Suma obișnuită', input('amount', b.amount, 'number'))}${field('Ziua din lună', input('day', b.day, 'number'))}</div>
    <div class="small muted" style="margin-top:10px">Dacă o lună e diferită (ex. întreținerea iarna), schimbi suma acelei luni din Cheltuieli, la Facturi.</div>
    ${btns(!isNew)}`, () => {
    if (!fv('name').trim()) return false;
    Object.assign(b, { name: fv('name').trim(), amount: num(fv('amount')), day: num(fv('day')) || 5 });
    if (isNew) S.bills.push(b); return true;
  });
  $('#sheet').dataset.del = isNew ? '' : 'bill:' + b.id;
}
function billMonthSheet(id, m) {
  const b = S.bills.find(x => x.id === id), k = m + ':' + id;
  openSheet(`<h2>${esc(b.name)}</h2><p class="sub">Suma pentru ${mName(m)}</p>
    ${input('a', billAmount(b, m), 'number', 'class="in bigin"')}
    ${btns(false)}`, () => { const a = num(fv('a')); if (a === +b.amount) delete S.billAmt[k]; else S.billAmt[k] = a; return true; });
}

/* ============================================================
   Acțiuni
   ============================================================ */
const ACT = {
  tab: el => { UI.tab = el.dataset.v; scrollTo(0, 0); },
  wPrev: () => { UI.week = addDays(UI.week, -7); UI.month = monthOf(UI.week); },
  wNext: () => { UI.week = addDays(UI.week, 7); UI.month = monthOf(UI.week); },
  mPrev: () => { UI.month = addMonths(UI.month, -1); },
  mNext: () => { UI.month = addMonths(UI.month, 1); },
  expView: el => { UI.expView = el.dataset.v; },
  addSes: () => sesSheet(), editSes: el => sesSheet(S.sessions.find(s => s.id === el.dataset.id)),
  addStudent: () => studentSheet(), editStudent: el => studentSheet(S.students.find(s => s.id === el.dataset.id)),
  addExp: () => expSheet(), editExp: el => expSheet(S.expenses.find(s => s.id === el.dataset.id)),
  addPot: () => potSheet(), editPot: el => potSheet(S.pots.find(s => s.id === el.dataset.id)),
  addGoal: el => goalSheet(null, el.dataset.id), editGoal: el => goalSheet(S.goals.find(s => s.id === el.dataset.id)),
  adjPot: el => adjSheet(el.dataset.id), potHist: el => potHistSheet(el.dataset.id),
  goPlan: () => { UI.week = PS(); UI.month = monthOf(UI.week); },
  addAsset: () => assetSheet(), editAsset: el => assetSheet(S.assets.find(s => s.id === el.dataset.id)),
  addBill: () => billSheet(), editBill: el => billSheet(S.bills.find(s => s.id === el.dataset.id)),
  editBillMonth: el => billMonthSheet(el.dataset.id, el.dataset.m),
  toggleBill: el => { const k = el.dataset.k; S.billPaid[k] = !S.billPaid[k]; save(); },
  editMove: el => moveSheet(el.dataset.k),
  editCMove: el => cMoveSheet(el.dataset.m, el.dataset.k),
  addBuy: () => buySheet(),
  toggleCMove: el => {
    const mo = el.dataset.m, k = el.dataset.k, x = cashSplit(mo).rows.find(y => y.k === k), m = cmv(mo, k);
    if (m && m.done) setCmv(mo, k, { a: m.a, done: false }); else setCmv(mo, k, { a: m && m.a != null ? m.a : x ? x.a : 0, done: true });
    save();
  },
  toggleMove: el => {
    const ws = UI.week, k = el.dataset.k, sp = split(ws), x = [...sp.base, ...sp.pots].find(y => y.k === k), m = mv(ws, k);
    if (m && m.done) setMv(ws, k, { a: m.a, done: false }); else setMv(ws, k, { a: m && m.a != null ? m.a : x ? x.a : 0, done: true });
    save();
  },
  copyWeek: () => {
    const ws = UI.week, prev = weekSessions(addDays(ws, -7)); let n = 0;
    prev.forEach(s => { const d = addDays(s.date, 7); if (!S.sessions.some(x => x.student === s.student && x.date === d && x.time === s.time)) { S.sessions.push({ ...s, id: uid(), date: d, status: 'planned', paid: false }); n++; } });
    save(); toast(n ? `Am copiat ${n} ședințe` : 'Erau deja copiate');
  },
  theme: el => { S.settings.theme = el.dataset.v; save(); },
  export: () => exportData(),
  wipe: () => { if (confirm('Sigur ștergi toate datele de pe telefon? Fă întâi un backup.')) { localStorage.removeItem(KEY); S = null; } },
  startEmpty: () => { S = DEFAULT(); S.startedAt = today(); save(); },
  closeSheet: () => closeSheet(),
  sheetSave: () => { if (sheetSave && sheetSave() !== false) { save(); closeSheet(); render(); } },
  sheetDel: () => {
    const [t, id] = ($('#sheet').dataset.del || '').split(':'); if (!t) return;
    const L = { ses: 'sessions', stud: 'students', exp: 'expenses', pot: 'pots', goal: 'goals', asset: 'assets', bill: 'bills' }[t];
    if (t === 'stud' && S.sessions.some(s => s.student === id)) { toast('Are ședințe. Marchează-l că nu mai vine.'); return; }
    if (!confirm('Ștergi?')) return;
    S[L] = S[L].filter(x => x.id !== id);
    if (t === 'pot') S.goals = S.goals.filter(g => g.pot !== id);
    save(); closeSheet(); render(); toast('Șters');
  },
};

document.addEventListener('click', ev => {
  const sh = ev.target.closest('#sheet');
  if (sh) {
    const seg = ev.target.closest('[data-segv]');
    if (seg) { const w = seg.parentElement; w.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === seg)); sh.querySelector(`[name="${w.dataset.seg}"]`).value = seg.dataset.segv; return; }
    const swb = ev.target.closest('[data-sw]');
    if (swb) { swb.classList.toggle('on'); const n = swb.dataset.sw; sh.querySelector(`[name="${n}"]`).value = swb.classList.contains('on') ? 1 : ''; if (n === 'shared') $('#sharebox').style.display = swb.classList.contains('on') ? '' : 'none'; return; }
    const pick = (attr, name) => { const b = ev.target.closest(`[data-${attr}]`); if (!b) return null; b.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b)); sh.querySelector(`[name="${name}"]`).value = b.dataset[attr]; return b; };
    const st = pick('stud', 'student');
    if (st) { const s = S.students.find(x => x.id === st.dataset.stud); const set = (n, v) => { const el = sh.querySelector(`[name="${n}"]`); if (el && v != null && v !== '') el.value = v; }; set('price', s.price); set('dur', s.dur); set('time', s.time); set('method', s.method); sh.querySelectorAll('[data-seg="method"] button').forEach(b => b.classList.toggle('on', b.dataset.segv === s.method)); return; }
    const c = pick('cat', 'cat'); if (c) { const src = defaultSrc(c.dataset.cat); if (src !== 'bills') { sh.querySelector('[name="src"]').value = src; sh.querySelectorAll('[data-src]').forEach(b => b.classList.toggle('on', b.dataset.src === src)); } return; }
    if (pick('src', 'src') || pick('col', 'color')) return;
  } else if (ev.target === $('#sheet-wrap')) { closeSheet(); return; }
  const el = ev.target.closest('[data-act]'); if (!el) return;
  const f = ACT[el.dataset.act]; if (!f) return;
  ev.preventDefault();
  f(el);
  if (!el.dataset.act.startsWith('sheet') && !/^(add|edit|adj|potHist)/.test(el.dataset.act) && el.dataset.act !== 'closeSheet') render();
});
document.addEventListener('change', ev => {
  const el = ev.target;
  if (el.dataset.chg === 'import') return importFile(el);
  if (el.dataset.set) {
    const path = el.dataset.set.split('.'); let o = S.settings; while (path.length > 1) o = o[path.shift()];
    o[path[0]] = el.type === 'number' ? num(el.value) : el.value; save(); render();
  }
});

/* ---------- backup ---------- */
async function exportData() {
  const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
  const name = `buget-backup-${today()}.json`;
  try { const file = new File([blob], name, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function importFile(input) {
  const f = input.files && input.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const d = JSON.parse(rd.result); if (!d || !d.v || !Array.isArray(d.pots)) throw new Error();
      if (S && !confirm('Importul înlocuiește datele de acum de pe telefon. Continui?')) return;
      S = normalize(d); save(); UI.tab = 'acasa'; render(); toast('Date importate');
    } catch (e) { toast('Fișierul nu e un backup de la Buget'); }
  };
  rd.readAsText(f); input.value = '';
}

let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); }

matchMedia('(prefers-color-scheme: dark)').addEventListener('change', render);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
render();
