// src/logging.js
// Simple console-first logging helper. Swap implementation with analytics or Firestore logging later.
export function logEvent(name, payload = {}) {
  try {
    console.log("event:", name, { ...payload, ts: new Date().toISOString() });
  } catch (e) {
    // ignore logging errors
  }
}