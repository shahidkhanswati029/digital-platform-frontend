"use client";

import { type ReactNode } from "react";
import { ToastProvider } from "./ToastProvider";

/** App-wide feedback shell — toasts (modals are mounted per-page as needed). */
export function FeedbackProvider({ children }: { children: ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}
