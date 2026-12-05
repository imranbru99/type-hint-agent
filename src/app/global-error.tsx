"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#f3ecdf", color: "#15233b", margin: 0 }}>
        <main id="main" style={{ maxWidth: 640, margin: "4rem auto", padding: "0 1.2rem" }}>
          <div style={{ width: 120, height: 2, background: "#15233b" }} />
          <h1>Type Hint needs another try</h1>
          <div style={{ width: 120, height: 2, background: "#15233b", marginBottom: 16 }} />
          <p>The whole page failed to render. Your words and attempts are still stored. Try again when the desk responds.</p>
          <button type="button" onClick={() => reset()} style={{ padding: "0.55rem 0.9rem", background: "#15233b", color: "#f7f1e4", border: 0 }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
