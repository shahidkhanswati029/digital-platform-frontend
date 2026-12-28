/* eslint-disable no-undef */
importScripts("https://www.gstatic.com/firebasejs/11.0.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/11.0.2/firebase-messaging-compat.js");

function readConfig() {
  try {
    const params = new URL(self.location.href).searchParams;
    return {
      apiKey: params.get("apiKey") || "",
      authDomain: params.get("authDomain") || "",
      projectId: params.get("projectId") || "",
      storageBucket: params.get("storageBucket") || "",
      messagingSenderId: params.get("messagingSenderId") || "",
      appId: params.get("appId") || "",
    };
  } catch {
    return {};
  }
}

const firebaseConfig = readConfig();

try {
  if (firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId) {
    firebase.initializeApp(firebaseConfig);
    const messaging = firebase.messaging();
    messaging.onBackgroundMessage((payload) => {
      const title = (payload.notification && payload.notification.title) || "LGA update";
      const body = (payload.notification && payload.notification.body) || "";
      const data = payload.data || {};
      self.registration.showNotification(title, { body, data });
    });
  }
} catch (err) {
  console.warn("[fcm-sw] init skipped", err);
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const link =
    (event.notification.data && event.notification.data.link) || "/member/notifications";
  event.waitUntil(clients.openWindow(link));
});
