// 앱 설치용 서비스 워커: 열 때마다 서버에 새 버전이 있는지 확인해요 (예전 화면이 남지 않게)
const VERSION = '2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // 휴대폰에 저장된 사본을 그냥 쓰지 않고, 항상 서버에 바뀐 게 있는지 물어봐요
  e.respondWith(fetch(req, { cache: 'no-cache' }).catch(() => fetch(req)));
});
