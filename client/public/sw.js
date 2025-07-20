// Service Worker for Radiant Effects - Offline Functionality
const CACHE_NAME = 'radiant-effects-v1';
const STATIC_CACHE = 'radiant-static-v1';
const DYNAMIC_CACHE = 'radiant-dynamic-v1';

// Resources to cache for offline use
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/src/main.tsx',
  '/src/App.tsx',
  '/src/index.css',
  '/src/components/ThreeDViewer.tsx',
  '/src/components/PropertiesPanel.tsx',
  '/src/components/TutorialModal.tsx',
  '/src/components/SupportModal.tsx',
  '/src/pages/home.tsx',
  '/src/lib/effects.ts',
  '/src/lib/canvas-utils.ts',
  '/api/effect-templates',
  '/api/sample-photos'
];

// Install event - cache static assets
self.addEventListener('install', event => {
  console.log('[SW] Installing Service Worker...');
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => {
        console.log('[SW] Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .catch(err => {
        console.log('[SW] Failed to cache assets:', err);
      })
  );
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  console.log('[SW] Activating Service Worker...');
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(cacheName => cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE)
          .map(cacheName => caches.delete(cacheName))
      );
    })
  );
  self.clients.claim();
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // Handle API requests
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      caches.match(request)
        .then(response => {
          if (response) {
            return response;
          }
          
          return fetch(request)
            .then(fetchResponse => {
              // Only cache successful GET requests
              if (request.method === 'GET' && fetchResponse.status === 200) {
                const responseToCache = fetchResponse.clone();
                caches.open(DYNAMIC_CACHE)
                  .then(cache => cache.put(request, responseToCache));
              }
              return fetchResponse;
            })
            .catch(() => {
              // Return offline fallback for effect templates
              if (url.pathname === '/api/effect-templates') {
                return new Response(JSON.stringify([
                  {
                    id: 1,
                    type: 'snowfall',
                    name: 'Snowfall',
                    properties: { intensity: 0.5, opacity: 0.8 },
                    category: 'winter',
                    thumbnailUrl: null
                  },
                  {
                    id: 2,
                    type: 'sparkle',
                    name: 'Sparkle',
                    properties: { intensity: 0.7, color: '#FFD700' },
                    category: 'glitter',
                    thumbnailUrl: null
                  },
                  {
                    id: 3,
                    type: 'glow',
                    name: 'Warm Glow',
                    properties: { intensity: 0.6, warmth: 0.8 },
                    category: 'lighting',
                    thumbnailUrl: null
                  }
                ]), {
                  headers: { 'Content-Type': 'application/json' }
                });
              }
              
              // Return offline fallback for sample photos
              if (url.pathname === '/api/sample-photos') {
                return new Response(JSON.stringify([
                  {
                    id: 'offline1',
                    name: 'Offline Sample',
                    url: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iIzMzMzMzMyIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk9mZmxpbmUgU2FtcGxlPC90ZXh0Pjwvc3ZnPg==',
                    category: 'sample'
                  }
                ]), {
                  headers: { 'Content-Type': 'application/json' }
                });
              }
              
              throw new Error('Offline');
            });
        })
    );
    return;
  }

  // Handle static assets
  event.respondWith(
    caches.match(request)
      .then(response => {
        if (response) {
          return response;
        }
        
        return fetch(request)
          .then(fetchResponse => {
            // Cache the response if it's a static asset
            if (request.destination === 'script' || 
                request.destination === 'style' || 
                request.destination === 'image' ||
                request.url.includes('.tsx') ||
                request.url.includes('.ts') ||
                request.url.includes('.css')) {
              const responseToCache = fetchResponse.clone();
              caches.open(STATIC_CACHE)
                .then(cache => cache.put(request, responseToCache));
            }
            return fetchResponse;
          })
          .catch(() => {
            // Return offline page for navigation requests
            if (request.mode === 'navigate') {
              return caches.match('/index.html');
            }
            throw new Error('Offline');
          });
      })
  );
});

// Handle background sync for offline uploads
self.addEventListener('sync', event => {
  if (event.tag === 'background-sync') {
    console.log('[SW] Background sync triggered');
    event.waitUntil(
      // Process any queued uploads or data when back online
      self.registration.showNotification('Radiant Effects', {
        body: 'App is back online! Processing queued actions.',
        icon: '/icon-192x192.png',
        badge: '/icon-96x96.png'
      })
    );
  }
});

// Handle push notifications
self.addEventListener('push', event => {
  const options = {
    body: event.data ? event.data.text() : 'New update available!',
    icon: '/icon-192x192.png',
    badge: '/icon-96x96.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'Open App',
        icon: '/icon-192x192.png'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/icon-192x192.png'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('Radiant Effects', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', event => {
  event.notification.close();
  
  if (event.action === 'explore') {
    event.waitUntil(
      self.clients.openWindow('/')
    );
  }
});