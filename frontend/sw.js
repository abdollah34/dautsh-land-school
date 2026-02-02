const CACHE_NAME = 'dautsh-land-school-v1.0.0';
const urlsToCache = [
  '/',
  '/frontend/dashboard/index.html',
  '/frontend/courses/my-courses.html',
  '/frontend/courses/browse.html',
  '/frontend/progress.html',
  '/frontend/settings.html',
  '/frontend/schedule/index.html',
  '/frontend/assets/css/style.css',
  '/frontend/assets/css/dashboard.css',
  '/frontend/assets/css/courses.css',
  '/frontend/assets/css/progress.css',
  '/frontend/assets/css/settings.css',
  '/frontend/assets/css/schedule.css',
  '/frontend/assets/css/course-search.css',
  '/frontend/assets/js/auth.js',
  '/frontend/assets/js/dashboard.js',
  '/frontend/assets/js/courses.js',
  '/frontend/assets/js/progress.js',
  '/frontend/assets/js/settings.js',
  '/frontend/assets/js/schedule.js',
  '/frontend/assets/js/notifications.js',
  '/frontend/assets/icons/icon-192x192.png',
  '/frontend/assets/icons/icon-512x512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'
];

// Install service worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch event
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});

// Activate service worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Background sync for offline functionality
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync') {
    event.waitUntil(doBackgroundSync());
  }
});

async function doBackgroundSync() {
  // Handle offline form submissions
  const offlineData = await getOfflineData();
  if (offlineData.length > 0) {
    for (const data of offlineData) {
      try {
        await fetch(data.url, {
          method: data.method,
          headers: data.headers,
          body: data.body
        });
        // Remove from offline storage on success
        await removeOfflineData(data.id);
      } catch (error) {
        console.log('Background sync failed:', error);
      }
    }
  }
}

// Push notifications
self.addEventListener('push', (event) => {
  const options = {
    body: event.data ? event.data.text() : 'New notification from Dautsh Land School',
    icon: '/frontend/assets/icons/icon-192x192.png',
    badge: '/frontend/assets/icons/icon-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'View',
        icon: '/frontend/assets/icons/icon-192x192.png'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/frontend/assets/icons/icon-192x192.png'
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification('Dautsh Land School', options)
  );
});

// Notification click
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/frontend/dashboard/index.html')
    );
  }
});

// Helper functions for offline storage
async function getOfflineData() {
  // Implementation would depend on IndexedDB usage
  return [];
}

async function removeOfflineData(id) {
  // Implementation would depend on IndexedDB usage
}