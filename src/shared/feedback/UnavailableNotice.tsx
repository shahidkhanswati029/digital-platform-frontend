"use client";

import { LoadingButton } from "./LoadingButton";

export function UnavailableNotice({
  title = "Server not responding",
  message = "The server is not responding. Please wait a moment and try again.",
  onRetry,
  retrying = false,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retrying?: boolean;
}) {
  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-paper px-6">
      <div className="w-full max-w-lg border border-line bg-mist/40 p-8 text-center">
        <p className="text-[11px] tracking-[0.22em] text-brass">CONNECTION</p>
        <h1 className="mt-3 font-display text-3xl text-ink">{title}</h1>
        <p className="mt-3 text-sm text-muted">{message}</p>
        {onRetry ? (
          <LoadingButton
            type="button"
            className="mt-6"
            loading={retrying}
            loadingLabel="Checking…"
            onClick={onRetry}
          >
            Try again
          </LoadingButton>
        ) : null}
      </div>
    </div>
  );
}
