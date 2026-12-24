self.addEventListener("push", (event) => {
  event.waitUntil(
    (async () => {
      const msg = event.data?.json();
      if (
        !msg ||
        !/^[a-f0-9-]{36}$/.test(msg.id) ||
        !Number.isInteger(msg.slot) ||
        msg.slot < 0 ||
        msg.slot > 4
      )
        return;
      const key = msg.id + "." + msg.slot;
      const tag = "bonus-" + key;
      const current = await self.registration.getNotifications({ tag });
      if (current.some((n) => n.data?.reminder === msg.reminder)) return;
      await self.registration.showNotification("RIDETHON", {
        body: msg.body,
        tag,
        icon: new URL("icons/ridethon-192.png", self.registration.scope).href,
        data: { key, reminder: msg.reminder },
      });
    })(),
  );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const key = event.notification.data?.key;
  if (!/^[a-f0-9-]{36}\.[0-4]$/.test(key)) return;
  const url = new URL(self.registration.scope);
  url.searchParams.set("bonus", key);
  event.waitUntil(self.clients.openWindow(url.href));
});
