"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#faf9f7",
          color: "#0c0b0a",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ maxWidth: 480, padding: 32, textAlign: "center" }}>
          <p style={{ letterSpacing: "0.18em", fontSize: 12, color: "#b8956c" }}>LGA DIGITAL</p>
          <h1 style={{ fontSize: 32, margin: "12px 0" }}>The site could not be loaded</h1>
          <p style={{ fontFamily: "system-ui, sans-serif", color: "#6b6560" }}>
            The server is not responding, or the page failed to start. Please try again.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 24,
              border: 0,
              padding: "12px 24px",
              background: "#b8956c",
              color: "#0c0b0a",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
