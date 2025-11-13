// src/ResultScreen.js
// Show results and automatically redirect to the course (map) after a short delay.
// - Shows a countdown ("Redirecting in Xs...") so the user sees their score before redirect.
// - Clicking "Continue" redirects immediately and cancels the auto-redirect timer.

import React, { useEffect, useRef, useState } from "react";

export default function ResultScreen({
  lesson = {},
  score = 0,
  total = 0,
  onNext = () => {},
  onRetry = () => {},
  autoRedirectDelay = 3000 // milliseconds
}) {
  const [count, setCount] = useState(Math.max(0, Math.ceil(autoRedirectDelay / 1000)));
  const timeoutRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    // Start auto-redirect timeout
    timeoutRef.current = setTimeout(() => {
      // call onNext to continue (App will navigate to map/course)
      onNext();
    }, autoRedirectDelay);

    // Countdown interval for UI
    let remaining = Math.ceil(autoRedirectDelay / 1000);
    setCount(remaining);
    intervalRef.current = setInterval(() => {
      remaining -= 1;
      setCount(Math.max(0, remaining));
      if (remaining <= 0) {
        clearInterval(intervalRef.current);
      }
    }, 1000);

    return () => {
      // cleanup on unmount
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleContinue() {
    // clear timers and navigate immediately
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    onNext();
  }

  return (
    <div className="result-screen" style={{ padding: 24 }}>
      <div style={{ maxWidth: 640, margin: "0 auto", textAlign: "center", padding: 28, borderRadius: 12, background: "linear-gradient(180deg, #f0fbff, #eaf7fe)" }}>
        <h2 style={{ marginTop: 0 }}>Results</h2>
        <p style={{ fontSize: 18 }}>
          You scored <strong>{score}</strong> out of <strong>{total}</strong>
        </p>

        <div style={{ marginTop: 18, display: "flex", justifyContent: "center", gap: 12 }}>
          <button onClick={handleContinue} className="primary-btn" style={{ padding: "10px 28px" }}>
            Continue
          </button>

          <button onClick={() => { if (timeoutRef.current) clearTimeout(timeoutRef.current); if (intervalRef.current) clearInterval(intervalRef.current); onRetry && onRetry(); }} className="secondary-btn" style={{ padding: "10px 18px" }}>
            Retry
          </button>
        </div>

        <div style={{ marginTop: 12, color: "#666" }}>
          {count > 0 ? (
            <small>Redirecting to the course in {count} second{count !== 1 ? "s" : ""}...</small>
          ) : (
            <small>Redirecting to the course...</small>
          )}
        </div>
      </div>
    </div>
  );
}