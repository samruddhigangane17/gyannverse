const CACHE_VERSION = 'v1';
const SHELL_CACHE = `yukti-shell-${CACHE_VERSION}`;
const STATIC_CACHE = `yukti-static-${CACHE_VERSION}`;
const RUNTIME_CACHE = `yukti-runtime-${CACHE_VERSION}`;
const RSC_CACHE = `yukti-rsc-${CACHE_VERSION}`;
const MEDIA_CACHE = `yukti-media-${CACHE_VERSION}`;

const VALID_CACHES = new Set([
  SHELL_CACHE,
  STATIC_CACHE,
  RUNTIME_CACHE,
  RSC_CACHE,
  MEDIA_CACHE,
]);

const CORE_ROUTES = [
  '/',
  '/offline',
  '/world',
  '/story',
  '/shanti',
  '/dashboard',
  '/assessment',
  '/emotion-ocean',
  '/science',
  '/codex',
  '/profile',
  '/tour',
  '/focus-guide',
  '/check-in',
  '/island/prithvi',
  '/island/jal',
  '/island/agni',
  '/island/vayu',
  '/island/akash',
  '/play/memory-garden',
  '/play/emotion-match',
  '/play/logic-forge',
  '/play/focus-finder',
  '/play/cosmic-shapes',
];

const EXTRA_ROUTES = [
  '/island/prithvi/vrindavan-echoes',
  '/island/prithvi/kurukshetra-path',
  '/island/jal/monsoon-ferryman',
  '/island/jal/yamuna-ripples',
  '/island/jal/krishnas-reframe',
  '/island/agni/decision-lab',
  '/island/agni/rule-switch',
  '/island/agni/chariots-dilemma',
  '/island/agni/archers-choice',
  '/island/vayu/chariots-reins',
  '/island/vayu/flutes-stillness',
  '/island/akash/creative-thinking-studio',
  '/island/akash/mental-rehearsal',
  '/island/akash/sudarshana-mandala',
  '/island/akash/cosmic-zoom-out',
];

const CORE_MEDIA = [
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
  '/images/yukti-logo.webp',
  '/images/yukti-emblem.webp',
  '/images/dashboard-backdrop.webp',
  '/images/islands/world-backdrop.webp',
  '/images/islands/kalpavriksha.webp',
  '/images/islands/prithvi.webp',
  '/images/islands/jal.webp',
  '/images/islands/agni.webp',
  '/images/islands/vayu.webp',
  '/images/islands/akash.webp',
  '/images/shanti/lotus-center.webp',
  '/images/shanti/shanti-backdrop.webp',
  '/images/shanti/shanti-krishna-backdrop.webp',
  '/audio/shell-ripple.mp3',
  '/audio/memory-garden.mp3',
];

const FULL_AUDIO_MEDIA = [
  '/audio/celestial-choir-harp.mp3',
  '/audio/deep-space-pad.mp3',
  '/audio/forest-birdsong.mp3',
  '/audio/guided-meditation-full.mp3',
  '/audio/guided-meditation-short.mp3',
];

async function safeCacheAddAll(cache, urls, onProgress) {
  let done = 0;
  const total = urls.length;
  for (const url of urls) {
    try {
      const existing = await cache.match(url);
      if (!existing) {
        const res = await fetch(url, { cache: 'reload' });
        if (res && res.ok) {
          await cache.put(url, res);
        }
      }
    } catch {
      // Resiliently skip transient fetch errors so other assets still cache
    }
    done += 1;
    if (onProgress) onProgress(done, total);
  }
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    (async () => {
      const shellCache = await caches.open(SHELL_CACHE);
      await safeCacheAddAll(shellCache, CORE_ROUTES);
      const mediaCache = await caches.open(MEDIA_CACHE);
      await safeCacheAddAll(mediaCache, CORE_MEDIA);
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith('yukti-') && !VALID_CACHES.has(key))
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

async function broadcastToClients(message) {
  const allClients = await self.clients.matchAll({ includeUncontrolled: true });
  for (const client of allClients) {
    client.postMessage(message);
  }
}

self.addEventListener('message', (event) => {
  if (!event.data || typeof event.data !== 'object') return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (event.data.type === 'CACHE_FULL_OFFLINE_PACK') {
    event.waitUntil(
      (async () => {
        const shellCache = await caches.open(SHELL_CACHE);
        const mediaCache = await caches.open(MEDIA_CACHE);
        const targets = [
          ...CORE_ROUTES.map((u) => ({ cache: shellCache, url: u })),
          ...EXTRA_ROUTES.map((u) => ({ cache: shellCache, url: u })),
          ...CORE_MEDIA.map((u) => ({ cache: mediaCache, url: u })),
          ...FULL_AUDIO_MEDIA.map((u) => ({ cache: mediaCache, url: u })),
        ];
        let done = 0;
        const total = targets.length;
        for (const entry of targets) {
          try {
            const hit = await entry.cache.match(entry.url);
            if (!hit) {
              const res = await fetch(entry.url);
              if (res && res.ok) {
                await entry.cache.put(entry.url, res);
              }
            }
          } catch {
            // Continue caching remaining items cleanly
          }
          done += 1;
          await broadcastToClients({
            type: 'OFFLINE_PACK_PROGRESS',
            done,
            total,
            ready: done >= total,
          });
        }
      })()
    );
  }
});

async function createRangeResponse(request, fullResponse) {
  const rangeHeader = request.headers.get('range');
  if (!rangeHeader) return fullResponse;

  const buffer = await fullResponse.arrayBuffer();
  const totalBytes = buffer.byteLength;
  const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
  if (!match) return fullResponse;

  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), totalBytes - 1) : totalBytes - 1;
  if (start >= totalBytes || start > end) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${totalBytes}` },
    });
  }

  const sliced = buffer.slice(start, end + 1);
  const headers = new Headers(fullResponse.headers);
  headers.set('Content-Range', `bytes ${start}-${end}/${totalBytes}`);
  headers.set('Content-Length', String(sliced.byteLength));
  return new Response(sliced, {
    status: 206,
    statusText: 'Partial Content',
    headers,
  });
}

async function fetchWithTimeout(request, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function handleNavigation(request, url) {
  const runtime = await caches.open(RUNTIME_CACHE);
  const shell = await caches.open(SHELL_CACHE);
  try {
    const netRes = await fetchWithTimeout(request, 3000);
    if (netRes && netRes.ok) {
      runtime.put(url.pathname, netRes.clone()).catch(() => {});
      return netRes;
    }
  } catch {
    // Offline or network timeout -> fall through to cache
  }

  const cached =
    (await runtime.match(url.pathname)) ||
    (await shell.match(url.pathname)) ||
    (await shell.match('/offline')) ||
    (await shell.match('/'));

  return (
    cached ||
    new Response('YUKTI is offline. Reconnect briefly to load this screen.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  );
}

async function handleRsc(request, url) {
  const rscCache = await caches.open(RSC_CACHE);
  try {
    const netRes = await fetchWithTimeout(request, 3000);
    const contentType = netRes?.headers.get('content-type') || '';
    if (netRes && netRes.ok && contentType.includes('text/x-component')) {
      rscCache.put(url.pathname, netRes.clone()).catch(() => {});
      return netRes;
    }
    return netRes;
  } catch {
    const cached = await rscCache.match(url.pathname);
    if (cached) return cached;
    throw new Error('Offline RSC cache miss');
  }
}

async function handleStatic(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) {
    if (request.headers.has('range')) {
      return createRangeResponse(request, cached.clone());
    }
    return cached;
  }

  const netRes = await fetch(request);
  if (netRes && netRes.ok && netRes.status === 200) {
    cache.put(request, netRes.clone()).catch(() => {});
  }
  return netRes;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/sw.js' || url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request, url));
    return;
  }

  const isRsc =
    request.headers.get('rsc') === '1' || url.searchParams.has('_rsc');
  if (isRsc) {
    event.respondWith(handleRsc(request, url));
    return;
  }

  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(handleStatic(request, STATIC_CACHE));
    return;
  }

  if (
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/audio/') ||
    url.pathname.startsWith('/_next/image') ||
    url.pathname === '/icon-192.png' ||
    url.pathname === '/icon-512.png' ||
    url.pathname === '/apple-touch-icon.png' ||
    url.pathname === '/manifest.webmanifest'
  ) {
    event.respondWith(handleStatic(request, MEDIA_CACHE));
    return;
  }

  // Network-first fallback to runtime cache for any other same-origin GET
  event.respondWith(
    (async () => {
      const runtime = await caches.open(RUNTIME_CACHE);
      try {
        const netRes = await fetch(request);
        if (netRes && netRes.ok && netRes.status === 200) {
          runtime.put(request, netRes.clone()).catch(() => {});
        }
        return netRes;
      } catch {
        const cached = await runtime.match(request);
        if (cached) return cached;
        throw new Error('Offline asset miss');
      }
    })()
  );
});
