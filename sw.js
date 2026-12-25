// 야금야금 스튜디오 — 서비스워커 (앱 셸 네트워크 우선 캐시)
// 가벼운 앱 셸(HTML·JS·매니페스트·아이콘)만 캐시한다.
// MP3/PDF(대용량)와 songs.js 는 절대 캐시하지 않고 네트워크로 바로 보낸다.
const CACHE_PREFIX = "yageum-shell-";
const CACHE_NAME = CACHE_PREFIX + "v14";

// 서비스워커 위치(= 사이트 스코프 루트, https://yageumstudio.com/) 기준 상대 경로
const SHELL_FILES = [
  "./",
  "index.html",
  "config.js",
  "shop.js",
  "score.js",
  "score25.js",
  "bravura.js",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png",
  "assets/art/hero-gayageum.webp",
  "assets/art/hero-gayageum.png",
  "assets/art/hanji-bg-texture.jpg",
  "assets/art/studio-emblem.webp",
  "assets/art/studio-emblem.png"
];

function scopeUrl(path) {
  return new URL(path, self.registration.scope).href;
}

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.all(SHELL_FILES.map(file =>
        fetch(new Request(scopeUrl(file), { cache: "reload" })).then(res => {
          if (res && res.ok) return cache.put(scopeUrl(file), res);
        }).catch(() => {})
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const scope = new URL(self.registration.scope);
  if (url.pathname.indexOf(scope.pathname) !== 0) return;

  // 페이지 이동(내비게이션): 네트워크 우선, 실패 시 캐시된 index.html
  if (req.mode === "navigate") {
    event.respondWith(networkFirst(req, scopeUrl("index.html")));
    return;
  }

  // 앱 셸 파일만 네트워크 우선 캐시. 그 밖의 요청(songs.js, PDF, MP3, 이미지 등)은
  // 서비스워커가 가로채지 않고 브라우저 기본 네트워크 처리에 맡긴다.
  const shellUrls = SHELL_FILES.map(scopeUrl);
  if (shellUrls.indexOf(url.origin + url.pathname) >= 0) {
    event.respondWith(networkFirst(req, null));
  }
});

async function networkFirst(request, fallbackUrl) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const res = await fetch(request);
    // 성공한 응답은 캐시에 갱신 (리다이렉트 응답은 캐시 금지)
    if (res && res.ok && !res.redirected) {
      cache.put(request, res.clone()).catch(() => {});
    }
    return res;
  } catch (err) {
    const key = new URL(request.url);
    key.search = "";
    const cached = await cache.match(key.href)
      || (fallbackUrl ? await cache.match(fallbackUrl) : null)
      || await cache.match(scopeUrl("./"));
    if (cached) return cached;
    return new Response("오프라인 상태입니다. 연결 후 다시 시도해 주세요.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" }
    });
  }
}
