"use client";

import { type ReactNode } from "react";
import { ServerStatus } from "./ServerStatus";
import { ToastProvider } from "./ToastProvider";

/** App-wide feedback shell — toasts, server-down popup, and page-level modals. */
export function FeedbackProvider({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      {children}
      <ServerStatus />
    </ToastProvider>
  );
}
