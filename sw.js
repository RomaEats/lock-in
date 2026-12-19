/* Lock In service worker: offline shell, notification taps, best-effort background check-in reminder */
const V = 'lockin-v1';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// stale-while-revalidate: instant offline load, quietly refresh for next open
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      const net = fetch(req).then(res => {
        if (res && res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(req, cp)); }
        return res;
      }).catch(() => hit || caches.match('index.html'));
      return hit || net;
    })
  );
});

/* ---- tiny IndexedDB key/value so the worker can read the schedule the page mirrors ---- */
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('lockin-sw', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function kvGet(k) {
  const db = await idb();
  return new Promise(res => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); });
}
async function kvPut(k, v) {
  const db = await idb();
  return new Promise(res => { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = () => res(); tx.onerror = () => res(); });
}
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };

async function swTick() {
  const s = await kvGet('sched');
  if (!s || !s.notify) return;
  const now = new Date(), today = ymd(now), nm = now.getHours() * 60 + now.getMinutes();
  const st = (await kvGet('state')) || { last: 0, fired: {} };
  st.fired = st.fired || {};
  // daily check-in, repeating until logged
  if (!s.done.includes(today) && nm >= toMin(s.checkin) && Date.now() - st.last >= s.repeat * 60000 - 30000) {
    st.last = Date.now();
    await self.registration.showNotification('Time to check in', {
      body: 'Log what you did today. It takes one minute.',
      tag: 'checkin', renotify: true, requireInteraction: true,
      vibrate: [300, 120, 300, 120, 500], icon: 'icon-192.png', badge: 'icon-192.png',
      data: { kind: 'checkin' }, actions: [{ action: 'log', title: 'Log now' }]
    });
  }
  // upcoming task blocks
  for (const t of (s.tasks || [])) {
    if (t.date !== today) continue;
    const at = toMin(t.start) - (s.lead || 10);
    const key = t.id + today;
    if (nm >= at && nm < toMin(t.start) + 10 && !st.fired[key]) {
      st.fired[key] = 1;
      await self.registration.showNotification(t.title, {
        body: 'Starts at ' + t.start, tag: 'task-' + t.id, icon: 'icon-192.png', badge: 'icon-192.png', vibrate: [200, 100, 200], data: { kind: 'task' }
      });
    }
  }
  await kvPut('state', st);
}
self.addEventListener('periodicsync', e => { if (e.tag === 'lockin-tick') e.waitUntil(swTick()); });

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const goCheckin = (e.notification.data && e.notification.data.kind === 'checkin') || e.action === 'log';
  const url = goCheckin ? './index.html?checkin=1' : './index.html';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) {
      if ('focus' in c) { if (goCheckin) c.postMessage({ type: 'checkin' }); return c.focus(); }
    }
    return clients.openWindow(url);
  }));
});
