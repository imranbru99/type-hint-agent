"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Error</p>
      <h1>This page hit a snag</h1>
      <p>The desk could not finish loading this view. You can try again, or read what a server error means.</p>
      <div className="actions">
        <button className="btn" type="button" onClick={() => reset()}>
          Try again
        </button>
        <a className="btn btn-quiet" href="/server-error">
          About server errors
        </a>
      </div>
    </main>
  );
}
