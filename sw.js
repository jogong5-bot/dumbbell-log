/* 덤벨 기록 — 인터넷 없이도 열리게. 같은 주소의 파일만 다루고 밖으로는 요청하지 않음.
   화면(index.html)은 인터넷 되면 새 것, 안 되면 저장해 둔 것. 나머지(아이콘 등)는 저장해 둔 것 먼저.
   파일을 바꿔 올릴 때는 VER 숫자를 올리면 옛 저장본이 지워짐. */
const VER = 'dbp-shell-1';
const SHELL = ['./', 'index.html', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VER).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('dbp-shell-') && k !== VER).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  const isPage = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  if (isPage) {
    e.respondWith(fetch(req, { cache: 'no-store' }).then((res) => {
      if (res.ok && req.mode === 'navigate') { const cp = res.clone(); caches.open(VER).then((c) => c.put('index.html', cp)); }
      return res;
    }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
