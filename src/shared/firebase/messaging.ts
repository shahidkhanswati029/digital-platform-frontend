"use client";

import { getMessaging, getToken, isSupported } from "firebase/messaging";
import { getFirebaseApp, getFirebaseWebConfig } from "./app";
import { userFacingError } from "@/shared/api/request";

export type PushEnableResult = {
  status: "ok" | "unsupported" | "unconfigured" | "denied" | "error";
  token?: string;
  message?: string;
};

/**
 * Request browser notification permission and return an FCM registration token.
 */
export async function enableWebPush(): Promise<PushEnableResult> {
  if (typeof window === "undefined") {
    return { status: "unsupported", message: "Window unavailable" };
  }

  const cfg = getFirebaseWebConfig();
  if (!cfg) {
    return { status: "unconfigured" };
  }

  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY || "";
  if (!vapidKey) {
    return {
      status: "unconfigured",
      message: "Missing NEXT_PUBLIC_FIREBASE_VAPID_KEY",
    };
  }

  const supported = await isSupported().catch(() => false);
  if (!supported || !("Notification" in window) || !("serviceWorker" in navigator)) {
    return { status: "unsupported", message: "This browser does not support web push" };
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    return { status: "denied" };
  }

  try {
    const app = getFirebaseApp();
    if (!app) return { status: "unconfigured" };

    const swParams = new URLSearchParams({
      apiKey: cfg.apiKey,
      authDomain: cfg.authDomain,
      projectId: cfg.projectId,
      storageBucket: cfg.storageBucket,
      messagingSenderId: cfg.messagingSenderId,
      appId: cfg.appId,
    });

    const registration = await navigator.serviceWorker.register(
      `/firebase-messaging-sw.js?${swParams.toString()}`
    );
    const messaging = getMessaging(app);
    const token = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: registration,
    });

    if (!token) {
      return { status: "error", message: "Firebase did not return a device token" };
    }

    return { status: "ok", token };
  } catch (err) {
    return {
      status: "error",
      message: userFacingError(err, "Push registration failed"),
    };
  }
}
