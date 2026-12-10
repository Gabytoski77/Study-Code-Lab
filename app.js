if (!window.COACH || !window.Checker) {
  const h = document.getElementById('v-home');
  if (h) h.innerHTML = '<div style="padding:40px 24px;text-align:center;color:#c9c4ff">Something went wrong while loading. Pull down to reload, and if it keeps happening, let Claude know.</div>';
  throw new Error('Study Code Lab: content failed to load');
}
{
const { TOPICS, LABS, ROADMAP } = window.COACH;
const SHEETS = window.COACH.SHEETS || [], CASES = window.COACH.CASES || [], STORY = window.COACH.STORY || { title: '', blurb: '', cast: [] };
let NEWS = window.COACH.NEWS;
const Checker = window.Checker;

/* ---------------- helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const DESK = matchMedia('(min-width: 1000px)');
const isDesk = () => DESK.matches;
const RM = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const topicOf = id => TOPICS.find(t => t.id === id);
const labById = id => LABS.find(l => l.id === id);
const labsOf = tid => LABS.filter(l => l.topic === tid);
const WEEKS = Math.max(...LABS.map(l => l.week));
const ORDER = [...LABS].sort((a, b) => a.week - b.week || TOPICS.findIndex(t => t.id === a.topic) - TOPICS.findIndex(t => t.id === b.topic) || a.id.localeCompare(b.id, undefined, { numeric: true }));

const pad = n => String(n).padStart(2, '0');
const dstr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => dstr(new Date());
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const mondayOf = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtD = d => MON[d.getMonth()] + ' ' + d.getDate();

const I = {
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/></svg>',
  case: '<svg viewBox="0 0 24 24"><path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h4l2 2h7A1.5 1.5 0 0 1 20 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13.5" r="2.3"/><path d="m13.7 15.2 1.8 1.8"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M3.5 10.2 12 3.5l8.5 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-4.2v-6H9.2v6H5A1.5 1.5 0 0 1 3.5 19z"/></svg>',
  labs: '<svg viewBox="0 0 24 24"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/></svg>',
  review: '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 3.5V8h4.5M4 13a8 8 0 0 0 14.3 4.9L20 16m0 4.5V16h-4.5"/></svg>',
  news: '<svg viewBox="0 0 24 24"><path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.1 7.5 9.5 4.4-1.4 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/></svg>',
  me: '<svg viewBox="0 0 24 24"><path d="M5 20v-7M10 20V5M15 20v-9M20 20v-4"/></svg>',
  flame: '<svg viewBox="0 0 24 24" class="fill"><path d="M12.6 2.4c.6 3.4 4.9 5.2 4.9 10.3a5.5 5.5 0 0 1-11 0c0-2.3 1.1-4 2.4-5.1.1 2 1 3.1 2.2 3.4-.4-3.5.1-6.3 1.5-8.6z"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path class="draw" d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
  play: '<svg viewBox="0 0 24 24" class="fill"><path d="M8 5.5v13l11-6.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" class="fill"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></svg>',
  replay: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5"/></svg>',
  bulb: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.1 7.5 9.5 4.4-1.4 7.5-4.9 7.5-9.5V6z"/></svg>',
  term: '<svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="m7 10 3 2.5L7 15M12.5 15H17"/></svg>',
  ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>',
  spark: '<svg viewBox="0 0 24 24" class="fill"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"/></svg>'
};

/* ---------------- state ---------------- */
const KEY = 'studycoach.v1';
const fresh = () => ({ v: 1, start: dstr(mondayOf(new Date())), done: {}, days: [], review: [], xp: 0, right: 0, wrong: 0, best: 0, ts: 0, calm: false, quiz: null, cases: {}, cstep: {}, lstep: {} });
/* Spaced review: a miss comes back tomorrow (round 1), then 3 days later (round 2), then 7 days later (round 3). Clearing round 3 retires it. */
const GAPS = [1, 3, 7];
const plusDays = n => dstr(addDays(parseD(today()), n));
function normReview(st) {
  st.review = (st.review || []).filter(r => r && r.lab && labById(r.lab) && (r.k === 't' || (labById(r.lab).check || [])[r.qi]));
  for (const r of st.review) { if (typeof r.stage !== 'number') r.stage = 0; if (!r.due) r.due = today(); }
  if (!st.quiz || typeof st.quiz !== 'object') st.quiz = null;
  if (!st.cases || typeof st.cases !== 'object') st.cases = {};
  if (!st.cstep || typeof st.cstep !== 'object') st.cstep = {};
  if (!st.lstep || typeof st.lstep !== 'object') st.lstep = {};
  return st;
}
function load() { try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v === 1) return normReview(Object.assign(fresh(), j)); } catch (e) { } return fresh(); }
let S = load();
let dbRef = null, saveTimer = null, writing = Promise.resolve(), syncMode = 'device';
function save() {
  try { updateSide(); } catch (e) { }
  S.ts = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
  if (dbRef) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { const snap = JSON.parse(JSON.stringify(S)); writing = writing.then(() => dbRef.set(snap)).catch(() => { }); }, 600);
  }
}
function merge(r) {
  if (!r || r.v !== 1) return;
  const out = Object.assign(fresh(), S);
  for (const [k, v] of Object.entries(r.done || {})) if (!out.done[k] || (v.at < out.done[k].at)) out.done[k] = v;
  out.days = [...new Set([...(S.days || []), ...(r.days || [])])].sort();
  if ((r.ts || 0) > (S.ts || 0)) { out.review = r.review || []; out.calm = !!r.calm; }
  out.xp = Math.max(S.xp || 0, r.xp || 0); out.right = Math.max(S.right, r.right || 0); out.wrong = Math.max(S.wrong, r.wrong || 0);
  out.best = Math.max(S.best || 0, r.best || 0);
  if (r.start && r.start < out.start) out.start = r.start;
  if (r.quiz && (!out.quiz || r.quiz.date > out.quiz.date)) out.quiz = r.quiz;
  out.cases = Object.assign({}, r.cases || {}, S.cases || {});
  out.cstep = Object.assign({}, r.cstep || {}, S.cstep || {});
  for (const [k, v] of Object.entries(r.cstep || {})) if ((S.cstep || {})[k] == null || v > S.cstep[k]) out.cstep[k] = v;
  S = normReview(out);
}

/* ---------------- derived ---------------- */
const calWeek = () => Math.max(1, Math.floor((parseD(today()) - parseD(S.start)) / 864e5 / 7) + 1);
const weekLabs = w => ORDER.filter(l => l.week === w);
const weekDone = w => weekLabs(w).every(l => S.done[l.id]);
const unlocked = w => w <= 1 || w <= calWeek() || weekDone(w - 1);
function focusWeek() { let w = Math.min(calWeek(), WEEKS); while (w < WEEKS && weekDone(w) && unlocked(w + 1)) w++; return w; }
const weekStart = w => addDays(parseD(S.start), 7 * (w - 1));
const weekRange = w => { const a = weekStart(w), b = addDays(a, 6); return a.getMonth() === b.getMonth() ? `${fmtD(a)} – ${b.getDate()}` : `${fmtD(a)} – ${fmtD(b)}`; };
const nextLab = () => ORDER.find(l => !S.done[l.id] && unlocked(l.week));
const doneCount = (arr) => arr.filter(l => S.done[l.id]).length;
function streak() { const set = new Set(S.days); let d = new Date(); if (!set.has(dstr(d))) d = addDays(d, -1); let n = 0; while (set.has(dstr(d))) { n++; d = addDays(d, -1); } return n; }
const labNo = l => labsOf(l.topic).indexOf(l) + 1;
const rkey = (lab, k, qi) => lab + ':' + k + (qi ?? '');
function addReview(lab, k, qi) {
  const key = rkey(lab, k, qi), ex = S.review.find(r => r.key === key);
  if (ex) { ex.stage = 0; ex.due = plusDays(GAPS[0]); }
  else S.review.push({ key, lab, k, qi: qi ?? null, at: today(), stage: 0, due: plusDays(GAPS[0]) });
  updateBadge();
}
const isDue = r => r.due <= today();
const dueItems = () => S.review.filter(isDue);
/* returns 'cleared' | 'next' | 'reset' */
function gradeReview(key, ok, early) {
  const r = S.review.find(x => x.key === key); if (!r) return 'cleared';
  if (!ok) { r.stage = 0; r.due = plusDays(GAPS[0]); updateBadge(); return 'reset'; }
  if (early) return 'next';
  r.stage++;
  if (r.stage >= GAPS.length) { dropReview(key); return 'cleared'; }
  r.due = plusDays(GAPS[r.stage]); updateBadge(); return 'next';
}
const markToday = () => { if (!S.days.includes(today())) S.days.push(today()); };
const quizDone = () => !!(S.quiz && S.quiz.date === today());
function dropReview(key) { S.review = S.review.filter(r => r.key !== key); updateBadge(); }

/* ---------------- text ---------------- */
function md(text) {
  return String(text).split(/(\[\[[^\]|]+\|[^\]]+\]\]|`[^`]+`|\*\*[^*]+\*\*)/).map(p => {
    let m;
    if ((m = p.match(/^\[\[([^\]|]+)\|([^\]]+)\]\]$/))) return `<button class="jg" data-t="${esc(m[1])}" data-d="${esc(m[2])}">${esc(m[1])}</button>`;
    if ((m = p.match(/^`([^`]+)`$/))) return `<code>${esc(m[1])}</code>`;
    if ((m = p.match(/^\*\*([^*]+)\*\*$/))) return `<b>${esc(m[1])}</b>`;
    return esc(p);
  }).join('');
}
const KW = {
  py: /^(def|return|if|elif|else|for|in|while|import|from|and|or|not|True|False|None)$/,
  hcl: /^(resource|variable|output|provider|module|data|true|false)$/,
  docker: /^(FROM|COPY|CMD|RUN|WORKDIR|ADD|ENV|EXPOSE|USER|ENTRYPOINT)$/,
  spl: /^(search|stats|count|by|sort|head|tail|table|where|eval|dedup|rex|top|rare|timechart|fields|earliest|latest|index|sourcetype|host|source|AND|OR|NOT)$/,
  kql: /^(where|summarize|count|by|project|extend|sort|order|take|top|has|contains|startswith|ago|and|or|not|between|bin|distinct)$/,
  ps: /^(Invoke-WebRequest|Invoke-Expression|IEX|iwr|New-Object|Start-Process|Get-Process|Get-ChildItem|powershell|powershell\.exe|DownloadString|DownloadFile)$/i
};
const PIPED = { sh: 1, spl: 1, kql: 1 };
function hl(src, lang) {
  const re = /("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?)|(#.*$)|(--?[A-Za-z][\w-]*)|(\b\d[\d.:]*\b)|([A-Za-z_][\w.\-/]*)|(\s+)|([\s\S])/g;
  let out = '', m, first = true;
  while ((m = re.exec(src))) {
    const [t, str, com, flag, num, word] = m;
    if (str) out += `<span class="tk-s">${esc(t)}</span>`;
    else if (com && !/^(sh|spl|kql|text)$/.test(lang)) out += `<span class="tk-c">${esc(t)}</span>`;
    else if (flag && /^(sh|ps|spl)$/.test(lang)) out += `<span class="tk-f">${esc(t)}</span>`;
    else if (num) out += `<span class="tk-n">${esc(t)}</span>`;
    else if (word) {
      if (PIPED[lang] && first) out += `<span class="tk-k">${esc(t)}</span>`;
      else if (KW[lang] && KW[lang].test(t)) out += `<span class="tk-k">${esc(t)}</span>`;
      else if (lang === 'py' && /^(print|len|range|str|int)$/.test(t)) out += `<span class="tk-b">${esc(t)}</span>`;
      else if (lang === 'yaml' && /^\s*:/.test(src.slice(re.lastIndex))) out += `<span class="tk-k">${esc(t)}</span>`;
      else out += esc(t);
    } else out += esc(t);
    if (t.trim()) first = (!!PIPED[lang] && t === '|');
  }
  return out;
}
const hlLine = (src, lang) => { if (lang === 'kql') { const i = src.indexOf('//'); if (i >= 0) return hl(src.slice(0, i), lang) + `<span class="tk-c">${esc(src.slice(i))}</span>`; } return lang === 'text' ? esc(src) : hl(src, lang); };
const hlBlock = (src, lang) => src.split('\n').map(l => hlLine(l, lang)).join('\n');

/* ---------------- motion fx ---------------- */
const fx = $('#fx'), ctx = fx.getContext('2d');
let parts = [], fxOn = false;
function sizeFx() { const r = devicePixelRatio || 1; fx.width = innerWidth * r; fx.height = innerHeight * r; ctx.setTransform(r, 0, 0, r, 0, 0); }
addEventListener('resize', sizeFx); sizeFx();
function burst(x, y, n = 60, spread = 1) {
  if (RM()) return;
  const cols = ['#8b7cf6', '#b4a9ff', '#4ade9b', '#f5c451', '#5cc8ff', '#ffffff'];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = (3 + Math.random() * 7) * spread;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5 * spread, r: 2.5 + Math.random() * 4, c: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 1, sh: Math.random() < .5 });
  }
  if (!fxOn) { fxOn = true; requestAnimationFrame(tickFx); }
}
function tickFx() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
  for (const p of parts) {
    p.vy += .32; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= .011;
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6)); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
    if (p.sh) ctx.fillRect(-p.r, -p.r / 2.4, p.r * 2, p.r / 1.2); else { ctx.beginPath(); ctx.arc(0, 0, p.r / 1.5, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  if (parts.length) requestAnimationFrame(tickFx); else { fxOn = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
}
function centerOf(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
function countUp(root) {
  $$('[data-count]', root).forEach(el => {
    const to = +el.dataset.count; if (RM() || !to) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 900;
    const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(step); };
    el.textContent = '0'; requestAnimationFrame(step);
  });
}
function fillBars(root) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $$('[data-w]', root).forEach(el => el.style.width = el.dataset.w + '%');
    $$('[data-ring]', root).forEach(el => { const c = +el.getAttribute('data-c'); el.style.strokeDashoffset = c * (1 - (+el.dataset.ring)); });
  }));
}
function ring(frac, size = 120, stroke = 10, cls = '') {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return `<svg class="ring ${cls}" viewBox="0 0 ${size} ${size}" style="width:${size}px;height:${size}px"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg" stroke-width="${stroke}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" stroke-width="${stroke}" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-c="${c}" data-ring="${Math.max(0, Math.min(1, frac))}"/></svg>`;
}
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
}
function reveal(el) {
  const sc = el.closest('.pane, .scr-scroll, .view'); if (!sc) return;
  const r = el.getBoundingClientRect(), b = sc.getBoundingClientRect(), pad = 90;
  if (r.bottom > b.bottom - pad) sc.scrollBy({ top: Math.min(r.bottom - b.bottom + pad, r.top - b.top - 20), behavior: RM() ? 'auto' : 'smooth' });
}
function shake(el) { if (!el || RM()) return; el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0)' }], { duration: 420, easing: 'ease-out' }); }
function pop(el) { if (!el || RM()) return; el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' }); }

/* ---------------- popover (jargon / dialogs) ---------------- */
function sheet(inner, { onClose } = {}) {
  const wrap = h(`<div class="pop"><div class="pop-bg"></div><div class="pop-card" role="dialog" aria-modal="true">${inner}</div></div>`);
  $('#overlay').append(wrap);
  requestAnimationFrame(() => wrap.classList.add('in'));
  const close = () => { wrap.classList.remove('in'); setTimeout(() => wrap.remove(), 320); onClose && onClose(); };
  $('.pop-bg', wrap).onclick = close;
  $$('[data-close]', wrap).forEach(b => b.onclick = close);
  return { el: wrap, close };
}
document.addEventListener('click', e => {
  const t = e.target.closest('.jg'); if (!t) return;
  e.preventDefault();
  sheet(`<div class="pop-eyebrow">${I.book} Jargon</div><h3>${esc(t.dataset.t)}</h3><p>${esc(t.dataset.d)}</p><button class="btn primary wide" data-close>Got it</button>`);
});

/* ---------------- navigation ---------------- */
const TABS = ['home', 'labs', 'review', 'sheets', 'news', 'me'];
let tab = 'home';
const RENDER = { home: renderHome, labs: renderLabs, review: renderReview, sheets: renderSheets, news: renderNews, me: renderMe };
function setTab(name, first, fromScreen) {
  const prev = tab; tab = name;
  const iOld = TABS.indexOf(prev), iNew = TABS.indexOf(name);
  $$('.tab').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === name));
  moveIndicator();
  const vOld = $('#v-' + prev), vNew = $('#v-' + name);
  RENDER[name]();
  updateSide();
  if (prev !== name || first || fromScreen) {
    vOld.classList.remove('active'); vNew.classList.add('active');
    if (!first && !RM() && vOld !== vNew) {
      const dir = iNew > iOld ? 1 : -1;
      vOld.classList.add('out');
      vOld.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 18}px)` }], { duration: 200, easing: 'cubic-bezier(.4,0,1,1)' }).onfinish = () => vOld.classList.remove('out');
      vNew.animate([{ opacity: 0, transform: `translateX(${dir * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  } else vNew.scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' });
  const icon = $(`.tab[data-tab="${name}"] svg`); if (!first) pop(icon);
}
function moveIndicator() {
  const b = $(`.tab[data-tab="${tab}"]`), ind = $('.tab-ind'); if (!b) return;
  const bar = $('.tabbar-in').getBoundingClientRect(), r = b.getBoundingClientRect();
  if (isDesk()) { ind.style.width = ''; ind.style.height = r.height + 'px'; ind.style.transform = `translateY(${r.top - bar.top}px)`; }
  else { ind.style.height = ''; ind.style.width = r.width + 'px'; ind.style.transform = `translateX(${r.left - bar.left}px)`; }
}
addEventListener('resize', moveIndicator);
function closeAll() { while (stack.length) popScreen(true); }
$$('.tab').forEach((b, i) => {
  b.insertAdjacentHTML('beforeend', `<kbd class="kb">${i + 1}</kbd>`);
  b.onclick = () => { const had = stack.length; closeAll(); setTab(b.dataset.tab, false, had > 0); };
});
function ind0() { const ind = $('.tab-ind'); ind.style.transition = 'none'; moveIndicator(); void ind.offsetWidth; ind.style.transition = ''; }
DESK.addEventListener('change', () => {
  ind0();
  if (!stack.length) RENDER[tab](); else { const top = stack[stack.length - 1]; top._refresh && top._refresh(); }
  updateSide();
});
function updateBadge() { const b = $('#rv-badge'); const n = dueItems().length; b.textContent = n; b.classList.toggle('on', n > 0); }

const stack = [];
function push(el) {
  const under = stack.length ? stack[stack.length - 1] : $('#views');
  $('#stack').append(el); stack.push(el);
  document.body.classList.add('pushed');
  under.classList.add('under');
  if (RM()) { el.classList.add('shown'); } else requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('shown')));
  edgeSwipe(el);
}
function popScreen(quiet) {
  const el = stack.pop(); if (!el) return;
  el.classList.remove('shown'); el.style.transform = ''; el.classList.add('leaving');
  const under = stack.length ? stack[stack.length - 1] : $('#views');
  under.classList.remove('under'); under.style.transform = ''; under.style.filter = '';
  if (!stack.length) document.body.classList.remove('pushed');
  el._cleanup && el._cleanup();
  setTimeout(() => el.remove(), RM() ? 0 : 460);
  if (quiet === true) return;
  if (!stack.length) { RENDER[tab](); updateSide(); }
  else under._refresh && under._refresh();
}
function edgeSwipe(el) {
  let sx = null, dx = 0, t0 = 0;
  el.addEventListener('touchstart', e => { const t = e.touches[0]; if (t.clientX < 26) { sx = t.clientX; dx = 0; t0 = performance.now(); el.classList.add('drag'); } }, { passive: true });
  el.addEventListener('touchmove', e => {
    if (sx === null) return; dx = Math.max(0, e.touches[0].clientX - sx);
    el.style.transform = `translateX(${dx}px)`;
    const under = stack.length > 1 ? stack[stack.length - 2] : $('#views');
    const k = dx / innerWidth; under.classList.add('drag'); under.style.transform = `translateX(${-22 + 22 * k}%)`; under.style.filter = `brightness(${.55 + .45 * k})`;
  }, { passive: true });
  el.addEventListener('touchend', () => {
    if (sx === null) return; sx = null; el.classList.remove('drag');
    const under = stack.length > 1 ? stack[stack.length - 2] : $('#views'); under.classList.remove('drag');
    const v = dx / (performance.now() - t0);
    if (dx > innerWidth * .33 || v > .6) popScreen(); else { el.style.transform = ''; under.style.transform = ''; under.style.filter = ''; }
  });
}

/* ---------------- shared pieces ---------------- */
const badge = (t, cls = '') => `<span class="badge ${cls}" style="--tc:${t.color}">${esc(t.badge)}</span>`;
function labRow(l, i, { showTopic = false } = {}) {
  const t = topicOf(l.topic), d = S.done[l.id], open = unlocked(l.week), nx = nextLab();
  const isNext = nx && nx.id === l.id;
  const state = d ? 'done' : !open ? 'locked' : isNext ? 'next' : 'open';
  const pill = d ? `<span class="pill ok">${I.check} Done</span>` : !open ? `<span class="pill">${I.lock} Week ${l.week}</span>` : isNext ? `<span class="pill pu">Up next</span>` : `<span class="pill pu soft">Lab ${labNo(l)} of ${labsOf(l.topic).length}</span>`;
  return `<button class="row lab-row ${state} rise" style="--i:${i}" data-lab="${l.id}">
    <span class="num">${d ? I.check : labNo(l)}</span>
    <span class="row-main"><span class="row-title">${esc(l.title)}</span><span class="row-sub">${showTopic ? esc(t.name) + ' · ' : ''}${l.min} min${d && d.help ? ' · with help' : ''}</span></span>
    ${pill}<span class="chev">${I.chev}</span></button>`;
}
function bindLabRows(root) {
  $$('.lab-row', root).forEach(b => b.onclick = () => {
    const l = labById(b.dataset.lab);
    if (!unlocked(l.week)) { shake(b); toast(`Week ${l.week} opens ${fmtD(weekStart(l.week))}, or sooner when you finish Week ${l.week - 1}.`); return; }
    openLab(l.id);
  });
}

/* ---------------- HOME ---------------- */
function renderHome() {
  const v = $('#v-home'), w = focusWeek(), wl = weekLabs(w), dc = doneCount(wl), st = streak(), nx = nextLab();
  const allDone = !nx && LABS.every(l => S.done[l.id]);
  const mon = weekStart(w), set = new Set(S.days);
  const dots = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => { const ds = dstr(addDays(mon, i)); return `<span class="wd ${set.has(ds) ? 'on' : ''} ${ds === today() ? 'today' : ''}">${d}</span>`; }).join('');
  const earlier = ORDER.filter(l => l.week < w && !S.done[l.id]);
  const mins = wl.filter(l => !S.done[l.id]).reduce((a, l) => a + l.min, 0);
  const byTopic = TOPICS.map(t => ({ t, labs: wl.filter(l => l.topic === t.id) }));
  const RS = isDesk() ? 148 : 116;
  v.innerHTML = `
  <header class="top rise" style="--i:0">
    <div><div class="eyebrow">Week ${w} · ${weekRange(w)}</div><h1>Your study week</h1></div>
    <button class="streak ${set.has(today()) ? 'lit' : ''}" id="streakBtn" aria-label="Streak ${st} days">${I.flame}<b>${st}</b></button>
  </header>
  <div class="home-grid">
  <div class="hcol-a">
  <section class="card hero rise" style="--i:1">
    <div class="hero-ring">${ring(wl.length ? dc / wl.length : 0, RS, isDesk() ? 12 : 11)}<div class="ring-mid"><b data-count="${dc}">${dc}</b><span>of ${wl.length}</span></div></div>
    <div class="hero-txt">
      <h2>${dc === wl.length ? 'Week complete!' : `Completed ${dc} of ${wl.length}`}</h2>
      <p>${dc === wl.length ? 'Great stacking. Review or read the digest.' : `About ${mins} min left this week, roughly ${Math.round(mins / Math.max(1, wl.length - dc))} min a lab.`}</p>
      <div class="wdays">${dots}</div>
    </div>
    ${nx ? `<button class="btn primary wide next-btn" data-lab="${nx.id}"><span class="nb-txt"><small>${nx.week < w ? 'Catch up' : 'Continue'} · ${esc(topicOf(nx.topic).name)}</small>${esc(nx.title)}</span>${I.chev}</button>`
      : allDone ? `<div class="all-done">${I.spark} All ${LABS.length} labs done. New units are on the roadmap in the Labs tab.</div>` : `<div class="all-done">${I.lock} Week ${w + 1} opens ${fmtD(weekStart(w + 1))}. Meanwhile, clear your review deck.</div>`}
  </section>
  ${todayStrip()}
  ${earlier.length ? `<button class="card catch rise" style="--i:2" data-lab="${earlier[0].id}"><span class="catch-ic">${I.review}</span><span><b>${earlier.length} lab${earlier.length > 1 ? 's' : ''} from earlier weeks</b><small>Labs stack on each other, so start with ${esc(earlier[0].title)}.</small></span>${I.chev}</button>` : ''}
  </div>
  <div class="blk prog"><h3 class="sec rise" style="--i:3">Progress by topic</h3>
  <section class="card list rise" style="--i:4"><div class="grp-head prog-h"><span>Progress by topic</span><span class="dim">${Object.keys(S.done).length} of ${LABS.length} labs</span></div>
    ${TOPICS.map(t => { const all = labsOf(t.id), d = doneCount(all); return `<button class="tp-row" data-topic="${t.id}">${badge(t, 'sm')}<span class="tp-main"><span class="tp-top"><span>${esc(t.name)}</span><span class="mono">${d}/${all.length}</span></span><span class="bar"><i style="background:${t.color}" data-w="${(d / all.length) * 100}"></i></span></span></button>`; }).join('')}
  </section></div>
  <div class="blk week"><div class="sec-row rise" style="--i:5"><h3 class="sec">This week's labs</h3><span class="mono dim">${dc} of ${wl.length} done</span></div>
  <div class="wk-groups">${byTopic.map((g, gi) => `<section class="card list grp rise" style="--i:${6 + gi}"><div class="grp-head">${badge(g.t, 'xs')}<span>${esc(g.t.name)}</span><span class="dim grp-n">${doneCount(g.labs)}/${g.labs.length}</span></div>${g.labs.map((l, i) => labRow(l, i)).join('')}</section>`).join('')}</div></div>
  <div class="teasers">
  <button class="card teaser rise" style="--i:12" id="newsTeaser"><span class="teaser-ic">${I.news}</span><span><small>${esc(NEWS.week)}</small><b>Security digest: ${NEWS.items.length} stories</b><span class="teaser-sub">${esc(NEWS.items[0].title)}</span></span>${I.chev}</button>
  </div></div>
  <div class="foot-note">${syncMode === 'account' ? 'Progress saved to your Claude account.' : 'Progress saved on this device.'}</div>`;
  bindLabRows(v);
  $$('.next-btn, .catch', v).forEach(b => b.onclick = () => openLab(b.dataset.lab));
  $$('.tp-row', v).forEach(b => b.onclick = () => openTopic(b.dataset.topic));
  $('#newsTeaser', v).onclick = () => setTab('news');
  const rt = $('#reviewTeaser', v); if (rt) rt.onclick = () => setTab('review');
  $$('.td', v).forEach(b => b.onclick = () => { const k = b.dataset.go; pop(b); if (k === 'quiz') startQuiz(); else if (k === 'review') setTab('review'); else openCase(b.dataset.case); });
  $('#streakBtn', v).onclick = () => { pop($('#streakBtn svg')); toast(st ? `${st}-day streak. Do one lab a day to keep it going.` : 'Finish a lab today to start a streak.'); };
  countUp(v); fillBars(v);
}

function todayStrip() {
  const qd = quizDone(), due = dueItems().length, c = nextCase() || CASES[CASES.length - 1], cAt = c ? (S.cstep[c.id] || 0) : 0, allCases = !nextCase();
  const nxtDue = S.review.filter(r => !isDue(r)).map(r => r.due).sort()[0];
  const tile = (go, cls, ic, title, sub, extra = '') => `<button class="td ${cls}" data-go="${go}" ${extra}><span class="td-ic">${ic}</span><b>${title}</b><small>${sub}</small></button>`;
  return `<section class="tdy rise" style="--i:2" aria-label="Today">
    ${tile('quiz', 'qz' + (qd ? ' done' : ''), qd ? I.check : I.bulb, 'Daily quiz', qd ? `Done · ${S.quiz.score}/${S.quiz.n || 5}` : '5 questions')}
    ${tile('review', 'rv' + (due ? ' hot' : ''), I.review, 'Review', due ? `${due} due now` : nxtDue ? `Next ${relDay(nxtDue)}` : 'All clear')}
    ${c ? tile('case', 'cs' + (allCases ? ' done' : ''), allCases ? I.check : I.case, allCases ? 'Cases' : `Case ${CASES.indexOf(c) + 1}`, allCases ? 'All solved' : cAt ? `Step ${cAt + 1} of ${c.steps.length}` : esc(c.title), `data-case="${c.id}"`) : ''}
  </section>`;
}
function reviewTeaser() {
  if (!S.review.length) return '';
  const due = dueItems().length, nxt = S.review.filter(r => !isDue(r)).map(r => r.due).sort()[0];
  const title = due ? `${due} thing${due > 1 ? 's' : ''} due today` : `${S.review.length} coming back soon`;
  const sub = due ? 'Missed answers return after 1, 3 and 7 days.' : `Next one is due ${relDay(nxt)}.`;
  return `<button class="card teaser rise" style="--i:13" id="reviewTeaser"><span class="teaser-ic rv">${I.review}</span><span><small>Review deck</small><b>${title}</b><span class="teaser-sub">${sub}</span></span>${I.chev}</button>`;
}
function quizTeaser() {
  const d = quizDone();
  return `<button class="card teaser quiz-t ${d ? 'done' : ''} rise" style="--i:11" id="quizTeaser"><span class="teaser-ic qz">${d ? I.check : I.bulb}</span><span><small>Daily quiz · 5 min</small><b>${d ? `Done today · ${S.quiz.score} of ${S.quiz.n || 5}` : '5 mixed questions'}</b><span class="teaser-sub">${d ? 'Nice. Want another round? Tap to go again.' : 'Keeps your streak alive on busy days.'}</span></span>${I.chev}</button>`;
}
function relDay(ds) {
  if (!ds) return '';
  const n = Math.round((parseD(ds) - parseD(today())) / 864e5);
  if (n <= 0) return 'today'; if (n === 1) return 'tomorrow';
  return n < 7 ? parseD(ds).toLocaleDateString(undefined, { weekday: 'long' }) : fmtD(parseD(ds));
}

/* ---------------- LABS ---------------- */
function renderLabs() {
  const v = $('#v-labs'), nx = nextLab();
  v.innerHTML = `
  <header class="top rise" style="--i:0"><div><div class="eyebrow">${LABS.length} labs · ${WEEKS} weeks</div><h1>Code labs</h1></div></header>
  <p class="lead rise" style="--i:1">Short hands-on labs. Read the analogy, watch it work, then type the answer yourself and get checked.</p>
  ${casesBlock()}
  <div class="topic-grid">${TOPICS.map((t, i) => { const all = labsOf(t.id), d = doneCount(all), isNext = nx && nx.topic === t.id; return `
    <button class="card topic rise ${isNext ? 'hot' : ''}" style="--i:${i + 2};--tc:${t.color}" data-topic="${t.id}">
      ${badge(t, 'lg')}
      <span class="topic-main"><span class="topic-top"><b>${esc(t.name)}</b>${isNext ? '<span class="pill pu">Next</span>' : d === all.length ? `<span class="pill ok">${I.check} Done</span>` : ''}</span>
      <span class="topic-blurb">${esc(t.blurb)}</span>
      <span class="topic-prog"><span class="bar"><i style="background:${t.color}" data-w="${d / all.length * 100}"></i></span><span class="mono dim">${d} of ${all.length}</span></span></span>
    </button>`; }).join('')}</div>
  <div class="dashed rise" style="--i:8">New units unlock week by week. More after Week ${WEEKS}.</div>`;
  $$('.topic', v).forEach(b => b.onclick = () => openTopic(b.dataset.topic));
  bindCaseRows(v);
  fillBars(v);
}
function openTopic(tid) {
  const t = topicOf(tid);
  const el = h(`<div class="screen"><div class="scr-scroll"></div></div>`);
  const draw = () => {
    const all = labsOf(tid), d = doneCount(all);
    $('.scr-scroll', el).innerHTML = `
    <div class="navbar"><button class="icon-btn back" aria-label="Back">${I.back}</button><span class="nav-title">${esc(t.name)}</span><span style="width:44px"></span></div>
    <section class="topic-hero rise" style="--i:0;--tc:${t.color}">${badge(t, 'xl')}<div><h1>${esc(t.name)} units</h1><p>${esc(t.blurb)}</p></div></section>
    <div class="sec-row rise" style="--i:1"><h3 class="sec">Units</h3><span class="mono dim">${d} of ${all.length} labs done</span></div>
    <div class="unit-grid">${[...new Set(all.map(l => l.week))].map((w, wi) => `<section class="card list rise" style="--i:${2 + wi}"><div class="grp-head"><span>Week ${w}</span><span class="dim">${weekRange(w)}</span>${!unlocked(w) ? `<span class="pill sm">${I.lock} Locked</span>` : ''}</div>${all.filter(l => l.week === w).map((l, i) => labRow(l, i)).join('')}</section>`).join('')}</div>
    <div class="sec-row rise" style="--i:7"><h3 class="sec">Coming next</h3></div>
    <section class="card list rise roadmap" style="--i:8">${ROADMAP[tid].map((n, i) => `<div class="row soon"><span class="num">${all.length + i + 1}</span><span class="row-main"><span class="row-title">${esc(n)}</span></span><span class="pill out">Soon</span></div>`).join('')}</section>
    <div class="dashed rise" style="--i:9">More units after these, one at a time.</div>`;
    $('.back', el).onclick = popScreen;
    bindLabRows(el); fillBars(el);
  };
  el._refresh = draw; draw(); push(el);
}

/* ---------------- VIZ PLAYER ---------------- */
function vizUI(viz) {
  const el = h(`<div class="viz">
    <div class="viz-code"><div class="viz-bar"><span class="vdot"></span><span>${esc(viz.file)}</span></div><ol>${viz.code.map(l => `<li><span>${hlLine(l, viz.lang) || '&nbsp;'}</span></li>`).join('')}</ol></div>
    <div class="viz-stage"><svg class="viz-edges"></svg><div class="viz-items"></div></div>
    <div class="viz-cap"><span></span></div>
    <div class="viz-ctl"><button class="icon-btn sm prev" aria-label="Previous step">${I.back}</button><div class="vdots">${viz.steps.map(() => '<i></i>').join('')}</div><button class="icon-btn sm playb" aria-label="Play">${I.pause}</button><button class="icon-btn sm nextb" aria-label="Next step">${I.chev}</button></div></div>`);
  const stage = $('.viz-stage', el), items = $('.viz-items', el), svg = $('.viz-edges', el), cap = $('.viz-cap span', el);
  const states = []; let cur = { m: new Map(), e: [] };
  for (const st of viz.steps) {
    const m = new Map([...cur.m].map(([k, v]) => [k, { ...v }]));
    (st.rm || []).forEach(id => m.delete(id));
    (st.add || []).forEach(it => m.set(it.id, { ...it }));
    Object.entries(st.set || {}).forEach(([id, p]) => m.has(id) && Object.assign(m.get(id), p));
    cur = { m, e: st.e ? st.e : cur.e };
    states.push({ ...cur, ln: st.ln, cap: st.cap });
  }
  const live = new Map(), edges = new Map();
  const PX = x => 7 + x * .86, PY = y => 9 + y * .82;
  let W = 300, H = 200, idx = -1, timer = null, playing = false, raf = null;
  const ro = new ResizeObserver(() => { W = stage.clientWidth; H = stage.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); place(1); });
  ro.observe(stage);
  function itemHTML(it) {
    if (it.t === 'node') return `<div class="vi-in node c-${it.c}">${esc(it.l)}</div>`;
    if (it.t === 'chip') return `<div class="vi-in chip c-${it.c}">${esc(it.l)}</div>`;
    if (it.t === 'txt') return `<div class="vi-in vtxt">${esc(it.l)}</div>`;
    return `<div class="vi-in vbox c-${it.c}"><span class="vb-n">${esc(it.n)}</span><span class="vb-v">${esc(it.l)}</span></div>`;
  }
  function place(k) {
    for (const o of live.values()) {
      const x = o.fx + (o.tx - o.fx) * k, y = o.fy + (o.ty - o.fy) * k; o.x = x; o.y = y;
      o.el.style.transform = `translate(${PX(x) / 100 * W}px,${PY(y) / 100 * H}px)`;
    }
    for (const [key, ln] of edges) {
      const [a, b] = key.split('>'), A = live.get(a), B = live.get(b);
      if (!A || !B) continue;
      ln.setAttribute('x1', PX(A.x) / 100 * W); ln.setAttribute('y1', PY(A.y) / 100 * H); ln.setAttribute('x2', PX(B.x) / 100 * W); ln.setAttribute('y2', PY(B.y) / 100 * H);
    }
  }
  function go(i, instant) {
    if (i < 0 || i >= states.length) return;
    idx = i; const s = states[i], q = instant || RM();
    $$('.viz-code li', el).forEach((li, n) => li.classList.toggle('on', Array.isArray(s.ln) ? s.ln.includes(n) : s.ln === n));
    $$('.vdots i', el).forEach((d, n) => { d.classList.toggle('on', n === i); d.classList.toggle('past', n < i); });
    if (q) cap.textContent = s.cap;
    else { cap.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 140, fill: 'forwards' }).onfinish = () => { cap.textContent = s.cap; cap.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }); }; }
    for (const [id, it] of s.m) {
      let o = live.get(id);
      if (!o) {
        const e = h(`<div class="vi">${itemHTML(it)}</div>`); items.append(e);
        o = { el: e, x: it.x, y: it.y, fx: it.x, fy: it.y, tx: it.x, ty: it.y, sig: JSON.stringify(it) }; live.set(id, o);
        if (!q) e.firstElementChild.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.08)', offset: .7 }, { opacity: 1, transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
      } else {
        o.fx = o.x; o.fy = o.y; o.tx = it.x; o.ty = it.y;
        const sig = JSON.stringify({ ...it, x: 0, y: 0 }), old = JSON.stringify({ ...JSON.parse(o.sig), x: 0, y: 0 });
        if (sig !== old) { o.el.innerHTML = itemHTML(it); if (!q) o.el.firstElementChild.animate([{ transform: 'scale(.85)', filter: 'brightness(1.8)' }, { transform: 'scale(1.06)', offset: .6 }, { transform: 'scale(1)', filter: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
        o.sig = JSON.stringify(it);
      }
    }
    for (const [id, o] of [...live]) if (!s.m.has(id)) {
      live.delete(id);
      if (q) o.el.remove(); else o.el.firstElementChild.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.5)' }], { duration: 260, fill: 'forwards' }).onfinish = () => o.el.remove();
    }
    const want = new Set(s.e.map(([a, b]) => a + '>' + b));
    for (const [k, ln] of [...edges]) if (!want.has(k)) { edges.delete(k); ln.classList.add('out'); setTimeout(() => ln.remove(), 300); }
    for (const k of want) if (!edges.has(k)) { const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); ln.setAttribute('class', 'edge' + (q ? '' : ' grow')); svg.append(ln); edges.set(k, ln); }
    cancelAnimationFrame(raf);
    if (q) { for (const o of live.values()) { o.fx = o.tx; o.fy = o.ty; } place(1); return; }
    const t0 = performance.now(), dur = 700;
    const tick = t => { const k = Math.min(1, (t - t0) / dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; place(e); if (k < 1) raf = requestAnimationFrame(tick); };
    place(0); raf = requestAnimationFrame(tick);
  }
  const playBtn = $('.playb', el);
  function setPlaying(p) { playing = p; playBtn.innerHTML = p ? I.pause : (idx >= states.length - 1 ? I.replay : I.play); playBtn.setAttribute('aria-label', p ? 'Pause' : 'Play'); }
  function play() {
    clearInterval(timer); if (idx >= states.length - 1) go(0); setPlaying(true);
    timer = setInterval(() => { if (idx >= states.length - 1) { clearInterval(timer); setPlaying(false); return; } go(idx + 1); }, 2400);
  }
  function stop() { clearInterval(timer); setPlaying(false); }
  playBtn.onclick = () => playing ? stop() : play();
  $('.prev', el).onclick = () => { stop(); go(Math.max(0, idx - 1)); };
  $('.nextb', el).onclick = () => { stop(); go(Math.min(states.length - 1, idx + 1)); };
  $$('.vdots i', el).forEach((d, n) => d.onclick = () => { stop(); go(n); });
  return { el, start() { go(0); if (!RM()) play(); else setPlaying(false); }, stop, destroy() { stop(); ro.disconnect(); cancelAnimationFrame(raf); } };
}

/* ---------------- TASK BOX ---------------- */
const KEYS = {
  sh: ['|', '-', '--', '/', '"', "'", '*', '.', ':', '~', '='],
  py: ['⇥', '(', ')', '"', ':', '[', ']', '{', '}', '=', '.', '_'],
  hcl: ['⇥', '{', '}', '"', '=', '.', '_'],
  docker: ['[', ']', '"', ',', ':', '/', '.', '-'],
  yaml: ['⇥', ':', '-', '"'],
  spl: ['|', '=', '"', '*', '-', '(', ')', ','],
  kql: ['|', '==', '"', '(', ')', ',', '>', '.'],
  ps: ['-', '"', "'", '(', ')', '.', '|', '$'],
  text: []
};
const MULTI = { py: 1, hcl: 1, docker: 1, yaml: 1, kql: 1 };
const PROMPT = {
  sh: `<span class="ps1">you@wsl<span class="dim">:</span><span class="cwd">~</span><span class="dim">$</span></span>`,
  spl: `<span class="ps1"><span class="cwd">search</span><span class="dim">›</span></span>`,
  ps: `<span class="ps1">PS <span class="cwd">C:\\&gt;</span></span>`,
  text: `<span class="ps1"><span class="dim">answer ›</span></span>`
};
const BAR = { sh: 'bash · wsl', spl: 'Splunk · search', ps: 'PowerShell', text: 'your notes', kql: 'Sentinel · KQL' };
const PH = { sh: 'Type your command', spl: 'Type your search', ps: 'Type the command', text: 'Type your answer' };
function taskUI(lab, { onSolved, compact } = {}) {
  const t = lab.task, topic = topicOf(lab.topic), multi = !!MULTI[t.mode];
  let level = 0, tries = 0, solved = false, help = false;
  const ps1 = PROMPT[t.mode] || PROMPT.sh;
  const el = h(`<div class="task">
    <p class="task-prompt">${md(t.prompt)}</p>
    <div class="term">
      <div class="term-bar"><i></i><i></i><i></i><span>${esc(t.file || BAR[t.mode] || 'editor')}</span><span class="term-ok">${I.check}</span></div>
      <div class="term-body">
        ${t.given ? `<pre class="given">${hlBlock(t.given, t.mode)}</pre>` : ''}
        <div class="inrow ${multi ? 'multi' : ''} m-${t.mode}">${multi ? '' : ps1}<textarea rows="${multi ? (t.rows || 3) : 1}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Your answer" placeholder="${multi ? (t.mode === 'kql' ? 'Type your query here' : 'Type your code here') : (PH[t.mode] || PH.sh)}"></textarea></div>
        ${t.after ? `<pre class="given">${hlBlock(t.after, t.mode)}</pre>` : ''}
        <pre class="term-out" hidden></pre>
      </div>
    </div>
    <div class="keys${(KEYS[t.mode] || KEYS.sh).length ? '' : ' none'}">${(KEYS[t.mode] || KEYS.sh).map(k => `<button class="key" data-k="${esc(k)}" tabindex="-1">${esc(k)}</button>`).join('')}</div>
    <div class="task-actions"><button class="btn ghost hintb">${I.bulb}<span>Hint</span></button><button class="btn primary checkb">Check</button></div>
    <div class="fb" aria-live="polite"></div>
    <div class="hints"></div>
  </div>`);
  const ta = $('textarea', el), term = $('.term', el), fb = $('.fb', el), hints = $('.hints', el), hintb = $('.hintb', el), out = $('.term-out', el);
  const grow = () => { if (multi) { ta.style.height = 'auto'; ta.style.height = Math.max(ta.scrollHeight, 24 * (t.rows || 3)) + 'px'; } };
  ta.addEventListener('input', () => { grow(); fb.classList.remove('show'); term.classList.remove('bad'); });
  ta.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !multi) { e.preventDefault(); doCheck(); return; }
    if (e.key === 'Enter' && multi && (e.metaKey || e.ctrlKey)) { e.preventDefault(); doCheck(); return; }
    if (e.key === 'Enter' && multi) {
      e.preventDefault();
      const before = ta.value.slice(0, ta.selectionStart), line = before.split('\n').pop();
      let ind = line.match(/^\s*/)[0]; if (/[:{[]\s*$/.test(line)) ind += t.mode === 'yaml' ? '  ' : t.mode === 'hcl' ? '  ' : '    ';
      ta.setRangeText('\n' + ind, ta.selectionStart, ta.selectionEnd, 'end'); grow();
    }
    if (e.key === 'Tab' && multi) { e.preventDefault(); ta.setRangeText(t.mode === 'py' ? '    ' : '  ', ta.selectionStart, ta.selectionEnd, 'end'); }
  });
  $$('.key', el).forEach(k => {
    k.addEventListener('pointerdown', e => e.preventDefault());
    k.addEventListener('click', () => {
      let s = k.dataset.k; if (s === '⇥') s = t.mode === 'py' ? '    ' : '  ';
      if (document.activeElement !== ta) ta.focus();
      ta.setRangeText(s, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); pop(k);
    });
  });
  function showFb(ok, html) {
    fb.className = 'fb ' + (ok ? 'ok' : 'no');
    fb.innerHTML = `<span>${html}</span>`;
    requestAnimationFrame(() => fb.classList.add('show'));
    setTimeout(() => reveal(fb), 260);
  }
  async function typeOut(text) {
    out.hidden = false; out.textContent = '';
    if (RM()) { out.textContent = text; return; }
    const step = Math.max(1, Math.round(text.length / 60));
    for (let i = 0; i < text.length; i += step) { out.textContent = text.slice(0, i + step); await sleep(14); }
  }
  function doCheck() {
    if (solved) return;
    const r = Checker.check(t, ta.value);
    if (r.ok) {
      solved = true; S.right++; save();
      term.classList.remove('bad'); term.classList.add('good');
      ta.readOnly = true;
      if (t.cwd) { const c = $('.cwd', el); if (c) c.textContent = t.cwd; }
      showFb(true, `<b>${tries ? 'Got it!' : 'Correct, first try!'}</b> ${tries ? 'Nice recovery. That\'s how it sticks.' : 'Clean.'}`);
      typeOut(t.out || '');
      const [x, y] = centerOf($('.checkb', el)); burst(x, y, 46, .8);
      $('.checkb', el).textContent = 'Solved'; $('.checkb', el).disabled = true; hintb.disabled = true;
      onSolved && onSolved({ ok: true, help, firstTry: !tries && !level });
    } else {
      tries++; S.wrong++; save();
      term.classList.remove('bad'); void term.offsetWidth; term.classList.add('bad'); shake(term);
      showFb(false, `<b>Not quite.</b> ${esc(r.why)}`);
      if (tries === 1) onSolved && onSolved({ ok: false, wrongOnce: true });
      if (tries >= 2 && level < 3) hintb.classList.add('nudge');
    }
  }
  $('.checkb', el).onclick = doCheck;
  const labels = ['Hint', 'Bigger hint', 'Show solution'];
  hintb.onclick = () => {
    hintb.classList.remove('nudge');
    if (level < 2) {
      hints.append(h(`<div class="hint-card"><span class="hint-n">${level === 0 ? 'Hint' : 'Bigger hint'}</span>${md(t.hints[level])}</div>`));
      level++; $('span', hintb).textContent = labels[level];
    } else if (level === 2) {
      level = 3; help = true;
      const sc = h(`<div class="hint-card sol"><span class="hint-n">Solution</span><pre>${hlBlock(t.sol, t.mode)}</pre><button class="btn ghost sm usesol">Put it in the box</button><p class="dim small">Type it yourself if you can: your fingers remember better than your eyes. This one goes in your review deck.</p></div>`);
      hints.append(sc);
      $('.usesol', sc).onclick = () => { ta.value = t.sol; grow(); ta.focus(); };
      hintb.disabled = true; $('span', hintb).textContent = 'Solution shown';
      onSolved && onSolved({ ok: false, solutionShown: true });
    }
    const last = hints.lastElementChild; requestAnimationFrame(() => last.classList.add('show'));
    setTimeout(() => reveal(last), 160);
  };
  return { el, focus() { if (matchMedia('(hover:hover)').matches) ta.focus({ preventScroll: true }); }, get solved() { return solved; }, get help() { return help; } };
}

/* ---------------- QUESTION ---------------- */
function questionUI(q, i, onAnswer) {
  const el = h(`<div class="q card"><div class="q-n">Question ${i + 1}</div><p class="q-text">${md(q.q)}</p><div class="opts">${q.o.map((o, k) => `<button class="opt" data-k="${k}"><span class="opt-l">${'ABC'[k]}</span><span>${esc(o)}</span></button>`).join('')}</div><div class="why"></div></div>`);
  let answered = false;
  $$('.opt', el).forEach(b => b.onclick = () => {
    if (answered) return; answered = true;
    const k = +b.dataset.k, ok = k === q.a;
    $$('.opt', el).forEach(x => { x.disabled = true; if (+x.dataset.k === q.a) x.classList.add('right'); });
    if (!ok) { b.classList.add('wrong'); shake(b); } else { pop(b); const [x, y] = centerOf(b); burst(x, y, 24, .6); }
    const why = $('.why', el);
    why.innerHTML = `<span><b>${ok ? 'Right.' : 'Not this one.'}</b> ${md(q.why)}</span>`;
    why.classList.add(ok ? 'ok' : 'no'); requestAnimationFrame(() => why.classList.add('show')); setTimeout(() => reveal(why), 300);
    ok ? S.right++ : S.wrong++; save();
    onAnswer(ok);
  });
  return el;
}

/* ---------------- LAB ---------------- */
const STEPS = ['Analogy', 'Learn', 'See it', 'Try it', 'Check', 'Done'];
function openLab(id, { fromLab } = {}) {
  const lab = labById(id), t = topicOf(lab.topic);
  const el = h(`<div class="screen lab" style="--tc:${t.color}">
    <div class="lab-top">
      <button class="icon-btn back" aria-label="Close lab">${I.x}</button>
      <div class="lab-meta">${badge(t, 'xs')}<span class="pill pu">Lab ${labNo(lab)} of ${labsOf(lab.topic).length}</span></div>
      <span class="mins mono">${lab.min} min</span>
    </div>
    <div class="seg">${STEPS.map(s => `<span><i></i><em>${s}</em></span>`).join('')}</div>
    <div class="panes"></div>
    <div class="lab-foot"><span class="kb-hint"><kbd>←</kbd><kbd>→</kbd> steps <kbd>A</kbd><kbd>B</kbd><kbd>C</kbd> answer <kbd>Esc</kbd> close</span><button class="btn ghost backb" aria-label="Previous step">${I.back}</button><button class="btn primary go">Continue</button></div>
  </div>`);
  const panes = $('.panes', el), go = $('.go', el), backb = $('.backb', el);
  el._key = e => {
    if (e.key === 'ArrowRight' && !go.disabled) { go.click(); return true; }
    if (e.key === 'ArrowLeft' && step > 0 && step < 5) { backb.click(); return true; }
    if (e.key === 'Enter' && !go.disabled && step !== 3) { go.click(); return true; }
  };
  let step = 0, solved = false, answered = 0, completed = !!S.done[id], firstTry = false, usedHelp = false;
  const viz = vizUI(lab.viz);
  const task = taskUI(lab, {
    onSolved: r => {
      if (r.ok) { solved = true; firstTry = r.firstTry; usedHelp = r.help; if (!r.help) dropReview(rkey(id, 't')); updateFoot(); }
      else if (r.wrongOnce || r.solutionShown) { addReview(id, 't'); save(); if (r.solutionShown) { solved = true; usedHelp = true; updateFoot(); } }
    }
  });
  const P = [];
  P[0] = h(`<div class="pane"><div class="pane-in center">
      <div class="orbit">${badge(t, 'xl')}<span class="o1"></span><span class="o2"></span></div>
      <div class="eyebrow">Everyday analogy</div>
      <p class="analogy">${md(lab.analogy)}</p>
      <div class="today"><span class="dim">Today's lab</span><b>${esc(lab.title)}</b></div>
      <ol class="flow">${STEPS.slice(1, 5).map(s => `<li>${s}</li>`).join('')}</ol>
    </div></div>`);
  P[1] = h(`<div class="pane"><div class="pane-in wide learn-grid">
      <div class="learn-txt"><div class="eyebrow">Learn</div><h2>${esc(lab.title)}</h2>
      ${lab.learn.map(p => `<p class="body">${md(p)}</p>`).join('')}
      <p class="tapnote">${I.book}<span><span class="tap-m">Tap</span><span class="tap-d">Click</span> a dotted word to see what it means.</span></p></div>
      <div class="learn-steps"><h3 class="sec">Step by step</h3>
      <ol class="steps">${lab.steps.map((s, i) => `<li style="--i:${i}"><span class="sn">${i + 1}</span><span>${md(s)}</span></li>`).join('')}</ol></div>
    </div></div>`);
  P[2] = h(`<div class="pane"><div class="pane-in wide"><div class="eyebrow">See it</div><h2>Watch it work</h2></div></div>`);
  $('.pane-in', P[2]).append(viz.el);
  P[3] = h(`<div class="pane"><div class="pane-in wide try-grid"><div class="try-main"><div class="eyebrow">Try it</div><h2>Your turn</h2></div>
    <aside class="recap"><div class="recap-card card"><div class="recap-h">${I.book}<span>Quick recap</span></div><ol class="recap-steps">${lab.steps.map((s, i) => `<li><span class="sn">${i + 1}</span><span>${md(s)}</span></li>`).join('')}</ol></div>
    ${lab.wsl ? `<p class="wsl">${I.term}<span><b>Try it for real:</b> ${esc(lab.wsl)}</span></p>` : ''}</aside></div></div>`);
  $('.try-main', P[3]).append(task.el);
  P[4] = h(`<div class="pane"><div class="pane-in wide"><div class="eyebrow">Check</div><h2>Quick check</h2><div class="q-grid"></div></div></div>`);
  lab.check.forEach((q, i) => $('.q-grid', P[4]).append(questionUI(q, i, ok => { answered++; if (!ok) addReview(id, 'q', i); else dropReview(rkey(id, 'q', i)); updateFoot(); })));
  P[5] = h(`<div class="pane"><div class="pane-in center done-pane"></div></div>`);
  P.forEach(p => panes.append(p));

  function drawDone() {
    const w = lab.week, wl = weekLabs(w), dc = doneCount(wl), st = streak(), gained = el._gained || 0;
    $('.done-pane', P[5]).innerHTML = `
      <div class="done-ring">${ring(1, 132, 10, 'ok')}<span class="done-check">${I.check}</span></div>
      <h2>Lab complete</h2>
      <div class="chips"><span class="chip-xp">+${gained} XP</span><span class="chip-st">${I.flame}${st} day streak</span></div>
      <div class="card soc"><div class="soc-h">${I.shield}<span>On the job</span></div><p>${md(lab.soc)}</p></div>
      <div class="card wk"><div class="wk-top"><span>Week ${w}</span><span class="mono">${dc} of ${wl.length}</span></div><span class="bar"><i data-w="${dc / wl.length * 100}"></i></span></div>`;
    fillBars(P[5]);
  }
  function complete() {
    if (!S.done[id]) {
      const gained = 20 + (firstTry && !usedHelp ? 5 : 0);
      S.done[id] = { at: today(), help: usedHelp ? 1 : 0 };
      markToday();
      S.xp += gained; S.best = Math.max(S.best || 0, streak());
      el._gained = gained; save();
    } else el._gained = 0;
    completed = true;
  }
  function updateFoot() {
    backb.classList.toggle('hide', step === 0 || step === 5);
    const labels = ['Got it', 'Show me', 'Try it myself', solved ? 'Continue' : 'Solve it to continue', answered >= lab.check.length ? 'Finish lab' : 'Answer to continue', ''];
    go.disabled = (step === 3 && !solved) || (step === 4 && answered < lab.check.length);
    if (step === 5) { const nx = nextLab(); go.textContent = nx ? 'Next lab' : 'Back to plan'; go.dataset.next = nx ? nx.id : ''; }
    else go.textContent = labels[step];
  }
  function show(n, dir = 1) {
    const old = P[step], nu = P[n];
    if (n === 2) viz.start(); else viz.stop();
    if (n === 5) { complete(); drawDone(); }
    step = n;
    if (!S.done[id] && n < 5) { S.lstep = S.lstep || {}; if (n > 0) S.lstep[id] = n; }
    if (n === 5 && S.lstep && S.lstep[id]) { delete S.lstep[id]; save(); }
    $$('.seg span', el).forEach((s, i) => { s.classList.toggle('on', i === n); s.classList.toggle('past', i < n); });
    if (old !== nu) {
      old.classList.remove('cur'); nu.classList.add('cur'); nu.scrollTop = 0;
      if (!RM()) {
        old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 40}px)` }], { duration: 260, easing: 'cubic-bezier(.4,0,1,1)' });
        nu.animate([{ opacity: 0, transform: `translateX(${dir * 56}px)` }, { opacity: 1, transform: 'none' }], { duration: 440, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
    }
    if (n === 1) $$('.steps li', nu).forEach(li => li.classList.add('in'));
    if (n === 3) setTimeout(() => task.focus(), 450);
    if (n === 5) {
      const ok = $('.done-ring', P[5]);
      setTimeout(() => { const [x, y] = centerOf(ok); burst(x, y, el._gained ? 120 : 40, 1.2); pop($('.chip-st', P[5])); }, RM() ? 0 : 420);
    }
    updateFoot();
  }
  P[0].classList.add('cur'); $$('.seg span', el)[0].classList.add('on');
  const resumeAt = !S.done[id] ? Math.min((S.lstep || {})[id] || 0, 3) : 0;
  go.onclick = () => {
    if (go.disabled) return;
    if (step < 5) show(step + 1, 1);
    else { const nx = go.dataset.next; popScreen(); if (nx) setTimeout(() => openLab(nx), RM() ? 0 : 380); }
  };
  backb.onclick = () => step > 0 && show(step - 1, -1);
  $('.back', el).onclick = popScreen;
  el._cleanup = () => { viz.destroy(); if (!S.done[id] && step > 0) save(); };
  updateFoot(); push(el);
  if (resumeAt > 0) { setTimeout(() => { show(resumeAt, 1); toast(`Picked up where you left off: ${STEPS[resumeAt]}.`); }, RM() ? 0 : 380); }
}

/* ---------------- REVIEW ---------------- */
function reviewLabel(r) { const l = labById(r.lab); return r.k === 't' ? 'Typing task' : `Check question ${r.qi + 1}`; }
function reviewSnippet(r) { const l = labById(r.lab); return r.k === 't' ? l.task.prompt.replace(/\*\*/g, '') : l.check[r.qi].q; }
function rvRow(r, i) {
  const l = labById(r.lab), t = topicOf(l.topic);
  const when = isDue(r) ? '<span class="pill due">Due</span>' : `<span class="pill soon">${esc(relDay(r.due))}</span>`;
  return `<div class="row rv-row" style="--i:${i}">${badge(t, 'xs')}<span class="row-main"><span class="row-title">${esc(reviewSnippet(r))}</span><span class="row-sub">${esc(l.title)} · ${reviewLabel(r)} · round ${Math.min(r.stage + 1, GAPS.length)} of ${GAPS.length}</span></span>${when}</div>`;
}
function renderReview() {
  const v = $('#v-review'), due = dueItems(), later = S.review.filter(r => !isDue(r)).sort((a, b) => a.due < b.due ? -1 : 1), n = due.length;
  v.innerHTML = `
  <header class="top rise" style="--i:0"><div><div class="eyebrow">Spaced practice</div><h1>Review</h1></div></header>
  <p class="lead rise" style="--i:1">Anything you miss comes back tomorrow, then 3 days later, then a week later. Get it right all three times and it leaves your deck for good.</p>
  <div class="rv-grid">
  <div class="rv-col">
  ${n ? `<section class="card rv-hero rise" style="--i:2"><div class="rv-count"><b data-count="${n}">${n}</b><span>due now</span></div><button class="btn primary" id="startRv">Start review</button></section>
  <h3 class="sec rise" style="--i:3">Due now</h3>
  <section class="card list rise" style="--i:4">${due.map(rvRow).join('')}</section>`
    : `<section class="empty rise" style="--i:2"><div class="empty-ic">${I.check}</div><h2>${S.review.length ? 'Nothing due today' : 'Deck is clear'}</h2><p>${S.review.length ? `You have ${S.review.length} coming back later. Spacing them out is what makes them stick.` : 'Nothing to review right now. Mistakes you make in labs and quizzes show up here, so they never slip away.'}</p>${quizDone() ? `<button class="btn ghost" id="goPlan">Back to this week's plan</button>` : `<button class="btn primary" id="goQuiz">Take today's 5-minute quiz</button>`}</section>`}
  </div>
  ${later.length ? `<div class="rv-col"><div class="sec-row rise" style="--i:5"><h3 class="sec">Coming up</h3><button class="btn ghost sm" id="earlyRv">Practice early</button></div>
  <section class="card list rise" style="--i:6">${later.map(rvRow).join('')}</section>
  <p class="dim small rise" style="--i:7">Practicing early is fine. A miss still sends it back to tomorrow, but a right answer won't skip the wait.</p></div>` : ''}
  </div>`;
  const s = $('#startRv', v); if (s) s.onclick = () => startReview(due);
  const e = $('#earlyRv', v); if (e) e.onclick = () => startReview(later, true);
  const g = $('#goPlan', v); if (g) g.onclick = () => setTab('home');
  const q = $('#goQuiz', v); if (q) q.onclick = startQuiz;
  countUp(v);
}
/* A run of cards: used by review and by the daily quiz. items: [{lab, k, qi, key?}] */
function runDeck(items, { title, early, quiz } = {}) {
  const queue = [...items]; let i = 0, good = 0;
  const el = h(`<div class="screen lab rv${quiz ? ' quiz' : ''}"><div class="lab-top"><button class="icon-btn back" aria-label="Close">${I.x}</button><div class="lab-meta"><span class="pill pu rvpos"></span></div><span class="mins mono rvleft"></span></div><div class="rvbar"><i></i></div><div class="panes"></div><div class="lab-foot"><span class="kb-hint"><kbd>A</kbd><kbd>B</kbd><kbd>C</kbd> answer <kbd>Enter</kbd> next <kbd>Esc</kbd> close</span><button class="btn primary go" disabled>Next</button></div></div>`);
  const panes = $('.panes', el), go = $('.go', el);
  const tally = () => { $('.rvleft', el).textContent = quiz ? `${good} right` : `${good} passed`; };
  function card() {
    const r = queue[i], l = labById(r.lab), t = topicOf(l.topic);
    $('.rvpos', el).textContent = `${title ? title + ' · ' : ''}${i + 1} of ${queue.length}`; tally();
    $('.rvbar i', el).style.width = (i / queue.length * 100) + '%';
    const p = h(`<div class="pane cur"><div class="pane-in"><div class="eyebrow">${badge(t, 'xs')} ${esc(t.name)} · ${esc(l.title)}</div>${quiz ? '' : `<p class="analogy sm">${md(l.analogy)}</p>`}</div></div>`);
    go.disabled = true; go.textContent = i === queue.length - 1 ? 'Finish' : 'Next';
    let graded = false;
    const done = ok => {
      if (graded) return; graded = true;
      if (ok) good++;
      if (quiz) { if (!ok) addReview(r.lab, r.k, r.qi); else S.xp += 4; }
      else { const res = gradeReview(r.key, ok, early); if (ok) S.xp += 5; r.res = res; }
      save(); tally(); go.disabled = false; go.focus({ preventScroll: true });
    };
    if (r.k === 't') {
      const tk = taskUI(l, { onSolved: x => { if (x.ok) done(!x.help); else if (x.solutionShown) done(false); } });
      $('.pane-in', p).append(tk.el); setTimeout(() => tk.focus(), 400);
    } else $('.pane-in', p).append(questionUI(l.check[r.qi], r.qi, ok => done(ok)));
    const old = $('.pane', panes);
    panes.append(p);
    if (old) { if (!RM()) { old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-40px)' }], { duration: 260 }).onfinish = () => old.remove(); } else old.remove(); }
    if (!RM()) p.animate([{ opacity: 0, transform: 'translateX(56px)' }, { opacity: 1, transform: 'none' }], { duration: 440, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  function finish() {
    $('.rvbar i', el).style.width = '100%';
    const n = queue.length, missed = n - good;
    let head, body, xp;
    if (quiz) {
      const first = !quizDone();
      S.quiz = { date: today(), score: good, n }; markToday(); save();
      head = good === n ? 'Perfect quiz!' : 'Quiz done';
      body = `You got <b>${good}</b> of ${n}. ${missed ? `The ${missed} you missed come back in your review deck tomorrow.` : 'Not a single miss.'} ${first ? 'Your streak is safe for today.' : ''}`;
      xp = good * 4;
    } else {
      const cleared = queue.filter(r => r.res === 'cleared').length;
      head = 'Review done';
      body = early ? `You got <b>${good}</b> of ${n} right.${missed ? ' Misses come back tomorrow.' : ''}`
        : `You got <b>${good}</b> of ${n} right${cleared ? `, and <b>${cleared}</b> passed round 3 and left your deck for good` : ''}. ${missed ? 'Misses come back tomorrow.' : 'The rest come back in a few days.'}`;
      xp = good * 5;
    }
    const p = h(`<div class="pane cur"><div class="pane-in center done-pane"><div class="done-ring">${ring(n ? good / n : 1, 132, 10, 'ok')}<span class="done-check">${I.check}</span></div><h2>${head}</h2><p class="body">${body}</p><div class="chips"><span class="chip-xp">+${xp} XP</span>${quiz ? `<span class="chip-xp fl">${I.flame} ${streak()} day${streak() === 1 ? '' : 's'}</span>` : ''}</div></div></div>`);
    $('.pane', panes)?.remove(); panes.append(p); fillBars(p);
    go.disabled = false; go.textContent = 'Done'; go.onclick = () => popScreen();
    setTimeout(() => { const [x, y] = centerOf($('.done-ring', p)); burst(x, y, 80, 1); }, 300);
  }
  go.onclick = () => { i++; if (i < queue.length) card(); else finish(); };
  el._key = e => { if (e.key === 'Enter' && !go.disabled && document.activeElement?.tagName !== 'TEXTAREA') { e.preventDefault(); go.click(); return true; } };
  $('.back', el).onclick = () => popScreen();
  push(el); card();
}
function startReview(items, early) { runDeck(items || dueItems(), { early }); }

/* ---------------- DAILY QUIZ ---------------- */
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function quizPool() {
  const qs = l => (l.check || []).map((_, qi) => ({ lab: l.id, k: 'q', qi, topic: l.topic }));
  let pool = LABS.filter(l => S.done[l.id]).flatMap(qs);
  if (pool.length < 5) { const w = focusWeek(); pool = pool.concat(ORDER.filter(l => l.week <= w && unlocked(l.week) && !S.done[l.id]).flatMap(qs)); }
  return pool;
}
function startQuiz() {
  const by = {};
  for (const q of shuffle(quizPool())) (by[q.topic] = by[q.topic] || []).push(q);
  const lanes = shuffle(Object.values(by)), pick = [];
  while (pick.length < 5 && lanes.some(x => x.length)) for (const ln of lanes) if (ln.length && pick.length < 5) pick.push(ln.shift());
  if (!pick.length) { toast('Finish your first lab to unlock the daily quiz.'); return; }
  runDeck(pick, { title: 'Daily quiz', quiz: true });
}

/* ---------------- CHEAT SHEETS ---------------- */
let csPick = 'all', csQuery = '';
function markHit(text, q) {
  const t = String(text);
  if (!q) return esc(t);
  const lo = t.toLowerCase(), ql = q.toLowerCase(); let out = '', i = 0, j;
  while ((j = lo.indexOf(ql, i)) >= 0) { out += esc(t.slice(i, j)) + `<mark>${esc(t.slice(j, j + q.length))}</mark>`; i = j + q.length; }
  return out + esc(t.slice(i));
}
function renderSheets() {
  const v = $('#v-sheets');
  v.innerHTML = `
  <header class="top rise" style="--i:0"><div><div class="eyebrow">Quick reference</div><h1>Cheat sheets</h1></div></header>
  <p class="lead rise" style="--i:1">Keep this open next to a TryHackMe room. Search anything, then <span class="tap-m">tap</span><span class="tap-d">click</span> a command to copy it.</p>
  <div class="cs-bar rise" style="--i:2">
    <label class="cs-search">${I.search}<input id="csq" type="search" placeholder="Search: 4625, RDP, stats, lsass…" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(csQuery)}"><kbd class="kb">/</kbd></label>
    <div class="cs-chips" role="tablist">${[{ id: 'all', title: 'All' }, ...SHEETS].map(sh => `<button class="cs-chip ${csPick === sh.id ? 'on' : ''}" data-sh="${sh.id}" ${sh.color ? `style="--tc:${sh.color}"` : ''}>${esc(sh.title)}</button>`).join('')}</div>
  </div>
  <div id="csOut"></div>`;
  const q = $('#csq', v);
  q.addEventListener('input', () => { csQuery = q.value.trim(); drawSheets(false); });
  $$('.cs-chip', v).forEach(c => c.onclick = () => { csPick = c.dataset.sh; $$('.cs-chip', v).forEach(x => x.classList.toggle('on', x === c)); pop(c); drawSheets(true); });
  drawSheets(true);
}
function drawSheets(anim) {
  const out = $('#csOut'); if (!out) return;
  const q = csQuery, ql = q.toLowerCase();
  const list = SHEETS.filter(sh => csPick === 'all' || sh.id === csPick || q);
  let hits = 0, k = 0;
  const html = list.map(sh => {
    const secs = sh.sections.map(sec => {
      const rows = sec.rows.filter(r => !q || [r[0], r[1], r[2] || '', sec.h, sh.title].join(' ').toLowerCase().includes(ql));
      if (!rows.length) return '';
      hits += rows.length;
      return `<section class="card cs-sec ${anim ? 'rise' : ''}" style="--i:${Math.min(3 + k++, 14)};--tc:${sh.color}"><h3 class="cs-h"><span class="cs-dot"></span>${esc(sec.h)}</h3>
        ${rows.map(r => { const code = r[3]; return `<${code ? 'button' : 'div'} class="cs-row ${code ? 'cp' : ''}" ${code ? `data-copy="${esc(r[0])}" aria-label="Copy ${esc(r[0])}"` : ''}>
          <code class="cs-k">${markHit(r[0], q)}</code><span class="cs-v">${markHit(r[1], q)}${r[2] ? `<small>${markHit(r[2], q)}</small>` : ''}</span>${code ? `<span class="cs-cp">${I.copy}</span>` : ''}</${code ? 'button' : 'div'}>`; }).join('')}
      </section>`;
    }).join('');
    if (!secs) return '';
    return `<div class="cs-sheet" style="--tc:${sh.color}"><div class="cs-title ${anim ? 'rise' : ''}" style="--i:${Math.min(2 + k, 14)}"><span class="badge xs" style="--tc:${sh.color}">${esc(sh.badge)}</span><b>${esc(sh.title)}</b><span class="dim">${esc(sh.blurb)}</span></div><div class="cs-grid">${secs}</div></div>`;
  }).join('');
  out.innerHTML = html || `<section class="empty"><div class="empty-ic">${I.search}</div><h2>No matches</h2><p>Nothing in the sheets matches "${esc(q)}". Try a shorter word, like an event ID or a command name.</p></section>`;
  if (q && html) out.insertAdjacentHTML('afterbegin', `<p class="cs-count mono dim">${hits} match${hits === 1 ? '' : 'es'}${csPick !== 'all' ? ' across all sheets' : ''}</p>`);
  $$('.cs-row.cp', out).forEach(b => b.onclick = () => copyText(b.dataset.copy, b));
}
function copyText(text, el) {
  const done = () => { el && el.classList.add('copied'); el && setTimeout(() => el.classList.remove('copied'), 1200); el && pop($('.cs-cp', el) || el); toast('Copied. Paste it into your lab.'); };
  const fallback = () => { const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } t.remove(); ok ? done() : toast('Copy is blocked here. Long-press the text to copy it.'); };
  try { navigator.clipboard.writeText(text).then(done, fallback); } catch (e) { fallback(); }
}

/* ---------------- INVESTIGATION CASES ---------------- */
const caseById = id => CASES.find(c => c.id === id);
const caseOpen = c => { const i = CASES.indexOf(c); return i === 0 || !!S.cases[CASES[i - 1].id]; };
const nextCase = () => CASES.find(c => !S.cases[c.id] && caseOpen(c));
function caseRow(c, i) {
  const d = S.cases[c.id], open = caseOpen(c), at = S.cstep[c.id] || 0, nx = nextCase() === c;
  const pill = d ? `<span class="pill ok">${I.check} ${d.score}/${d.n}</span>` : !open ? `<span class="pill">${I.lock}</span>` : at ? `<span class="pill pu">Step ${at + 1}</span>` : nx ? '<span class="pill pu">Up next</span>' : '';
  return `<button class="row case-row ${d ? 'done' : ''} ${open ? '' : 'locked'}" data-case="${c.id}" style="--i:${i}"><span class="num">${d ? I.check : i + 1}</span><span class="row-main"><span class="row-title">${esc(c.title)}</span><span class="row-sub">${c.tactics.map(esc).join(' · ')} · ${c.min} min</span></span>${pill}<span class="chev">${I.chev}</span></button>`;
}
function casesBlock() {
  const d = CASES.filter(c => S.cases[c.id]).length;
  return `<section class="card cases rise" style="--i:2"><div class="cases-head"><span class="cases-ic">${I.case}</span><span class="cases-txt"><small>Investigations · ${d} of ${CASES.length} solved</small><b>${esc(STORY.title)}</b><span>${esc(STORY.blurb)}</span></span></div><div class="cases-list">${CASES.map(caseRow).join('')}</div></section>`;
}
function bindCaseRows(root) {
  $$('.case-row', root).forEach(b => b.onclick = () => {
    const c = caseById(b.dataset.case);
    if (!caseOpen(c)) { shake(b); toast(`Solve "${CASES[CASES.indexOf(c) - 1].title}" first. The cases follow one attacker in order.`); return; }
    openCase(c.id);
  });
}
function caseTeaser() {
  const c = nextCase();
  if (!c) return `<button class="card teaser rise" style="--i:12" id="caseTeaser" data-case="${CASES[0].id}"><span class="teaser-ic cs">${I.case}</span><span><small>Investigations</small><b>All ${CASES.length} cases solved</b><span class="teaser-sub">Replay any case from the Labs tab.</span></span>${I.chev}</button>`;
  const at = S.cstep[c.id] || 0;
  return `<button class="card teaser rise" style="--i:12" id="caseTeaser" data-case="${c.id}"><span class="teaser-ic cs">${I.case}</span><span><small>Case ${CASES.indexOf(c) + 1} of ${CASES.length} · ${esc(STORY.title)}</small><b>${esc(c.title)}</b><span class="teaser-sub">${at ? `Pick up at step ${at + 1} of ${c.steps.length}.` : esc(c.alert)}</span></span>${I.chev}</button>`;
}
function logHl(line, q) {
  if (q) return markHit(line, q);
  const re = /(^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d|^\d\d:\d\d:\d\d)|(EventID=)(\d+)|\b(\d{1,3}(?:\.\d{1,3}){3})\b|(^|\s)([A-Za-z_]+=)/g;
  let out = '', last = 0, m;
  while ((m = re.exec(line))) {
    out += esc(line.slice(last, m.index));
    if (m[1]) out += `<span class="lg-t">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="lg-k">${m[2]}</span><b class="lg-id">${m[3]}</b>`;
    else if (m[4]) out += `<span class="lg-ip">${m[4]}</span>`;
    else {
      out += `${m[5]}<span class="lg-k">${esc(m[6])}</span>`;
      const d = m[6] === 'EventID=' && /^\d+/.exec(line.slice(re.lastIndex));
      if (d) { out += `<b class="lg-id">${d[0]}</b>`; re.lastIndex += d[0].length; }
    }
    last = re.lastIndex;
  }
  return out + esc(line.slice(last));
}
function evidenceUI(files) {
  let cur = files[0].name, q = '';
  const el = h(`<div class="ev card">
    <div class="ev-head">${I.term}<span>Evidence</span><span class="dim mono ev-n"></span></div>
    <div class="ev-tabs">${files.map(f => `<button class="ev-tab" data-f="${esc(f.name)}"><b>${esc(f.name)}</b><small>${esc(f.kind)}</small></button>`).join('')}</div>
    <label class="ev-grep"><span class="mono">grep</span><input type="search" placeholder="filter lines…" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
    <ol class="ev-lines"></ol>
  </div>`);
  const input = $('input', el), ol = $('.ev-lines', el);
  function draw() {
    const f = files.find(x => x.name === cur);
    $$('.ev-tab', el).forEach(b => b.classList.toggle('on', b.dataset.f === cur));
    const ql = q.toLowerCase(); let shown = 0;
    ol.innerHTML = f.lines.map((ln, i) => { const hit = !q || ln.toLowerCase().includes(ql); if (hit) shown++; return hit ? `<li><span class="ln">${i + 1}</span><code>${logHl(ln, q) || '&nbsp;'}</code></li>` : ''; }).join('') || `<li class="ev-none">No lines contain "${esc(q)}".</li>`;
    $('.ev-n', el).textContent = q ? `${shown} of ${f.lines.length} lines` : `${f.lines.length} lines`;
  }
  input.addEventListener('input', () => { q = input.value.trim(); draw(); });
  $$('.ev-tab', el).forEach(b => b.onclick = () => { if (cur === b.dataset.f) return; cur = b.dataset.f; draw(); if (!RM()) ol.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
  draw();
  return { el, show(name, flash) { if (!name || !files.some(f => f.name === name)) return; if (cur !== name) { cur = name; q = ''; input.value = ''; draw(); } if (flash) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); } } };
}
function caseStepUI(c, i, onDone) {
  const st = c.steps[i]; let tries = 0, level = 0, solved = false;
  const el = h(`<div class="case-step">
    <div class="eyebrow">${st.report ? 'Case note' : `Step ${i + 1} of ${c.steps.length}`}</div>
    ${st.file ? `<button class="ev-jump">${I.term}<span>Look in <b>${esc(st.file)}</b></span></button>` : ''}
  </div>`);
  if (st.kind === 'pick') {
    const qe = questionUI({ q: st.q, o: st.o, a: st.a, why: st.why }, i, ok => { solved = true; onDone(ok); });
    $('.q-n', qe).textContent = st.report ? 'Pick the note you would file' : 'Choose one';
    el.append(qe);
  } else {
    const box = h(`<div class="q card case-type">
      <p class="q-text">${md(st.q)}</p>
      <div class="term"><div class="term-body"><div class="inrow"><span class="ps1"><span class="dim">answer ›</span></span><input class="case-in" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Your answer" placeholder="Type what you found"></div></div></div>
      <div class="task-actions"><button class="btn ghost hintb">${I.bulb}<span>Hint</span></button><button class="btn primary checkb">Check</button></div>
      <div class="fb" aria-live="polite"></div><div class="hints"></div>
    </div>`);
    const inp = $('.case-in', box), fb = $('.fb', box), term = $('.term', box), hb = $('.hintb', box);
    const say = (ok, html) => { fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = `<span>${html}</span>`; requestAnimationFrame(() => fb.classList.add('show')); setTimeout(() => reveal(fb), 260); };
    const check = () => {
      if (solved) return;
      const v = Checker.textCanon(inp.value);
      if (!v) { shake(term); return; }
      if (st.accept.some(a => Checker.textCanon(a) === v)) {
        solved = true; S.right++; save(); inp.readOnly = true;
        term.classList.remove('bad'); term.classList.add('good');
        say(true, `<b>${tries || level ? 'Got it.' : 'Spot on.'}</b> ${md(st.why)}`);
        $('.checkb', box).textContent = 'Solved'; $('.checkb', box).disabled = true; hb.disabled = true;
        const [x, y] = centerOf($('.checkb', box)); burst(x, y, 40, .7);
        onDone(!tries && !level);
      } else {
        tries++; S.wrong++; save();
        term.classList.remove('bad'); void term.offsetWidth; term.classList.add('bad'); shake(term);
        const m = (st.mistakes || []).find(([re]) => re.test(v));
        say(false, `<b>Not quite.</b> ${m ? esc(m[1]) : tries >= 2 && level < 1 ? 'Try the hint, it points you to the right line.' : 'Check the evidence again. Spelling counts, capitals don\'t.'}`);
      }
    };
    $('.checkb', box).onclick = check;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(); } });
    inp.addEventListener('input', () => { fb.classList.remove('show'); term.classList.remove('bad'); });
    hb.onclick = () => {
      const hs = $('.hints', box);
      if (level < st.hints.length) { const hc = h(`<div class="hint-card"><span class="hint-n">Hint ${level + 1}</span><p>${md(st.hints[level])}</p></div>`); hs.append(hc); level++; reveal(hc); $('span', hb).textContent = level < st.hints.length ? 'Bigger hint' : 'Show answer'; }
      else { const hc = h(`<div class="hint-card sol"><span class="hint-n">Answer</span><pre>${esc(st.accept[0])}</pre><button class="btn ghost sm usesol">Put it in the box</button></div>`); hs.append(hc); reveal(hc); hb.disabled = true; $('.usesol', hc).onclick = () => { inp.value = st.accept[0]; inp.focus(); }; level++; }
    };
    el.append(box);
    el._focus = () => inp.focus({ preventScroll: true });
  }
  return el;
}
function openCase(id) {
  const c = caseById(id), ci = CASES.indexOf(c), n = c.steps.length;
  let step = Math.min(S.cstep[id] || 0, n - 1), phase = S.cstep[id] ? 1 : 0, good = 0, canNext = false;
  if (S.cases[id]) { step = 0; phase = 0; }
  const el = h(`<div class="screen lab case" style="--tc:#2dd4bf">
    <div class="lab-top"><button class="icon-btn back" aria-label="Close case">${I.x}</button><div class="lab-meta"><span class="badge xs" style="--tc:#2dd4bf">${I.case}</span><span class="pill pu">Case ${ci + 1} of ${CASES.length}</span></div><span class="mins mono">${c.min} min</span></div>
    <div class="rvbar"><i></i></div>
    <div class="panes"></div>
    <div class="lab-foot"><span class="kb-hint"><kbd>Enter</kbd> next <kbd>Esc</kbd> close</span><button class="btn primary go">Open the case</button></div>
  </div>`);
  const panes = $('.panes', el), go = $('.go', el), bar = $('.rvbar i', el);
  const ev = evidenceUI(c.files);
  const P0 = h(`<div class="pane"><div class="pane-in case-intro">
    <div class="eyebrow">${esc(STORY.title)} · Case ${ci + 1}</div><h2>${esc(c.title)}</h2>
    <div class="card alert-card"><div class="alert-h"><span class="alert-dot"></span><span>Incoming alert</span></div><p>${esc(c.alert)}</p></div>
    <p class="body">${md(c.brief)}</p>
    ${ci === 0 ? `<div class="card cast"><div class="soc-h">${I.book}<span>Who's who</span></div>${STORY.cast.map(([a, b]) => `<div class="cast-row"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>` : ''}
    <div class="chips">${c.tactics.map(t => `<span class="chip-tac">${esc(t)}</span>`).join('')}<span class="chip-tac dim">${c.files.length} evidence files · ${n} steps</span></div>
    <p class="dim small">Everything here is made up for practice: the company, people, domains and IPs. Same habits, safe sandbox.</p>
  </div></div>`);
  const P1 = h(`<div class="pane"><div class="pane-in wide case-grid"><div class="case-q"></div><div class="case-ev"></div></div></div>`);
  $('.case-ev', P1).append(ev.el);
  const P2 = h(`<div class="pane"><div class="pane-in center done-pane"></div></div>`);
  [P0, P1, P2].forEach(p => panes.append(p));
  let curPane = null;
  function showPane(p, dir = 1, still) {
    const old = curPane; curPane = p;
    if (old === p) return;
    if (old) old.classList.remove('cur');
    p.classList.add('cur'); p.scrollTop = 0;
    if (!RM() && !still) { old && old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 40}px)` }], { duration: 260, easing: 'cubic-bezier(.4,0,1,1)' }); p.animate([{ opacity: 0, transform: `translateX(${dir * 56}px)` }, { opacity: 1, transform: 'none' }], { duration: 440, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  }
  function drawStep(first) {
    const box = $('.case-q', P1), old = box.firstElementChild;
    const se = caseStepUI(c, step, ok => { if (ok) good++; canNext = true; foot(); go.focus({ preventScroll: true }); });
    const st = c.steps[step];
    const jump = $('.ev-jump', se); if (jump) jump.onclick = () => { ev.show(st.file, true); if (!isDesk()) ev.el.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'nearest' }); };
    if (st.file) ev.show(st.file, !first);
    canNext = false; box.append(se);
    placeEv(se);
    if (old) { if (!RM()) old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-30px)' }], { duration: 220 }).onfinish = () => old.remove(); else old.remove(); }
    if (!RM() && !first) se.animate([{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.2,.8,.2,1)' });
    bar.style.width = (step / n * 100) + '%';
    P1.scrollTop = 0;
    if (isDesk() && se._focus) setTimeout(se._focus, 420);
    foot();
  }
  /* Phones: logs sit between the question and the answer box, so you read, look, answer without scrolling back up. Laptops: logs on the left. */
  function placeEv(se) {
    se = se || $('.case-q .case-step:last-child', P1); if (!se) return;
    if (isDesk()) { if (ev.el.parentNode !== $('.case-ev', P1)) $('.case-ev', P1).append(ev.el); return; }
    const anchor = $('.q-text', se); if (anchor && ev.el.previousElementSibling !== anchor) anchor.after(ev.el);
  }
  const onDesk = () => placeEv();
  DESK.addEventListener('change', onDesk);
  function finish() {
    const first = !S.cases[id], prev = S.cases[id];
    const gained = first ? 30 + good * 2 : 0;
    S.cases[id] = { at: prev ? prev.at : today(), score: Math.max(good, prev ? prev.score : 0), n };
    delete S.cstep[id]; markToday();
    if (gained) { S.xp += gained; S.best = Math.max(S.best || 0, streak()); }
    save();
    const nx = CASES[ci + 1];
    bar.style.width = '100%';
    $('.done-pane', P2).innerHTML = `
      <div class="done-ring">${ring(good / n, 132, 10, 'ok')}<span class="done-check">${I.check}</span></div>
      <h2>Case closed</h2>
      <p class="body">${esc(c.debrief.summary)}</p>
      <div class="chips"><span class="chip-xp">${gained ? `+${gained} XP` : 'Replay'}</span><span class="chip-xp okc">${good}/${n} first try</span></div>
      <div class="card debrief"><div class="soc-h">${I.shield}<span>Indicators to block and hunt</span></div><div class="ioc">${c.debrief.iocs.map(x => `<code>${esc(x)}</code>`).join('')}</div>
      <div class="soc-h mt">${I.spark}<span>MITRE ATT&CK</span></div>${c.debrief.mitre.map(([t, d]) => `<div class="cast-row"><b class="mono">${esc(t)}</b><span>${esc(d)}</span></div>`).join('')}</div>`;
    go.textContent = nx ? 'Next case' : 'Back to labs'; go.dataset.next = nx ? nx.id : '';
    showPane(P2);
    setTimeout(() => { const [x, y] = centerOf($('.done-ring', P2)); burst(x, y, gained ? 120 : 40, 1.2); }, RM() ? 0 : 420);
  }
  function foot() {
    if (curPane === P0) { go.disabled = false; go.textContent = S.cstep[id] ? `Resume at step ${step + 1}` : 'Open the case'; return; }
    if (curPane === P1) { go.disabled = !canNext; go.textContent = !canNext ? 'Answer to continue' : step === n - 1 ? 'Close the case' : 'Next step'; }
  }
  go.onclick = () => {
    if (go.disabled) return;
    if (curPane === P0) { showPane(P1); drawStep(true); return; }
    if (curPane === P1) { if (step < n - 1) { step++; if (!S.cases[id]) { S.cstep[id] = step; save(); } drawStep(false); } else finish(); return; }
    const nx = go.dataset.next; popScreen(); if (nx) setTimeout(() => openCase(nx), RM() ? 0 : 380);
  };
  el._key = e => { if (e.key === 'Enter' && !go.disabled && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '')) { go.click(); return true; } };
  el._cleanup = () => DESK.removeEventListener('change', onDesk);
  $('.back', el).onclick = () => popScreen();
  showPane(P0, 1, true); foot(); push(el);
}

/* ---------------- NEWS ---------------- */
const SEV = { crit: 'Critical', high: 'High', med: 'Medium', low: 'Watch' };
function renderNews() {
  const v = $('#v-news');
  const next = addDays(mondayOf(parseD(NEWS.updated)), 7);
  v.innerHTML = `
  <header class="top rise" style="--i:0"><div><div class="eyebrow">${esc(NEWS.week)}</div><h1>Security digest</h1></div></header>
  <p class="lead rise" style="--i:1">The week's top stories in plain English, and why each one matters on a SOC shift.</p>
  <div class="news-grid">${NEWS.items.map((n, i) => `
    <article class="card news rise sev-${esc(n.sev)}" style="--i:${i + 2}">
      <div class="news-top"><span class="tag">${esc(n.tag)}</span><span class="sev">${SEV[n.sev] || ''}</span></div>
      <h3>${esc(n.title)}</h3>
      <p>${esc(n.what)}</p>
      <div class="why-soc">${I.shield}<span><b>Why it matters to a SOC analyst:</b> ${esc(n.why)}</span></div>
      ${/^https:\/\//.test(n.src || '') ? `<a class="src" href="${esc(n.src)}" target="_blank" rel="noopener">${esc(n.srcName || 'Source')} ${I.ext}</a>` : ''}
    </article>`).join('')}</div>
  <div class="foot-note">Refreshed weekly. Next update around ${fmtD(next)}. Vulnerability IDs come from vendor and news reports; check the source before acting on one at work.</div>`;
}

/* ---------------- ME ---------------- */
function renderMe() {
  const v = $('#v-me'), total = LABS.length, d = Object.keys(S.done).length, st = streak(), acc = S.right + S.wrong ? Math.round(S.right / (S.right + S.wrong) * 100) : 0;
  const set = new Set(S.days), end = new Date(), startD = addDays(mondayOf(end), -28);
  const cells = []; for (let i = 0; i < 35; i++) { const ds = dstr(addDays(startD, i)); cells.push(`<i class="${set.has(ds) ? 'on' : ''} ${ds === today() ? 'today' : ''} ${addDays(startD, i) > end ? 'fut' : ''}" title="${ds}"></i>`); }
  const terms = []; LABS.filter(l => S.done[l.id]).forEach(l => [...l.learn.join(' ').matchAll(/\[\[([^\]|]+)\|([^\]]+)\]\]/g)].forEach(m => terms.push([m[1], m[2]])));
  v.innerHTML = `
  <header class="top rise" style="--i:0"><div><div class="eyebrow">Stats and settings</div><h1>Progress</h1></div></header>
  <section class="tiles rise" style="--i:1">
    <div class="tile"><span class="t-ic fl">${I.flame}</span><b data-count="${st}">${st}</b><span>day streak</span></div>
    <div class="tile"><span class="t-ic">${I.check}</span><b data-count="${d}">${d}</b><span>of ${total} labs</span></div>
    <div class="tile"><span class="t-ic">${I.spark}</span><b data-count="${S.xp}">${S.xp}</b><span>XP earned</span></div>
    <div class="tile"><span class="t-ic">${I.bulb}</span><b><span data-count="${acc}">${acc}</span>%</b><span>answers right</span></div>
  </section>
  <div class="me-grid"><div class="me-col">
  <h3 class="sec rise" style="--i:2">Weekly summary</h3>
  <section class="card list rise" style="--i:3">${Array.from({ length: WEEKS }, (_, k) => k + 1).map(w => { const wl = weekLabs(w), dc = doneCount(wl); return `<div class="wk-row"><span class="wk-l">Week ${w}<small>${weekRange(w)}</small></span><span class="bar"><i data-w="${dc / wl.length * 100}"></i></span><span class="mono">${dc}/${wl.length}</span>${!unlocked(w) ? `<span class="lk">${I.lock}</span>` : ''}</div>`; }).join('')}</section>
  <h3 class="sec rise" style="--i:4">Last 5 weeks</h3>
  <section class="card rise" style="--i:5"><div class="heat">${cells.join('')}</div><div class="heat-k"><span>Best streak: <b>${Math.max(S.best || 0, st)}</b> day${Math.max(S.best || 0, st) === 1 ? '' : 's'}</span><span class="dim">M → S</span></div></section>
  </div><div class="me-col">
  <h3 class="sec rise" style="--i:6">By topic</h3>
  <section class="card list rise" style="--i:7">${TOPICS.map(t => { const a = labsOf(t.id), dd = doneCount(a); return `<div class="tp-row static">${badge(t, 'sm')}<span class="tp-main"><span class="tp-top"><span>${esc(t.name)}</span><span class="mono">${Math.round(dd / a.length * 100)}%</span></span><span class="bar"><i style="background:${t.color}" data-w="${dd / a.length * 100}"></i></span></span></div>`; }).join('')}</section>
  <h3 class="sec rise" style="--i:8">Your glossary</h3>
  <section class="card rise gloss" style="--i:9">${terms.length ? terms.map(([a, b]) => `<button class="jg chipterm" data-t="${esc(a)}" data-d="${esc(b)}">${esc(a)}</button>`).join('') : '<p class="dim small">Words you learn in finished labs collect here.</p>'}</section>
  </div></div>
  <h3 class="sec rise" style="--i:10">Settings</h3>
  <section class="card list rise" style="--i:11">
    <label class="set-row"><span><b>Calm motion</b><small>Fewer animations and no confetti.</small></span><input type="checkbox" id="calmT" ${S.calm ? 'checked' : ''}><span class="sw"></span></label>
    <button class="set-row" id="moveB"><span><b>Move my progress</b><small>Copy a code here, paste it in the other copy of the app (Claude or home screen).</small></span>${I.chev}</button>
    <button class="set-row" id="resetB"><span><b class="red">Reset progress</b><small>Start over from Week 1.</small></span></button>
  </section>
  <div class="foot-note">${syncMode === 'account' ? 'Progress syncs to your Claude account, so it follows you between devices.' : 'Progress is saved in this browser. Open the app the same way each time to keep it.'}<br>Security practice is for legal labs only: TryHackMe rooms and your own machines.</div>`;
  $('#calmT', v).onchange = e => { S.calm = e.target.checked; document.documentElement.classList.toggle('calm', S.calm); save(); toast(S.calm ? 'Calm motion on' : 'Full motion on'); };
  $('#moveB', v).onclick = moveProgress;
  $('#resetB', v).onclick = () => {
    const s = sheet(`<h3>Reset all progress?</h3><p>This clears finished labs, your streak, XP and review deck. It can't be undone.</p><div class="pop-actions"><button class="btn ghost" data-close>Keep my progress</button><button class="btn danger" id="doReset">Reset</button></div>`);
    $('#doReset', s.el).onclick = () => { S = Object.assign(fresh(), { calm: S.calm }); save(); s.close(); updateBadge(); renderMe(); toast('Progress reset. Week 1 starts now.'); };
  };
  countUp(v); fillBars(v);
}

function progressCode() { const j = JSON.stringify(Object.assign({}, S, { ts: Date.now() })); return 'SCL1.' + btoa(unescape(encodeURIComponent(j))); }
function readCode(txt) {
  const m = String(txt || '').replace(/\s+/g, '').match(/SCL1\.([A-Za-z0-9+/=]+)/); if (!m) return null;
  try { const r = JSON.parse(decodeURIComponent(escape(atob(m[1])))); return r && r.v === 1 && r.done && typeof r.done === 'object' ? r : null; } catch (e) { return null; }
}
function moveProgress() {
  const s = sheet(`<h3>Move my progress</h3><p>Your labs, streak, XP, review deck and cases travel in one code. Nothing is uploaded anywhere: you copy it, you paste it.</p>
    <button class="btn primary wide" id="mvCopy">${I.copy}<span>Copy my progress code</span></button>
    <p class="small dim" style="margin-top:14px">Got a code from the other app? Paste it here. It's merged, so nothing you've done on this device is lost.</p>
    <textarea id="mvIn" class="mv-in" rows="3" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="Paste a code that starts with SCL1."></textarea>
    <div class="pop-actions"><button class="btn ghost" data-close>Close</button><button class="btn primary" id="mvGo">Bring it in</button></div>`);
  $('#mvCopy', s.el).onclick = e => copyText(progressCode(), e.currentTarget);
  $('#mvGo', s.el).onclick = () => {
    const r = readCode($('#mvIn', s.el).value);
    if (!r) { shake($('#mvIn', s.el)); toast('That code didn\'t work. Copy it again and paste the whole thing.'); return; }
    merge(r); S.best = Math.max(S.best || 0, r.best || 0); save(); s.close(); updateBadge(); RENDER[tab](); updateSide();
    toast(`Progress merged: ${Object.keys(S.done).length} labs, ${streak()}-day streak.`);
  };
}

/* ---------------- side panel (laptop) ---------------- */
function updateSide() {
  const f = $('#sideFoot'); if (!f || !isDesk()) return;
  const w = focusWeek(), wl = weekLabs(w), dc = doneCount(wl), st = streak(), nx = nextLab();
  const sig = [w, dc, st, S.xp, nx && nx.id, S.days.includes(today())].join('|');
  if (f.dataset.sig === sig) return; f.dataset.sig = sig;
  f.innerHTML = `<div class="sf-card">
    <div class="sf-top"><div class="sf-ring">${ring(wl.length ? dc / wl.length : 0, 52, 6)}<b>${dc}</b></div><div class="sf-txt"><small>Week ${w}</small><b>${dc} of ${wl.length} labs</b></div></div>
    <div class="sf-stats"><span class="${S.days.includes(today()) ? 'lit' : ''}">${I.flame}<b>${st}</b> day${st === 1 ? '' : 's'}</span><span>${I.spark}<b>${S.xp}</b> XP</span></div>
    ${nx ? `<button class="btn primary sm sf-go" data-lab="${nx.id}"><span>Continue</span>${I.chev}</button>` : ''}
  </div><p class="sf-note">Legal labs only: TryHackMe and your own machines.</p>`;
  const g = $('.sf-go', f); if (g) g.onclick = () => { const id = g.dataset.lab; closeAll(); setTimeout(() => openLab(id), stack.length ? 0 : 10); };
  fillBars(f);
}
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const pop = $('#overlay .pop');
  if (e.key === 'Escape') { if (pop) { $('.pop-bg', pop).click(); e.preventDefault(); return; } if (stack.length) { popScreen(); e.preventDefault(); } return; }
  if (pop) return;
  const typing = /^(TEXTAREA|INPUT|SELECT)$/.test(document.activeElement && document.activeElement.tagName);
  if (typing) return;
  if (stack.length) {
    const top = stack[stack.length - 1];
    /* A/B/C (or 1/2/3) answers the next open multiple-choice question on screen */
    const k = 'abc'.indexOf(e.key.toLowerCase()) >= 0 ? 'abc'.indexOf(e.key.toLowerCase()) : ['1', '2', '3'].indexOf(e.key);
    if (k >= 0) {
      const q = $$('.pane.cur .q', top).find(x => $('.opt', x) && !$('.opt', x).disabled);
      const o = q && $$('.opt', q)[k];
      if (o) { o.click(); if (!isDesk() || o.getBoundingClientRect().bottom > innerHeight) o.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); e.preventDefault(); return; }
    }
    if (e.key === 'Enter' && document.activeElement && document.activeElement.tagName === 'BUTTON') return;
    if (top._key && top._key(e)) e.preventDefault();
    return;
  }
  const n = +e.key; if (n >= 1 && n <= TABS.length) { setTab(TABS[n - 1]); e.preventDefault(); }
  if (e.key === '/' && tab === 'sheets') { const q = $('#csq'); if (q) { q.focus(); e.preventDefault(); } }
});

/* ---------------- sync (Claude account) ---------------- */
function applyNews(n) {
  if (n && Array.isArray(n.items) && n.items.length && typeof n.updated === 'string' && n.updated > NEWS.updated) {
    NEWS = { week: String(n.week || ''), updated: n.updated, items: n.items.slice(0, 8).map(x => ({ tag: String(x.tag || 'News'), sev: ['crit', 'high', 'med', 'low'].includes(x.sev) ? x.sev : 'med', title: String(x.title || ''), what: String(x.what || ''), why: String(x.why || ''), src: String(x.src || ''), srcName: String(x.srcName || 'Source') })) };
    if (!stack.length && (tab === 'news' || tab === 'home')) RENDER[tab]();
  }
}
/* Home-screen copy (no Claude runtime): news comes from news.json next to the app. */
async function standaloneNews() { try { const r = await fetch('news.json', { cache: 'no-cache' }); if (r.ok) applyNews(await r.json()); } catch (e) { } }
async function connect() {
  try {
    if (!window.claude || !window.claude.use) { standaloneNews(); return; }
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db) return;
    try {
      const ns = await db.doc('news/current').get();
      if (ns.exists) applyNews(ns.data());
    } catch (e) { }
    if (!user) return;
    const id = await user.id(); if (!id) return;
    const ref = db.collection('data/users/' + id).doc('progress');
    const snap = await ref.get();
    if (snap.exists) { merge(snap.data()); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
    dbRef = ref; syncMode = 'account';
    const fromCache = snap.metadata && snap.metadata.fromCache;
    if (!snap.exists && !fromCache && Object.keys(S.done).length) save();
    document.documentElement.classList.toggle('calm', !!S.calm);
    updateBadge(); if (!stack.length) RENDER[tab]();
  } catch (e) { }
}

/* ---------------- boot ---------------- */
document.documentElement.classList.toggle('calm', !!S.calm);
updateBadge();
setTab('home', true);
requestAnimationFrame(moveIndicator);
setTimeout(moveIndicator, 300);
document.fonts && document.fonts.ready.then(moveIndicator);
connect();
/* Home-screen copy opened in Safari on an iPhone: show how to install it, once. */
try {
  const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent), standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (!window.claude && iOS && !standalone && !localStorage.getItem('studycoach.installTip')) {
    setTimeout(() => {
      localStorage.setItem('studycoach.installTip', '1');
      sheet(`<div class="pop-eyebrow">${I.spark} Make it an app</div><h3>Put Study Code Lab on your home screen</h3><p>Tap the <b>Share</b> button in Safari, then <b>Add to Home Screen</b>. It opens full screen, works offline, and keeps your streak.</p><p class="small dim">Already studying in the Claude app? Use Progress, then Move my progress, to bring your streak over.</p><button class="btn primary wide" data-close>Got it</button>`);
    }, 1800);
  }
} catch (e) { }
}
