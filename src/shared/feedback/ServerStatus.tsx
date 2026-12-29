"use client";

import { useCallback, useEffect, useState } from "react";
import { getApiBase } from "@/shared/api/base";
import { SERVER_UNAVAILABLE_MESSAGE, userFacingError } from "@/shared/api/request";
import { LoadingButton } from "./LoadingButton";
import { Modal } from "./Modal";
import { useToast } from "./ToastProvider";

async function serverIsReachable() {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${getApiBase()}/health`, {
      cache: "no-store",
      signal: controller.signal,
    });
    const text = await res.text();
    if (!res.ok) return false;
    try {
      const json = JSON.parse(text) as { success?: boolean };
      return json.success !== false;
    } catch {
      return false;
    }
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

/** Watches backend availability and tells the user when the server is not responding. */
export function ServerStatus() {
  const toast = useToast();
  const [down, setDown] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const [checking, setChecking] = useState(false);

  const check = useCallback(
    async (announce: boolean) => {
      setChecking(true);
      const online = typeof navigator === "undefined" ? true : navigator.onLine;
      const reachable = online ? await serverIsReachable() : false;
      setChecking(false);

      if (reachable) {
        setDown((wasDown) => {
          if (wasDown && announce) {
            toast.success("The server is responding again.", "Back online");
          }
          return false;
        });
        setPopupOpen(false);
        return true;
      }

      setDown(true);
      if (announce) {
        const message = online
          ? SERVER_UNAVAILABLE_MESSAGE
          : "You appear to be offline. Check your connection and try again.";
        toast.error(message, "Server unavailable");
        setPopupOpen(true);
      }
      return false;
    },
    [toast]
  );

  useEffect(() => {
    void check(true);

    const onOffline = () => {
      void check(true);
    };
    const onOnline = () => {
      void check(true);
    };

    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    const interval = window.setInterval(() => {
      void check(false);
    }, 45000);

    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
      window.clearInterval(interval);
    };
  }, [check]);

  return (
    <>
      {down ? (
        <div className="fixed inset-x-0 top-[72px] z-[85] border-b border-red-700/30 bg-paper px-4 py-3 text-sm text-ink shadow-sm">
          <div className="container-page flex flex-wrap items-center justify-between gap-3">
            <p>The server is not responding. Some information may be missing until it is back.</p>
            <LoadingButton
              type="button"
              variant="ghost"
              loading={checking}
              loadingLabel="Checking…"
              className="px-4 py-2"
              onClick={() => {
                void check(true).catch((err) => {
                  toast.error(userFacingError(err), "Server unavailable");
                });
              }}
            >
              Try again
            </LoadingButton>
          </div>
        </div>
      ) : null}

      <Modal
        open={popupOpen}
        title="Server not responding"
        description={SERVER_UNAVAILABLE_MESSAGE}
        confirmLabel="Try again"
        cancelLabel="Close"
        loading={checking}
        onConfirm={() => {
          void check(true);
        }}
        onClose={() => setPopupOpen(false)}
      />
    </>
  );
}
