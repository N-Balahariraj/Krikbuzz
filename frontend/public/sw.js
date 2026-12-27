self.addEventListener('push', (event) => {
  event.waitUntil(self.registration.showNotification('Krikbuzz Live', { body: event.data.text() }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow('/'));
});