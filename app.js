'use strict';
/* Lock In: habits, planner, projects, check-ins. All data stays on this phone. */

/* ---------- constants ---------- */
const KEY = 'lockin.v1';
const PROJECTS = [
  { id: 'me', name: 'Me', tag: 'Getting into shape', color: '#FF4D2E' },
  { id: 'km', name: 'KM Zxch', tag: 'My music', color: '#1E90FF' },
  { id: 'shoe', name: 'Shoeshoemo', tag: 'Animation', color: '#00C46A' },
  { id: 'rebel', name: 'Rebel Threads', tag: 'Clothing brand', color: '#FF2D95' },
  { id: 'roma', name: 'Roma Eats', tag: 'Website', color: '#FF9F0A' }
];
const GENERAL = { id: 'none', name: 'General', tag: 'Everything else', color: '#8A8A8A' };
const DAYN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAYL = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHF = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYF = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/* ---------- helpers ---------- */
const $ = (s, e = document) => e.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const pad = n => String(n).padStart(2, '0');
const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return dkey(d); };
const today = () => dkey();
const wd = k => (parseKey(k).getDay() + 6) % 7;            // Monday = 0
const weekStart = k => addDays(k, -wd(k));
const fmtShort = k => { const d = parseKey(k); return `${DAYN[wd(k)]} ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
const fmtLong = k => { const d = parseKey(k); return `${DAYF[wd(k)]} ${d.getDate()} ${MONTHF[d.getMonth()]}`; };
const mins = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const nowMins = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
const fmtT = s => { if (!s) return ''; const [h, m] = s.split(':').map(Number); return `${((h + 11) % 12) + 1}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`; };
const dur = m => (m >= 60 ? Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + (m % 60) + 'm' : '') : m + 'm');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

const ICONS = {
  home: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  plan: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  habits: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
  projects: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  more: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 0 0-4-10z"/>',
  gear: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 13l4 4 10-10"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>'
};
const ic = (n, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

/* ---------- state ---------- */
function defaults() {
  return {
    v: 1,
    settings: { theme: 'auto', checkin: '21:00', repeat: 20, notify: false, sound: true, lead: 10, morningOn: true, morning: '07:00' },
    tasks: [], habits: [],
    projects: PROJECTS.map(p => ({ id: p.id, milestones: [], next: '', notes: '' })),
    checkins: {}, ideas: [], snoozeUntil: 0, lastAlarm: 0, fired: {}
  };
}
function load() {
  try {
    const r = JSON.parse(localStorage.getItem(KEY));
    if (r && r.v) {
      const d = defaults();
      const s = { ...d, ...r, settings: { ...d.settings, ...r.settings } };
      PROJECTS.forEach(p => { if (!s.projects.find(x => x.id === p.id)) s.projects.push({ id: p.id, milestones: [], next: '', notes: '' }); });
      return s;
    }
  } catch (e) { /* fall through */ }
  return defaults();
}
let S = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save. Storage may be full or blocked.'); }
  mirror();
}
const P = id => ({ ...(PROJECTS.find(p => p.id === id) || GENERAL), ...(S.projects.find(p => p.id === id) || {}) });
const projOpts = sel => [...PROJECTS, GENERAL].map(p => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${esc(p.name)}</option>`).join('');

/* mirror a small schedule into IndexedDB so the service worker can remind you when the app is closed */
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('lockin-sw', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function mirror() {
  try {
    const db = await idb();
    const t = today();
    db.transaction('kv', 'readwrite').objectStore('kv').put({
      checkin: S.settings.checkin, repeat: S.settings.repeat, notify: S.settings.notify, lead: S.settings.lead,
      done: Object.keys(S.checkins),
      tasks: S.tasks.filter(x => !x.done && x.start && x.date >= t).slice(0, 80).map(x => ({ id: x.id, title: x.title, date: x.date, start: x.start }))
    }, 'sched');
  } catch (e) { /* best effort */ }
}

/* ---------- derived data ---------- */
const tasksOn = k => S.tasks.filter(t => t.date === k).sort((a, b) =>
  (a.start || '99:99').localeCompare(b.start || '99:99') || (b.pr ? 1 : 0) - (a.pr ? 1 : 0));
const due = (h, k) => k >= h.created && h.days.includes(wd(k));
const hdone = (h, k) => !!h.log[k];
function streak(h) {
  let k = today(), n = 0;
  if (due(h, k) && !hdone(h, k)) k = addDays(k, -1);
  for (let i = 0; i < 1500; i++) {
    if (k < h.created) break;
    if (due(h, k)) { if (hdone(h, k)) n++; else break; }
    k = addDays(k, -1);
  }
  return n;
}
function bestStreak(h) {
  let b = 0, c = 0, k = h.created; const t = today();
  while (k <= t) {
    if (due(h, k)) { if (hdone(h, k)) { c++; b = Math.max(b, c); } else if (k !== t) c = 0; }
    k = addDays(k, 1);
  }
  return b;
}
function rate(h, n = 30) {
  const t = today(); let k = addDays(t, -(n - 1)); if (k < h.created) k = h.created;
  let d = 0, x = 0;
  while (k <= t) {
    if (due(h, k)) { if (hdone(h, k)) { d++; x++; } else if (k !== t) d++; }
    k = addDays(k, 1);
  }
  return d ? Math.round(100 * x / d) : null;
}
function missed7(h) {
  const t = today(); let m = 0;
  for (let i = 1; i <= 7; i++) { const k = addDays(t, -i); if (due(h, k) && !hdone(h, k)) m++; }
  return m;
}
function dayStats(k) {
  const ts = tasksOn(k), hs = S.habits.filter(h => due(h, k));
  const td = ts.filter(t => t.done).length, hd = hs.filter(h => hdone(h, k)).length;
  const total = ts.length + hs.length, dn = td + hd;
  return { tasks: ts.length, tdone: td, habits: hs.length, hdone: hd, total, done: dn, pct: total ? Math.round(100 * dn / total) : null };
}
function ciStreak() {
  let k = today(); if (!S.checkins[k]) k = addDays(k, -1);
  let n = 0; while (S.checkins[k]) { n++; k = addDays(k, -1); }
  return n;
}

/* ---------- theme / toast / sound ---------- */
function applyTheme() {
  const m = S.settings.theme;
  const dark = m === 'dark' || (m === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('#themeColor').content = dark ? '#07050C' : '#F2FF00';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
}
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* ignore */ } };

let ac;
function unlockAudio() {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { /* ignore */ }
}
document.addEventListener('pointerdown', unlockAudio);
function alarmSound() {
  buzz([300, 100, 300, 100, 500]);
  if (!ac || !S.settings.sound) return;
  const t0 = ac.currentTime;
  [0, .25, .5, .95, 1.2, 1.45].forEach((d, i) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'square'; o.frequency.value = i % 2 ? 880 : 660;
    g.gain.setValueAtTime(.0001, t0 + d);
    g.gain.exponentialRampToValueAtTime(.2, t0 + d + .02);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + d + .2);
    o.connect(g); g.connect(ac.destination); o.start(t0 + d); o.stop(t0 + d + .22);
  });
}
let alarmLoop = null;
function startAlarmLoop() { stopAlarmLoop(); alarmSound(); let n = 0; alarmLoop = setInterval(() => { if (++n > 10) return stopAlarmLoop(); alarmSound(); }, 6000); }
function stopAlarmLoop() { clearInterval(alarmLoop); alarmLoop = null; }

/* ---------- notifications ---------- */
const canNotify = () => S.settings.notify && 'Notification' in window && Notification.permission === 'granted';
async function notify(title, body, tag, o = {}) {
  if (!canNotify()) return;
  const opts = {
    body, tag, icon: 'icon-192.png', badge: 'icon-192.png', renotify: true,
    vibrate: o.sticky ? [300, 120, 300, 120, 500] : [200, 100, 200],
    requireInteraction: !!o.sticky, data: { kind: o.kind || 'task' }, actions: o.actions
  };
  try {
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification(title, opts);
  } catch (e) { try { new Notification(title, opts); } catch (e2) { /* ignore */ } }
}
async function closeNotes(tag) {
  try { const reg = await navigator.serviceWorker.ready; (await reg.getNotifications({ tag })).forEach(n => n.close()); } catch (e) { /* ignore */ }
}
function inApp(title, body, tag) {
  if (!document.hidden) { toast(title + ': ' + body); buzz([150, 80, 150]); if (ac && S.settings.sound) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 740; g.gain.value = .12; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + .18); } }
  else notify(title, body, tag);
}
async function registerPeriodic() {
  try {
    const reg = await navigator.serviceWorker.ready;
    if ('periodicSync' in reg) await reg.periodicSync.register('lockin-tick', { minInterval: 15 * 60 * 1000 });
  } catch (e) { /* not available */ }
}
/* Some Android browsers support scheduled notifications. Use them when present. */
async function scheduleTriggers() {
  try {
    if (!canNotify() || !('showTrigger' in Notification.prototype) || !window.TimestampTrigger) return;
    const reg = await navigator.serviceWorker.ready;
    (await reg.getNotifications({ includeTriggered: true })).filter(n => (n.tag || '').startsWith('trg-')).forEach(n => n.close());
    const now = Date.now(), t = today();
    for (let off = 0; off < 2; off++) {
      const k = addDays(t, off);
      if (S.checkins[k]) continue;
      const [h, m] = S.settings.checkin.split(':').map(Number);
      const base = parseKey(k); base.setHours(h, m, 0, 0);
      for (let i = 0; i < 8; i++) {
        const at = base.getTime() + i * S.settings.repeat * 60000;
        if (at > now) await reg.showNotification('Time to check in', { tag: 'trg-ci-' + k + i, body: 'Log what you did today.', showTrigger: new TimestampTrigger(at), icon: 'icon-192.png', badge: 'icon-192.png', requireInteraction: true, vibrate: [300, 120, 300], data: { kind: 'checkin' } });
      }
    }
    for (const x of S.tasks) {
      if (x.done || !x.start || x.date < t) continue;
      const at = parseKey(x.date); const [h, m] = x.start.split(':').map(Number); at.setHours(h, m - S.settings.lead, 0, 0);
      if (at.getTime() > now && at.getTime() < now + 3 * 86400000)
        await reg.showNotification(x.title, { tag: 'trg-t-' + x.id, body: 'Starts at ' + fmtT(x.start), showTrigger: new TimestampTrigger(at.getTime()), icon: 'icon-192.png', badge: 'icon-192.png', data: { kind: 'task' } });
    }
  } catch (e) { /* ignore */ }
}
async function enableNotify() {
  if (!('Notification' in window)) return toast('This browser does not support notifications.');
  const r = await Notification.requestPermission();
  S.settings.notify = r === 'granted'; save();
  if (r === 'granted') {
    await registerPeriodic(); scheduleTriggers();
    notify('Notifications are on', 'Check-in alarm at ' + fmtT(S.settings.checkin), 'test');
  } else toast('Blocked. Allow notifications for Lock In in Android settings.');
  render();
}

/* ---------- the clock: alarms and reminders ---------- */
function fireCheckinAlarm() {
  if (!document.hidden) { if (!$('#ci')) openCheckin(today(), true); }
  else notify('Time to check in', 'Log what you did today. It takes one minute.', 'checkin', { sticky: true, kind: 'checkin', actions: [{ action: 'log', title: 'Log now' }] });
}
function tick() {
  const t = today(), nm = nowMins(), now = Date.now();
  // 1. daily check-in: repeats until it is logged
  if (!S.checkins[t] && nm >= mins(S.settings.checkin)) {
    if (now >= S.snoozeUntil && now - S.lastAlarm >= S.settings.repeat * 60000) { S.lastAlarm = now; save(); fireCheckinAlarm(); }
  }
  // 2. time blocks
  S.tasks.forEach(tk => {
    if (tk.done || tk.date !== t || !tk.start) return;
    const s = mins(tk.start);
    [['l', s - S.settings.lead, `Starts in ${S.settings.lead} min`], ['s', s, 'Start now']].forEach(([c, at, msg]) => {
      const key = tk.id + c;
      if (nm >= at && nm < at + 10 && S.fired[key] !== t) { S.fired[key] = t; save(); inApp(tk.title, msg, 'task-' + tk.id + c); }
    });
  });
  // 3. habits with a reminder time
  S.habits.forEach(h => {
    if (!h.time || !due(h, t) || hdone(h, t)) return;
    const key = 'h' + h.id;
    if (nm >= mins(h.time) && nm < mins(h.time) + 30 && S.fired[key] !== t) { S.fired[key] = t; save(); inApp(h.title, 'Habit time. Keep the streak alive.', 'habit-' + h.id); }
  });
  // 4. morning: pick a priority
  if (S.settings.morningOn && nm >= mins(S.settings.morning) && nm < mins(S.settings.morning) + 60 && S.fired.morning !== t && !tasksOn(t).some(x => x.pr)) {
    S.fired.morning = t; save(); inApp('New day', "Set today's priority.", 'morning');
  }
  Object.keys(S.fired).forEach(k => { if (S.fired[k] !== t) delete S.fired[k]; });
}
setInterval(tick, 15000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); render(); } });
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'checkin' && !$('#ci')) openCheckin(today(), true); });

/* ---------- UI state + render ---------- */
const ui = { view: 'home', planDate: today(), proj: null, cal: { mode: 'month', anchor: today(), sel: today() }, an: { mode: 'week', off: 0 }, ideaForm: false };
const TITLES = { home: 'Today', plan: 'Planner', habits: 'Habits', projects: 'Projects', calendar: 'Calendar', analytics: 'Analytics', ideas: 'Idea bank', settings: 'Settings' };
const MORE = ['calendar', 'analytics', 'ideas', 'settings'];
const VIEWS = {};

function render() {
  applyTheme();
  $('#top').innerHTML = header();
  $('#view').innerHTML = ui.view === 'projects' && ui.proj ? vProject(ui.proj) : VIEWS[ui.view]();
  const items = [['home', 'Today'], ['plan', 'Plan'], ['habits', 'Habits'], ['projects', 'Projects'], ['more', 'More']];
  const cur = MORE.includes(ui.view) ? 'more' : ui.view;
  $('#nav').innerHTML = items.map(([v, l]) => `<button data-act="nav" data-v="${v}" class="${cur === v ? 'on' : ''}" ${cur === v ? 'aria-current="page"' : ''}><span class="pill">${ic(v === 'plan' ? 'plan' : v)}</span>${l}</button>`).join('');
  const fab = { home: 'task', plan: 'task', calendar: 'task', habits: 'habit', ideas: 'idea' }[ui.view];
  $('#fab').style.display = fab ? 'grid' : 'none';
  $('#fab').innerHTML = ic('plus', 28);
  $('#fab').dataset.kind = fab || '';
  $('#fab').setAttribute('aria-label', { task: 'Add task', habit: 'Add habit', idea: 'Add idea' }[fab] || 'Add');
}
function header() {
  const t = today(), cs = ciStreak();
  const subs = { home: fmtLong(t), plan: 'Tasks and time blocks', habits: 'Streaks and consistency', projects: ui.proj ? P(ui.proj).tag : 'Your five commitments', calendar: 'Plan the week and month', analytics: 'How you are really doing', ideas: 'Park it here, finish what you started', settings: 'Alarms, theme, data' };
  return `<div class="hd-row"><div><h1>${ui.proj && ui.view === 'projects' ? esc(P(ui.proj).name) : TITLES[ui.view]}</h1><div class="sub">${esc(subs[ui.view])}</div></div>
  <button class="chip ${S.checkins[t] ? 'on' : ''}" data-act="ci" aria-label="Daily check-in, ${cs} day streak">${ic('bell', 16)}${cs} day${cs === 1 ? '' : 's'}</button></div>`;
}
const go = v => { ui.view = v; ui.proj = null; scrollTo(0, 0); render(); };

/* ---------- shared bits ---------- */
function ring(p, size = 104) {
  const c = 2 * Math.PI * 52;
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="${p}% of today done" style="flex:none">
    <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="13"/>
    <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p / 100)}" transform="rotate(-90 60 60)"/>
    <text x="60" y="68" text-anchor="middle" font-size="28" font-weight="900" fill="currentColor" style="letter-spacing:-1px">${p}%</text></svg>`;
}
function taskRow(t) {
  const p = P(t.project);
  return `<div class="row ${t.done ? 'done' : ''}">
    <button class="chk ${t.done ? 'on' : ''}" data-act="tt" data-id="${t.id}" aria-label="${t.done ? 'Mark not done' : 'Mark done'}: ${esc(t.title)}">${t.done ? ic('check', 18) : ''}</button>
    <div class="grow" data-act="et" data-id="${t.id}"><div class="ttl">${esc(t.title)}</div>
    <div class="sub">${t.start ? `<span>${fmtT(t.start)}${t.end ? ' to ' + fmtT(t.end) : ''}</span>` : ''}<span><i class="dot" style="background:${p.color}"></i> ${esc(p.name)}</span></div></div>
    ${t.pr ? '<span class="star">Priority</span>' : ''}</div>`;
}
function habitQuick(h) {
  const t = today(), s = streak(h), p = P(h.project);
  return `<div class="row ${hdone(h, t) ? 'done' : ''}">
    <button class="chk ${hdone(h, t) ? 'on' : ''}" data-act="th" data-id="${h.id}" data-k="${t}" aria-label="Toggle ${esc(h.title)}">${hdone(h, t) ? ic('check', 18) : ''}</button>
    <div class="grow"><div class="ttl">${esc(h.title)}</div><div class="sub"><span><i class="dot" style="background:${p.color}"></i> ${esc(p.name)}</span></div></div>
    <span class="flame">${ic('habits', 16)}${s}</span></div>`;
}
function projBar(pr) {
  const ms = pr.milestones, n = ms.length, d = ms.filter(m => m.done).length;
  return { n, d, pct: n ? Math.round(100 * d / n) : 0 };
}

/* ---------- Dashboard ---------- */
VIEWS.home = function () {
  const t = today(), st = dayStats(t), ci = S.checkins[t], nm = nowMins();
  const all = tasksOn(t), prs = all.filter(x => x.pr);
  const nxt = all.find(x => !x.done && x.start && mins(x.start) >= nm);
  const hs = S.habits.filter(h => due(h, t));
  const yk = addDays(t, -1);
  const ymiss = !S.checkins[yk] && (S.tasks.some(x => x.date === yk) || S.habits.some(h => due(h, yk)));
  const overdue = nm >= mins(S.settings.checkin);
  const hr = new Date().getHours(), greet = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  let h = `<div class="hero">${ring(st.pct || 0)}<div class="grow"><div class="big">${greet}</div>
    <div>${st.total ? `${st.done} of ${st.total} done today` : 'Nothing planned yet'}</div>
    ${nxt ? `<div class="nx">Next: ${esc(nxt.title)} at ${fmtT(nxt.start)}</div>` : ''}</div></div>`;
  if (ymiss) h += `<button class="banner" data-act="ciY">Yesterday has no check-in. Log it now.</button>`;
  if (ci) h += `<div class="card"><b>Checked in today</b><div class="sub">You rated today ${ci.rating} of 5</div><div class="qt">${esc(clip(ci.did, 140))}</div><button class="btn ghost sm" data-act="ci">Edit check-in</button></div>`;
  else h += `<div class="card ${overdue ? 'warn' : ''}"><b>${overdue ? 'Check-in overdue' : 'Check-in at ' + fmtT(S.settings.checkin)}</b><div class="sub">Write what you actually did today. The alarm repeats until you do.</div><button class="btn" data-act="ci">${overdue ? 'Check in now' : 'Check in early'}</button></div>`;
  h += `<h2 class="sec">Today's priority <button class="lnk" data-act="nt" data-pr="1">Add</button></h2><div class="card">${prs.length ? prs.map(taskRow).join('') : `<div class="empty">No priority set. Pick the one thing that makes today a win.</div>`}</div>`;
  const rest = all.filter(x => !x.pr);
  if (rest.length) h += `<h2 class="sec">Rest of today <button class="lnk" data-act="nav" data-v="plan">Planner</button></h2><div class="card">${rest.map(taskRow).join('')}</div>`;
  h += `<h2 class="sec">Habits today <button class="lnk" data-act="nav" data-v="habits">All habits</button></h2><div class="card">${hs.length ? hs.map(habitQuick).join('') : `<div class="empty">${S.habits.length ? 'No habits are due today.' : 'No habits yet. Add your first one.'}</div>`}</div>`;
  h += `<h2 class="sec">Projects <button class="lnk" data-act="nav" data-v="projects">Open</button></h2><div class="card">` + PROJECTS.map(p => {
    const pr = P(p.id), b = projBar(pr), open = S.tasks.filter(x => x.project === p.id && !x.done && x.date >= t).length;
    return `<div class="row" data-act="proj" data-id="${p.id}"><i class="dot" style="background:${p.color}"></i><div class="grow"><div class="ttl">${esc(p.name)}</div><div class="sub">${b.n ? b.d + ' of ' + b.n + ' milestones' : 'No milestones yet'}</div></div><span class="sub">${open} open</span></div>`;
  }).join('') + `</div>`;
  return h;
};

/* ---------- Daily planner ---------- */
VIEWS.plan = function () {
  const k = ui.planDate, ts = tasksOn(k), t = today();
  const timed = ts.filter(x => x.start), any = ts.filter(x => !x.start), st = dayStats(k);
  let h = `<div class="dbar"><button class="ibtn" data-act="pn" data-n="-1" aria-label="Previous day">${ic('left')}</button><div class="t">${k === t ? 'Today' : fmtShort(k)}</div><button class="ibtn" data-act="pn" data-n="1" aria-label="Next day">${ic('right')}</button></div>`;
  if (k !== t) h += `<div class="btns" style="margin-bottom:12px"><button class="chip" data-act="pt">Back to today</button></div>`;
  h += `<div class="card"><b>${st.tdone} of ${st.tasks} tasks done</b><div class="pbar" style="margin-top:8px"><i style="width:${st.tasks ? Math.round(100 * st.tdone / st.tasks) : 0}%"></i></div></div>`;
  h += `<h2 class="sec">Time blocks</h2>`;
  if (!timed.length) h += `<div class="card"><div class="empty">No time blocks. Give your priority a start and end time.</div></div>`;
  else {
    let prevEnd = null, nowShown = k !== t;
    timed.forEach(x => {
      const s = mins(x.start), e = x.end ? mins(x.end) : s + 30;
      if (!nowShown && s >= nowMins()) { h += `<div class="now">Now ${fmtT(pad(new Date().getHours()) + ':' + pad(new Date().getMinutes()))}<i></i></div>`; nowShown = true; }
      if (prevEnd !== null && s - prevEnd >= 30) h += `<div class="gap">${dur(s - prevEnd)} free</div>`;
      const clash = prevEnd !== null && s < prevEnd, p = P(x.project);
      h += `<div class="blk"><div class="tm">${fmtT(x.start).replace(' ', '&nbsp;')}${x.end ? `<br><span style="font-weight:500">${fmtT(x.end).replace(' ', '&nbsp;')}</span>` : ''}</div>
      <div class="bx ${x.done ? 'done' : ''} ${clash ? 'clash' : ''}" style="border-left-color:${p.color}">
      <button class="chk ${x.done ? 'on' : ''}" data-act="tt" data-id="${x.id}" aria-label="Toggle ${esc(x.title)}">${x.done ? ic('check', 18) : ''}</button>
      <div class="grow" data-act="et" data-id="${x.id}"><div class="ttl" style="font-weight:700">${esc(x.title)}</div><div class="sub">${esc(p.name)}${clash ? '<b style="color:var(--danger)">Overlaps the block above</b>' : ''}</div></div>${x.pr ? '<span class="star">Priority</span>' : ''}</div></div>`;
      prevEnd = Math.max(prevEnd ?? 0, e);
    });
  }
  h += `<h2 class="sec">Anytime today</h2><div class="card">${any.length ? any.map(taskRow).join('') : '<div class="empty">Nothing unscheduled.</div>'}</div>`;
  return h;
};

/* ---------- Habit tracker ---------- */
function habitCard(h) {
  const t = today(), s = streak(h), best = bestStreak(h), r = rate(h, 30), m = missed7(h), p = P(h.project);
  const days = [...Array(7)].map((_, i) => addDays(t, i - 6));
  const status = s >= 7 ? '<span class="badge good">On a roll</span>' : m >= 3 ? '<span class="badge bad">Slipping</span>' : '';
  return `<div class="card"><div class="hd-row"><div class="grow" data-act="eh" data-id="${h.id}"><div class="ttl" style="font-weight:800;font-size:17px">${esc(h.title)}</div>
    <div class="sub"><span><i class="dot" style="background:${p.color}"></i> ${esc(p.name)}</span><span>${h.days.length === 7 ? 'Every day' : h.days.map(d => DAYN[d]).join(', ')}</span>${h.time ? `<span>Reminder ${fmtT(h.time)}</span>` : ''}</div></div>${status}</div>
    <div class="hrow">${days.map(k => { const d = due(h, k), dn = hdone(h, k); const cls = dn ? 'on' : d ? (k === t ? '' : 'miss') : 'off'; return `<button class="hd ${cls}" data-act="th" data-id="${h.id}" data-k="${k}" aria-label="${fmtShort(k)}: ${dn ? 'done' : d ? 'not done' : 'rest day'}">${dn ? ic('check', 16) : DAYL[wd(k)]}</button>`; }).join('')}</div>
    <div class="stats"><span>Streak <b>${s}</b></span><span>Best <b>${best}</b></span><span>30 days <b>${r === null ? '-' : r + '%'}</b></span><span>Missed <b>${m}</b> of last 7</span></div></div>`;
}
VIEWS.habits = function () {
  const t = today(), hs = S.habits.filter(h => due(h, t)), dn = hs.filter(h => hdone(h, t)).length;
  if (!S.habits.length) return `<div class="card"><b>Build the base</b><p class="sub">Habits are the small daily proofs that you are who you say you are. Start with one per project.</p><button class="btn" data-act="nh">Add your first habit</button></div>`;
  const slip = S.habits.filter(h => missed7(h) >= 3);
  let h = `<div class="card"><b>${dn} of ${hs.length} due today</b><div class="pbar" style="margin-top:8px"><i style="width:${hs.length ? Math.round(100 * dn / hs.length) : 0}%"></i></div></div>`;
  if (slip.length) h += `<div class="banner" style="border-color:var(--danger)">Slipping: ${slip.map(x => esc(x.title)).join(', ')}. Three or more misses in the last 7 days.</div>`;
  return h + S.habits.map(habitCard).join('');
};

/* ---------- Projects ---------- */
VIEWS.projects = function () {
  const t = today();
  return PROJECTS.map(p => {
    const pr = P(p.id), b = projBar(pr);
    const open = S.tasks.filter(x => x.project === p.id && !x.done && x.date >= t).length;
    const late = S.tasks.filter(x => x.project === p.id && !x.done && x.date < t).length;
    const hb = S.habits.filter(x => x.project === p.id).length;
    return `<div class="card pc" style="border-left-color:${p.color}" data-act="proj" data-id="${p.id}"><div class="hd-row"><div><div style="font-weight:900;font-size:21px;letter-spacing:-.03em">${esc(p.name)}</div><div class="sub">${esc(p.tag)}</div></div><span class="sub"><b style="font-size:20px;color:var(--ink)">${b.pct}%</b></span></div>
    <div class="pbar" style="margin:10px 0"><i style="width:${b.pct}%;background:${p.color}"></i></div>
    <div class="sub"><span>${b.n ? b.d + ' of ' + b.n + ' milestones' : 'No milestones yet'}</span><span>${open} open tasks</span>${late ? `<span style="color:var(--danger);font-weight:700">${late} overdue</span>` : ''}<span>${hb} habits</span></div>
    ${pr.next ? `<div class="qt"><b>Next:</b> ${esc(pr.next)}</div>` : ''}</div>`;
  }).join('');
};
function vProject(id) {
  const p = P(id), t = today(), b = projBar(p);
  const tasks = S.tasks.filter(x => x.project === id && !x.done).sort((a, b2) => a.date.localeCompare(b2.date)).slice(0, 8);
  const habs = S.habits.filter(x => x.project === id);
  return `<div class="btns" style="margin-bottom:12px"><button class="chip" data-act="back">${ic('left', 16)} All projects</button></div>
  <div class="card pc" style="border-left-color:${p.color}"><div class="hd-row"><b>${b.d} of ${b.n} milestones</b><b style="font-size:22px">${b.pct}%</b></div><div class="pbar" style="margin-top:8px"><i style="width:${b.pct}%;background:${p.color}"></i></div></div>
  <label>Next action<input data-chg="pnext" data-id="${id}" value="${esc(p.next)}" placeholder="The very next thing to do"></label>
  <h2 class="sec">Milestones</h2><div class="card">${p.milestones.length ? p.milestones.map(m => `<div class="row ${m.done ? 'done' : ''}"><button class="chk ${m.done ? 'on' : ''}" data-act="tms" data-id="${id}" data-m="${m.id}" aria-label="Toggle milestone">${m.done ? ic('check', 18) : ''}</button><div class="grow ttl">${esc(m.title)}</div><button class="ibtn" style="width:36px;height:36px" data-act="dms" data-id="${id}" data-m="${m.id}" aria-label="Delete milestone">${ic('trash', 16)}</button></div>`).join('') : '<div class="empty">Add the big steps that finish this project.</div>'}
  <div class="two" style="grid-template-columns:1fr auto;margin-top:10px"><input id="ms-new" data-enter="addMs" data-id="${id}" placeholder="New milestone"><button class="btn sm" style="margin:0" data-act="addMs" data-id="${id}">Add</button></div></div>
  <h2 class="sec">Open tasks <button class="lnk" data-act="nt" data-project="${id}">Add task</button></h2><div class="card">${tasks.length ? tasks.map(x => `<div class="row"><button class="chk" data-act="tt" data-id="${x.id}" aria-label="Mark done"></button><div class="grow" data-act="et" data-id="${x.id}"><div class="ttl">${esc(x.title)}</div><div class="sub">${x.date < t ? '<b style="color:var(--danger)">Overdue</b> ' : ''}${fmtShort(x.date)}</div></div></div>`).join('') : '<div class="empty">No open tasks.</div>'}</div>
  ${habs.length ? `<h2 class="sec">Habits</h2><div class="card">${habs.map(habitQuick).join('')}</div>` : ''}
  <label>Notes<textarea data-chg="pnotes" data-id="${id}" placeholder="Links, ideas, decisions">${esc(p.notes)}</textarea></label>`;
}

/* ---------- Calendar ---------- */
VIEWS.calendar = function () {
  const c = ui.cal, t = today();
  let h = `<div class="seg"><button class="${c.mode === 'week' ? 'on' : ''}" data-act="cmode" data-m="week">Week</button><button class="${c.mode === 'month' ? 'on' : ''}" data-act="cmode" data-m="month">Month</button></div>`;
  if (c.mode === 'month') {
    const a = parseKey(c.anchor), first = dkey(new Date(a.getFullYear(), a.getMonth(), 1));
    const start = addDays(first, -wd(first));
    h += `<div class="dbar"><button class="ibtn" data-act="cnav" data-n="-1" aria-label="Previous month">${ic('left')}</button><div class="t">${MONTHF[a.getMonth()]} ${a.getFullYear()}</div><button class="ibtn" data-act="cnav" data-n="1" aria-label="Next month">${ic('right')}</button></div>`;
    h += `<div class="mg">${DAYL.map(d => `<div class="mh">${d}</div>`).join('')}`;
    for (let i = 0; i < 42; i++) {
      const k = addDays(start, i), inM = parseKey(k).getMonth() === a.getMonth(), st = dayStats(k);
      const cols = [...new Set(tasksOn(k).map(x => P(x.project).color))].slice(0, 3);
      h += `<button class="cd ${inM ? '' : 'mute'} ${k === c.sel ? 'sel' : ''} ${k === t ? 'today' : ''}" data-act="csel" data-k="${k}" aria-label="${fmtShort(k)}, ${st.tasks} tasks">${parseKey(k).getDate()}<span class="dots">${cols.map(x => `<i style="background:${x}"></i>`).join('')}</span><span class="pb"><i style="width:${S.checkins[k] ? 100 : (st.pct || 0)}%"></i></span></button>`;
    }
    h += `</div><div class="sub" style="margin-top:8px">Bar under each day: full when you checked in, otherwise how much of the plan you finished.</div>`;
    h += dayPanel(c.sel);
  } else {
    const ws = weekStart(c.anchor);
    h += `<div class="dbar"><button class="ibtn" data-act="cnav" data-n="-1" aria-label="Previous week">${ic('left')}</button><div class="t">${fmtShort(ws)} to ${fmtShort(addDays(ws, 6))}</div><button class="ibtn" data-act="cnav" data-n="1" aria-label="Next week">${ic('right')}</button></div>`;
    for (let i = 0; i < 7; i++) {
      const k = addDays(ws, i), ts = tasksOn(k), st = dayStats(k);
      h += `<div class="card" style="${k === t ? '' : 'box-shadow:none'}"><div class="hd-row"><b>${k === t ? 'Today, ' : ''}${fmtShort(k)}</b><span class="sub">${st.pct === null ? 'Free' : st.pct + '% done'}</span></div>
      ${ts.length ? ts.map(taskRow).join('') : '<div class="empty">Nothing planned.</div>'}<button class="btn ghost sm" style="margin-top:8px" data-act="nt" data-date="${k}">Add to ${DAYN[i]}</button></div>`;
    }
  }
  return h;
};
function dayPanel(k) {
  const ts = tasksOn(k), ci = S.checkins[k];
  return `<h2 class="sec">${fmtLong(k)}</h2><div class="card">${ts.length ? ts.map(taskRow).join('') : '<div class="empty">Nothing planned for this day.</div>'}
  <div class="btns" style="margin-top:10px"><button class="btn sm" data-act="nt" data-date="${k}">Add task</button><button class="btn ghost sm" data-act="openPlan" data-k="${k}">Open in planner</button></div></div>
  ${ci ? `<div class="card"><b>Check-in, rated ${ci.rating} of 5</b><div class="qt">${esc(ci.did)}</div>${ci.block ? `<div class="sub">Got in the way: ${esc(ci.block)}</div>` : ''}</div>` : k < today() ? `<button class="banner" data-act="ciK" data-k="${k}">No check-in for this day. Log it.</button>` : ''}`;
}

/* ---------- Analytics ---------- */
function periodDays(off) {
  const t = today(); let s, e;
  if (ui.an.mode === 'week') { s = addDays(weekStart(t), 7 * off); e = addDays(s, 6); }
  else { const d = parseKey(t), f = new Date(d.getFullYear(), d.getMonth() + off, 1), l = new Date(f.getFullYear(), f.getMonth() + 1, 0); s = dkey(f); e = dkey(l); }
  const a = []; for (let k = s; k <= e; k = addDays(k, 1)) a.push(k);
  return a;
}
function agg(days) {
  const t = today(); let total = 0, done = 0, tt = 0, td = 0, ht = 0, hd = 0, ci = 0, rs = 0, rn = 0, el = 0;
  days.forEach(k => {
    if (k > t) return; el++;
    const s = dayStats(k); total += s.total; done += s.done; tt += s.tasks; td += s.tdone; ht += s.habits; hd += s.hdone;
    const c = S.checkins[k]; if (c) { ci++; rs += c.rating; rn++; }
  });
  return { total, done, pct: total ? Math.round(100 * done / total) : null, tt, td, ht, hd, ci, el, avg: rn ? (rs / rn).toFixed(1) : null };
}
VIEWS.analytics = function () {
  const A = ui.an, days = periodDays(A.off), a = agg(days), prev = agg(periodDays(A.off - 1)), t = today();
  const label = A.mode === 'week' ? `${fmtShort(days[0])} to ${fmtShort(days[6])}` : `${MONTHF[parseKey(days[0]).getMonth()]} ${parseKey(days[0]).getFullYear()}`;
  const delta = (a.pct !== null && prev.pct !== null) ? a.pct - prev.pct : null;
  let h = `<div class="seg"><button class="${A.mode === 'week' ? 'on' : ''}" data-act="amode" data-m="week">Weekly</button><button class="${A.mode === 'month' ? 'on' : ''}" data-act="amode" data-m="month">Monthly</button></div>
  <div class="dbar"><button class="ibtn" data-act="anav" data-n="-1" aria-label="Previous">${ic('left')}</button><div class="t">${label}</div><button class="ibtn" data-act="anav" data-n="1" aria-label="Next" ${A.off >= 0 ? 'disabled style="opacity:.3"' : ''}>${ic('right')}</button></div>`;
  h += `<div class="kpis">
    <div class="kpi"><div class="sub">Overall score</div><b>${a.pct === null ? '-' : a.pct + '%'}</b><div class="d ${delta === null ? '' : delta >= 0 ? 'up' : 'dn'}">${delta === null ? 'No earlier period' : (delta >= 0 ? '+' : '') + delta + ' pts vs last ' + A.mode}</div></div>
    <div class="kpi"><div class="sub">Check-ins</div><b>${a.ci}/${a.el}</b><div class="d">${a.avg ? 'Avg rating ' + a.avg : 'No ratings yet'}</div></div>
    <div class="kpi"><div class="sub">Tasks done</div><b>${a.td}/${a.tt}</b><div class="d">${a.tt ? Math.round(100 * a.td / a.tt) + '%' : 'None planned'}</div></div>
    <div class="kpi"><div class="sub">Habits done</div><b>${a.hd}/${a.ht}</b><div class="d">${a.ht ? Math.round(100 * a.hd / a.ht) + '%' : 'None due'}</div></div></div>`;
  // chart
  const W = 320, n = days.length, bw = W / n;
  let bars = '';
  days.forEach((k, i) => {
    const x = i * bw, s = k <= t ? dayStats(k) : null;
    if (s && s.pct !== null) { const hh = Math.max(3, s.pct / 100 * 80); bars += `<rect x="${x + bw * .14}" y="${90 - hh}" width="${bw * .72}" height="${hh}" rx="${Math.min(4, bw / 4)}" fill="currentColor"/>`; }
    else bars += `<rect x="${x + bw * .3}" y="87" width="${bw * .4}" height="3" rx="1.5" fill="currentColor" opacity=".25"/>`;
    const lab = A.mode === 'week' ? DAYL[i] : ((i + 1) % 5 === 0 || i === 0 ? i + 1 : '');
    if (lab !== '') bars += `<text x="${x + bw / 2}" y="106" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" opacity=".7">${lab}</text>`;
  });
  h += `<h2 class="sec">Daily completion</h2><div class="card"><svg class="chart" viewBox="0 0 ${W} 112" role="img" aria-label="Bar chart of daily completion"><line x1="0" y1="90.5" x2="${W}" y2="90.5" stroke="currentColor" opacity=".3"/>${bars}</svg></div>`;
  // projects
  h += `<h2 class="sec">By project</h2><div class="card">` + [...PROJECTS, GENERAL].map(p => {
    const ts = days.flatMap(k => S.tasks.filter(x => x.date === k && x.project === p.id)), d = ts.filter(x => x.done).length;
    if (!ts.length && p.id === 'none') return '';
    return `<div class="row"><i class="dot" style="background:${p.color}"></i><div class="grow"><div class="ttl">${esc(p.name)}</div><div class="pbar" style="margin-top:6px"><i style="width:${ts.length ? Math.round(100 * d / ts.length) : 0}%;background:${p.color}"></i></div></div><span class="sub">${ts.length ? d + '/' + ts.length : 'No tasks'}</span></div>`;
  }).join('') + `</div>`;
  // habits
  const hr = S.habits.map(x => { let d = 0, dn = 0; days.forEach(k => { if (k <= t && due(x, k)) { if (hdone(x, k)) { d++; dn++; } else if (k !== t) d++; } }); return { x, d, dn, r: d ? Math.round(100 * dn / d) : null }; }).filter(o => o.r !== null).sort((p, q) => q.r - p.r);
  h += `<h2 class="sec">Habit consistency</h2><div class="card">${hr.length ? hr.map(o => `<div class="row"><div class="grow"><div class="ttl">${esc(o.x.title)}</div><div class="pbar" style="margin-top:6px"><i style="width:${o.r}%"></i></div></div><span class="sub"><b>${o.r}%</b> ${o.dn}/${o.d}</span></div>`).join('') : '<div class="empty">No habit data in this period.</div>'}</div>`;
  if (hr.length > 1) h += `<div class="sub" style="margin-bottom:14px">Strongest: <b>${esc(hr[0].x.title)}</b>. Needs attention: <b>${esc(hr[hr.length - 1].x.title)}</b>.</div>`;
  // feedback log
  const notes = days.filter(k => S.checkins[k]).reverse().slice(0, 6);
  h += `<h2 class="sec">Your own words</h2><div class="card">${notes.length ? notes.map(k => `<div class="row" style="align-items:flex-start"><div class="grow"><div class="sub"><b>${fmtShort(k)}</b><span>Rated ${S.checkins[k].rating}/5</span></div><div class="qt">${esc(clip(S.checkins[k].did, 160))}</div>${S.checkins[k].block ? `<div class="sub">In the way: ${esc(clip(S.checkins[k].block, 100))}</div>` : ''}</div></div>`).join('') : '<div class="empty">Check-ins you write will show up here.</div>'}</div>`;
  return h;
};

/* ---------- Idea bank ---------- */
VIEWS.ideas = function () {
  const t = today(), live = S.ideas.filter(i => i.status === 'parked');
  const ready = live.filter(i => i.review <= t), waiting = live.filter(i => i.review > t);
  const others = S.ideas.filter(i => i.status !== 'parked');
  const card = i => `<div class="card"><div style="font-weight:800;font-size:17px">${esc(i.title)}</div>${i.note ? `<div class="sub" style="margin-top:4px">${esc(i.note)}</div>` : ''}
    <div class="sub" style="margin-top:6px">${i.status === 'parked' ? (i.review <= t ? '<b style="color:var(--ink)">Ready to review</b>' : 'Review on ' + fmtShort(i.review)) : i.status === 'promoted' ? 'Promoted to ' + esc(P(i.project).name) : 'Dropped'}</div>
    ${i.status === 'parked' ? `<div class="btns" style="margin-top:10px"><button class="btn sm" data-act="ipro" data-id="${i.id}">Promote</button><button class="btn ghost sm" data-act="isnz" data-id="${i.id}">Wait 14 more days</button><button class="btn ghost sm" data-act="idrop" data-id="${i.id}">Drop</button></div>` : ''}</div>`;
  let h = `<div class="card warn"><b>${PROJECTS.length} projects are already running</b><div class="sub">New ideas wait here for 14 days. Only promote one when the current work is on track.</div></div>`;
  if (!S.ideas.length) h += `<div class="card"><div class="empty">No ideas parked yet. Got a new interest? Capture it here and keep going with what you started.</div><button class="btn" data-act="ni">Park an idea</button></div>`;
  if (ready.length) h += `<h2 class="sec">Ready to review</h2>` + ready.map(card).join('');
  if (waiting.length) h += `<h2 class="sec">Parked</h2>` + waiting.map(card).join('');
  if (others.length) h += `<h2 class="sec">History</h2>` + others.map(card).join('');
  return h;
};

/* ---------- Settings ---------- */
VIEWS.settings = function () {
  const s = S.settings, perm = 'Notification' in window ? Notification.permission : 'unsupported';
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const size = Math.round((localStorage.getItem(KEY) || '').length / 1024);
  return `<h2 class="sec">Daily check-in</h2><div class="card">
    <label>Check-in time<input type="time" data-chg="checkin" value="${s.checkin}"></label>
    <label>Repeat the alarm every<select data-chg="repeat">${[5, 10, 15, 20, 30, 45, 60].map(m => `<option value="${m}" ${s.repeat === m ? 'selected' : ''}>${m} minutes</option>`).join('')}</select></label>
    <p class="sub">From the check-in time the alarm repeats until you log your day.</p></div>
  <h2 class="sec">Notifications</h2><div class="card">
    <b>${perm === 'granted' && s.notify ? 'On' : perm === 'denied' ? 'Blocked in Android settings' : 'Off'}</b>
    <div class="btns"><button class="btn sm" style="margin-top:10px" data-act="enableN">${perm === 'granted' && s.notify ? 'Re-check permission' : 'Turn on notifications'}</button>${s.notify ? '<button class="btn ghost sm" style="margin-top:10px" data-act="testN">Send test</button><button class="btn ghost sm" style="margin-top:10px" data-act="testA">Test alarm</button>' : ''}</div>
    <label>Task reminder<select data-chg="lead">${[0, 5, 10, 15, 30].map(m => `<option value="${m}" ${s.lead === m ? 'selected' : ''}>${m ? m + ' minutes before' : 'At start time'}</option>`).join('')}</select></label>
    <label class="tg"><input type="checkbox" data-chg="morningOn" ${s.morningOn ? 'checked' : ''}> Morning nudge to set a priority</label>
    <label>Morning nudge time<input type="time" data-chg="morning" value="${s.morning}"></label>
    <label class="tg"><input type="checkbox" data-chg="sound" ${s.sound ? 'checked' : ''}> Alarm sound while the app is open</label>
    <p class="sub">Alarms are best-effort in a web app. For the most reliable alerts: install the app, allow notifications, set battery use for Lock In to Unrestricted in Android settings, and open the app once a day.</p></div>
  <h2 class="sec">Look</h2><div class="card"><div class="seg">${['auto', 'light', 'dark'].map(m => `<button class="${s.theme === m ? 'on' : ''}" data-act="theme" data-m="${m}">${m === 'auto' ? 'Match phone' : m[0].toUpperCase() + m.slice(1)}</button>`).join('')}</div></div>
  <h2 class="sec">Install</h2><div class="card">${standalone ? '<b>Installed</b><div class="sub">You are running Lock In as an app.</div>' : `<div class="sub">Add Lock In to your home screen to get its own icon and open without the browser bar.</div><button class="btn" data-act="install">Install app</button><div class="sub" style="margin-top:8px">If nothing happens: Chrome menu, then Install app or Add to Home screen.</div>`}</div>
  <h2 class="sec">Your data</h2><div class="card"><div class="sub">Everything is stored on this phone only (${size} KB). Clearing browser data erases it, so export a backup now and then.</div>
    <div class="btns"><button class="btn sm" style="margin-top:10px" data-act="export">Export backup</button><button class="btn ghost sm" style="margin-top:10px" data-act="import">Import backup</button><button class="btn danger sm" style="margin-top:10px" data-act="reset">Erase everything</button></div>
    <input type="file" id="imp" accept="application/json" style="display:none"></div>`;
};

/* ---------- sheets ---------- */
function openSheet(html) {
  $('#layer').innerHTML = `<div class="back" data-act="closeSheet"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
  const f = $('#layer input:not([type=checkbox]):not([type=date]):not([type=time])'); if (f && !f.value) setTimeout(() => f.focus(), 150);
}
function closeSheet() { $('#layer').innerHTML = ''; }
const val = id => { const e = $('#' + id); return e ? e.value.trim() : ''; };

function taskSheet(id, pre = {}) {
  const t = id ? S.tasks.find(x => x.id === id) : null;
  const v = t || { title: '', date: pre.date || (ui.view === 'plan' ? ui.planDate : ui.view === 'calendar' ? ui.cal.sel : today()), start: '', end: '', project: pre.project || 'none', pr: !!pre.pr };
  openSheet(`<h2>${t ? 'Edit task' : 'New task'}</h2>
  <label>What needs doing<input id="f-title" value="${esc(v.title)}" placeholder="e.g. Record the second verse" maxlength="120"></label>
  <div class="two"><label>Date<input type="date" id="f-date" value="${v.date}"></label><label>Project<select id="f-proj">${projOpts(v.project)}</select></label></div>
  <div class="two"><label>Start time<input type="time" id="f-start" value="${v.start || ''}"></label><label>End time<input type="time" id="f-end" value="${v.end || ''}"></label></div>
  <label class="tg"><input type="checkbox" id="f-pr" ${v.pr ? 'checked' : ''}> This is the day's priority</label>
  <div class="btns" style="margin-top:6px"><button class="btn" data-act="saveTask" data-id="${id || ''}">Save task</button>${t ? `<button class="btn danger" data-act="delTask" data-id="${id}">Delete</button>` : ''}<button class="btn ghost" data-act="closeSheet">Cancel</button></div>`);
}
function habitSheet(id) {
  const h = id ? S.habits.find(x => x.id === id) : null;
  const v = h || { title: '', project: 'none', days: [0, 1, 2, 3, 4, 5, 6], time: '' };
  openSheet(`<h2>${h ? 'Edit habit' : 'New habit'}</h2>
  <label>Habit<input id="f-title" value="${esc(v.title)}" placeholder="e.g. 20 minute workout" maxlength="80"></label>
  <label>Project<select id="f-proj">${projOpts(v.project)}</select></label>
  <label>Days</label><div class="chips" id="f-days">${DAYN.map((d, i) => `<button type="button" class="chip ${v.days.includes(i) ? 'on' : ''}" data-act="dayChip" data-i="${i}">${d}</button>`).join('')}</div>
  <label>Reminder time (optional)<input type="time" id="f-time" value="${v.time || ''}"></label>
  <div class="btns" style="margin-top:6px"><button class="btn" data-act="saveHabit" data-id="${id || ''}">Save habit</button>${h ? `<button class="btn danger" data-act="delHabit" data-id="${id}">Delete</button>` : ''}<button class="btn ghost" data-act="closeSheet">Cancel</button></div>`);
}
function ideaSheet() {
  openSheet(`<h2>Park an idea</h2><p class="sub">It waits 14 days. If you still want it then, you decide how it fits.</p>
  <label>Idea<input id="f-title" placeholder="e.g. Start a podcast" maxlength="100"></label>
  <label>Why does it excite you? (optional)<textarea id="f-note" maxlength="300"></textarea></label>
  <div class="btns"><button class="btn" data-act="saveIdea">Park it</button><button class="btn ghost" data-act="closeSheet">Cancel</button></div>`);
}
function promoteSheet(id) {
  const i = S.ideas.find(x => x.id === id), ws = weekStart(today()), a = agg([...Array(7)].map((_, n) => addDays(ws, n)));
  openSheet(`<h2>Promote this idea</h2><div class="qt"><b>${esc(i.title)}</b></div>
  <div class="card warn" style="margin-top:12px"><b>Reality check</b><div class="sub">${a.pct === null ? 'Nothing is planned this week yet.' : `This week you have finished ${a.pct}% of your plan.`} Adding this means less time for the five projects. Only continue if the current work is on track.</div></div>
  <label>Add it as a milestone in<select id="f-proj">${PROJECTS.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label>
  <div class="btns"><button class="btn" data-act="doPromote" data-id="${id}">Add to project</button><button class="btn ghost" data-act="closeSheet">Not yet</button></div>`);
}
function moreSheet() {
  openSheet(`<h2>More</h2><div class="card" style="margin-top:12px">${[['calendar', 'Calendar', 'Week and month planning'], ['analytics', 'Analytics', 'Weekly and monthly performance'], ['ideas', 'Idea bank', 'Park new interests'], ['settings', 'Settings', 'Alarms, theme, backup']].map(([v, n, d]) => `<div class="row" data-act="nav" data-v="${v}" style="cursor:pointer"><span class="pill" style="border-color:var(--line)">${ic(v)}</span><div class="grow"><div class="ttl">${n}</div><div class="sub">${d}</div></div>${ic('right', 18)}</div>`).join('')}</div>`);
}

/* ---------- daily check-in ---------- */
let ciRating = 0;
function openCheckin(k = today(), alarm = false) {
  const c = S.checkins[k] || {}; ciRating = c.rating || 0;
  const ts = tasksOn(k), hs = S.habits.filter(h => due(h, k)), st = dayStats(k);
  const rows = ts.map(x => `<div class="row ${x.done ? 'done' : ''}"><button class="chk ${x.done ? 'on' : ''}" data-act="ciT" data-id="${x.id}" aria-label="Toggle ${esc(x.title)}">${x.done ? ic('check', 18) : ''}</button><div class="grow ttl">${esc(x.title)}</div></div>`).join('')
    + hs.map(x => `<div class="row ${hdone(x, k) ? 'done' : ''}"><button class="chk ${hdone(x, k) ? 'on' : ''}" data-act="ciH" data-id="${x.id}" data-k="${k}" aria-label="Toggle ${esc(x.title)}">${hdone(x, k) ? ic('check', 18) : ''}</button><div class="grow ttl">${esc(x.title)}</div><span class="sub">Habit</span></div>`).join('');
  $('#layer').innerHTML = `<div class="full" id="ci" data-k="${k}"><div class="inner">
    <div class="hd-row"><div><h2>${alarm ? 'Time to check in' : 'Daily check-in'}</h2><div class="sub">${fmtLong(k)}</div></div>
    ${alarm ? `<span class="ring-pulse" style="color:var(--ink)">${ic('bell', 34)}</span>` : `<button class="ibtn" data-act="closeCi" aria-label="Close">${ic('x')}</button>`}</div>
    <div class="card" style="margin-top:16px"><b id="ci-sum">${st.done} of ${st.total} done</b><div class="sub">Tick off what you really did. Be honest.</div><div style="margin-top:6px">${rows || '<div class="empty">Nothing was planned for this day.</div>'}</div></div>
    <label>What did you get done today?<textarea id="ci-did" placeholder="Say it plainly. What moved forward?">${esc(c.did || '')}</textarea></label>
    <label>What got in the way? (optional)<textarea id="ci-block" style="min-height:64px">${esc(c.block || '')}</textarea></label>
    <label>Tomorrow's one priority (optional)<input id="ci-tmr" placeholder="The one thing" maxlength="120"></label>
    <label>How was today?</label><div class="rate" id="ci-rate">${[1, 2, 3, 4, 5].map(n => `<button data-act="rate" data-v="${n}" class="${ciRating === n ? 'on' : ''}" aria-label="${n} of 5">${n}</button>`).join('')}</div>
    <div class="sub" style="justify-content:space-between;margin-top:4px"><span>Rough</span><span>Locked in</span></div>
    <div class="btns" style="margin-top:14px"><button class="btn" data-act="saveCi">Save check-in</button>${alarm ? `<button class="btn ghost" data-act="snooze">Snooze ${S.settings.repeat} min</button>` : ''}</div>
  </div></div>`;
  if (alarm) startAlarmLoop();
}
function closeCi() { stopAlarmLoop(); $('#layer').innerHTML = ''; render(); }
function saveCheckin() {
  const k = $('#ci').dataset.k, did = val('ci-did');
  if (did.length < 8) { const f = $('#ci-did'); f.classList.add('shake'); setTimeout(() => f.classList.remove('shake'), 400); return toast('Write at least a sentence about what you did.'); }
  if (!ciRating) return toast('Rate your day from 1 to 5.');
  const st = dayStats(k);
  S.checkins[k] = { did, block: val('ci-block'), rating: ciRating, at: Date.now(), done: st.done, total: st.total };
  const tmr = val('ci-tmr');
  if (tmr) {
    S.tasks.push({ id: uid(), title: tmr, date: addDays(k, 1), start: '', end: '', project: 'none', pr: true, done: false });
  }
  S.snoozeUntil = 0; save(); stopAlarmLoop(); closeNotes('checkin'); scheduleTriggers();
  $('#layer').innerHTML = ''; render();
  buzz(60); toast(`Checked in. ${ciStreak()}-day streak.`);
}

/* ---------- actions ---------- */
const A = {
  nav: d => { if (d.v === 'more') return moreSheet(); closeSheet(); go(d.v); },
  closeSheet: (d, el, e) => { if (e.target === el || el.tagName === 'BUTTON') closeSheet(); },
  fab: () => { const k = $('#fab').dataset.kind; if (k === 'task') taskSheet(); else if (k === 'habit') habitSheet(); else if (k === 'idea') ideaSheet(); },
  nt: d => taskSheet(null, { date: d.date, project: d.project, pr: d.pr }),
  et: d => taskSheet(d.id),
  nh: () => habitSheet(), eh: d => habitSheet(d.id), ni: () => ideaSheet(),
  tt: d => { const t = S.tasks.find(x => x.id === d.id); if (!t) return; t.done = !t.done; t.doneAt = t.done ? Date.now() : 0; save(); buzz(25); render(); },
  th: d => { const h = S.habits.find(x => x.id === d.id); if (!h) return; const k = d.k || today(); if (h.log[k]) delete h.log[k]; else h.log[k] = 1; save(); buzz(25); render(); },
  dayChip: (d, el) => el.classList.toggle('on'),
  saveTask: d => {
    const title = val('f-title'); if (!title) return toast('Give the task a name.');
    const date = val('f-date') || today(), start = val('f-start'), end = val('f-end');
    if (end && !start) return toast('Add a start time, or clear the end time.');
    if (start && end && mins(end) <= mins(start)) return toast('End time must be after the start time.');
    const o = { title, date, start, end, project: val('f-proj') || 'none', pr: $('#f-pr').checked };
    if (d.id) Object.assign(S.tasks.find(x => x.id === d.id), o); else S.tasks.push({ id: uid(), done: false, ...o });
    save(); scheduleTriggers(); closeSheet(); render(); toast('Task saved');
  },
  delTask: d => { S.tasks = S.tasks.filter(x => x.id !== d.id); save(); scheduleTriggers(); closeSheet(); render(); toast('Task deleted'); },
  saveHabit: d => {
    const title = val('f-title'); if (!title) return toast('Name the habit.');
    const days = [...document.querySelectorAll('#f-days .chip.on')].map(e => +e.dataset.i);
    if (!days.length) return toast('Pick at least one day.');
    const o = { title, project: val('f-proj') || 'none', days, time: val('f-time') };
    if (d.id) Object.assign(S.habits.find(x => x.id === d.id), o); else S.habits.push({ id: uid(), created: today(), log: {}, ...o });
    save(); closeSheet(); render(); toast('Habit saved');
  },
  delHabit: d => { if (!confirm('Delete this habit and its streak history?')) return; S.habits = S.habits.filter(x => x.id !== d.id); save(); closeSheet(); render(); },
  pn: d => { ui.planDate = addDays(ui.planDate, +d.n); render(); },
  pt: () => { ui.planDate = today(); render(); },
  openPlan: d => { ui.planDate = d.k; go('plan'); },
  proj: d => { ui.view = 'projects'; ui.proj = d.id; scrollTo(0, 0); render(); },
  back: () => { ui.proj = null; render(); },
  addMs: d => { const i = $('#ms-new'), t = i.value.trim(); if (!t) return; S.projects.find(p => p.id === d.id).milestones.push({ id: uid(), title: t, done: false }); save(); render(); },
  tms: d => { const m = S.projects.find(p => p.id === d.id).milestones.find(x => x.id === d.m); m.done = !m.done; save(); buzz(25); render(); },
  dms: d => { const p = S.projects.find(x => x.id === d.id); p.milestones = p.milestones.filter(x => x.id !== d.m); save(); render(); },
  cmode: d => { ui.cal.mode = d.m; render(); },
  cnav: d => { const c = ui.cal, n = +d.n; if (c.mode === 'week') c.anchor = addDays(c.anchor, 7 * n); else { const a = parseKey(c.anchor); c.anchor = dkey(new Date(a.getFullYear(), a.getMonth() + n, 1)); c.sel = c.anchor; } render(); },
  csel: d => { ui.cal.sel = d.k; ui.cal.anchor = d.k; render(); },
  amode: d => { ui.an.mode = d.m; ui.an.off = 0; render(); },
  anav: d => { if (+d.n > 0 && ui.an.off >= 0) return; ui.an.off += +d.n; render(); },
  saveIdea: () => { const title = val('f-title'); if (!title) return toast('Name the idea.'); S.ideas.unshift({ id: uid(), title, note: val('f-note'), created: today(), review: addDays(today(), 14), status: 'parked' }); save(); closeSheet(); render(); toast('Parked for 14 days'); },
  ipro: d => promoteSheet(d.id),
  doPromote: d => { const i = S.ideas.find(x => x.id === d.id), pid = val('f-proj'); S.projects.find(p => p.id === pid).milestones.push({ id: uid(), title: i.title, done: false }); i.status = 'promoted'; i.project = pid; save(); closeSheet(); render(); toast('Added to ' + P(pid).name); },
  isnz: d => { S.ideas.find(x => x.id === d.id).review = addDays(today(), 14); save(); render(); },
  idrop: d => { S.ideas.find(x => x.id === d.id).status = 'dropped'; save(); render(); },
  theme: d => { S.settings.theme = d.m; save(); render(); },
  enableN: () => enableNotify(),
  testN: () => { notify('Test notification', 'This is how reminders will look.', 'test'); toast('Sent. Pull down your notification shade.'); },
  testA: () => { unlockAudio(); openCheckin(today(), true); },
  install: async () => { if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; render(); } else toast('Open the Chrome menu and tap Install app.'); },
  export: () => { const b = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `lock-in-backup-${today()}.json`; document.body.appendChild(a); a.click(); a.remove(); toast('Backup downloaded'); },
  import: () => $('#imp').click(),
  reset: () => { if (confirm('Erase all tasks, habits, projects and check-ins on this phone?') && confirm('This cannot be undone. Erase everything?')) { S = defaults(); save(); render(); toast('Erased'); } },
  ci: () => openCheckin(today(), false),
  ciY: () => openCheckin(addDays(today(), -1), false),
  ciK: d => openCheckin(d.k, false),
  closeCi: () => closeCi(),
  ciT: (d, el) => { const t = S.tasks.find(x => x.id === d.id); t.done = !t.done; save(); ciRefresh(el, t.done); },
  ciH: (d, el) => { const h = S.habits.find(x => x.id === d.id); if (h.log[d.k]) delete h.log[d.k]; else h.log[d.k] = 1; save(); ciRefresh(el, !!h.log[d.k]); },
  rate: d => { ciRating = +d.v; document.querySelectorAll('#ci-rate button').forEach(b => b.classList.toggle('on', +b.dataset.v === ciRating)); },
  saveCi: () => saveCheckin(),
  snooze: () => { S.snoozeUntil = Date.now() + S.settings.repeat * 60000; S.lastAlarm = Date.now(); save(); stopAlarmLoop(); $('#layer').innerHTML = ''; render(); toast(`The alarm returns in ${S.settings.repeat} minutes.`); }
};
function ciRefresh(el, on) {
  el.classList.toggle('on', on); el.innerHTML = on ? ic('check', 18) : ''; el.closest('.row').classList.toggle('done', on);
  const k = $('#ci').dataset.k, st = dayStats(k); $('#ci-sum').textContent = `${st.done} of ${st.total} done`; buzz(20);
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = A[el.dataset.act]; if (!fn) return;
  if (el.dataset.act === 'closeSheet' && e.target !== el && el.tagName !== 'BUTTON') return;
  if (el.dataset.act !== 'closeSheet') e.stopPropagation();
  fn(el.dataset, el, e);
});
const CHG = {
  pnext: el => { S.projects.find(p => p.id === el.dataset.id).next = el.value.trim(); save(); },
  pnotes: el => { S.projects.find(p => p.id === el.dataset.id).notes = el.value; save(); },
  checkin: el => { if (!el.value) return; S.settings.checkin = el.value; S.snoozeUntil = 0; S.lastAlarm = 0; save(); scheduleTriggers(); toast('Check-in set for ' + fmtT(el.value)); },
  repeat: el => { S.settings.repeat = +el.value; save(); scheduleTriggers(); },
  lead: el => { S.settings.lead = +el.value; save(); scheduleTriggers(); },
  morning: el => { if (el.value) { S.settings.morning = el.value; save(); } },
  morningOn: el => { S.settings.morningOn = el.checked; save(); },
  sound: el => { S.settings.sound = el.checked; save(); }
};
document.addEventListener('change', e => {
  const el = e.target.closest('[data-chg]'); if (el && CHG[el.dataset.chg]) CHG[el.dataset.chg](el);
  if (e.target.id === 'imp' && e.target.files[0]) {
    const r = new FileReader();
    r.onload = () => { try { const d = JSON.parse(r.result); if (!d || !d.v || !Array.isArray(d.tasks)) throw 0; if (!confirm('Replace everything on this phone with this backup?')) return; S = { ...defaults(), ...d, settings: { ...defaults().settings, ...d.settings } }; save(); render(); toast('Backup restored'); } catch (x) { toast('That file is not a Lock In backup.'); } };
    r.readAsText(e.target.files[0]); e.target.value = '';
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.dataset && e.target.dataset.enter) { e.preventDefault(); A[e.target.dataset.enter](e.target.dataset, e.target, e); }
});

/* ---------- install prompt + startup ---------- */
let deferred = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; if (ui.view === 'settings') render(); });
addEventListener('appinstalled', () => { deferred = null; toast('Installed. Open Lock In from your home screen.'); });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => { if (S.settings.notify) { registerPeriodic(); scheduleTriggers(); } }).catch(() => { });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist();

render();
mirror();
const qs = new URLSearchParams(location.search);
if (qs.get('add')) taskSheet();
setTimeout(() => { if (qs.get('checkin') && !S.checkins[today()]) openCheckin(today(), false); else tick(); }, 600);
