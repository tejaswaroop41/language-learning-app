// Robust TTS wrapper with diagnostics and helpers.
// - Exports speak(text, hint)
// - Exports hasVoiceForLang(hint) to let callers decide a fallback to pronunciation when needed.

import { mapHintToBCP47 } from "./langHint";

let cachedVoices = [];
let voicesReady = false;
let waitingPromise = null;

function getVoicesSafe() {
  try {
    const v = window.speechSynthesis.getVoices() || [];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function onVoicesChangedOnce(resolve) {
  const handler = () => {
    try { window.speechSynthesis.removeEventListener("voiceschanged", handler); } catch {}
    const v = getVoicesSafe();
    cachedVoices = v;
    voicesReady = v.length > 0;
    resolve(v);
  };
  try {
    window.speechSynthesis.addEventListener("voiceschanged", handler);
  } catch {
    // ignore
  }
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function waitForVoices({ timeoutMs = 5000, intervalMs = 120 } = {}) {
  if (voicesReady && cachedVoices.length > 0) return cachedVoices;

  if (waitingPromise) return waitingPromise;

  waitingPromise = new Promise(async (resolve) => {
    let v = getVoicesSafe();
    if (v.length > 0) {
      cachedVoices = v;
      voicesReady = true;
      resolve(v);
      waitingPromise = null;
      return;
    }

    onVoicesChangedOnce((voices) => {
      cachedVoices = voices;
      voicesReady = voices.length > 0;
      resolve(voices);
      waitingPromise = null;
    });

    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      v = getVoicesSafe();
      if (v.length > 0) {
        cachedVoices = v;
        voicesReady = true;
        resolve(v);
        waitingPromise = null;
        return;
      }
      await sleep(intervalMs);
    }

    resolve(getVoicesSafe());
    waitingPromise = null;
  });

  return waitingPromise;
}

// Strict finder: only returns a voice that actually matches the target language,
// never falls back to English. Used to decide if native TTS is available.
function findLanguageVoice(voices, hint) {
  if (!Array.isArray(voices) || voices.length === 0) return null;
  const short = (hint || "").toLowerCase();
  if (!short) return null;

  const by = (pred) => voices.find(v => {
    try { return pred(v) === true; } catch { return false; }
  }) || null;

  // Match exact family or explicit name mention
  const pref = by(v => String(v.lang || "").toLowerCase().startsWith(short));
  if (pref) return pref;

  if (short === "te") {
    const nameMatch = by(v => String(v.name || "").toLowerCase().includes("telugu"));
    if (nameMatch) return nameMatch;
  }
  if (short === "kn") {
    const nameMatch = by(v => String(v.name || "").toLowerCase().includes("kannada"));
    if (nameMatch) return nameMatch;
  }
  if (short === "ta") {
    const nameMatch = by(v => String(v.name || "").toLowerCase().includes("tamil"));
    if (nameMatch) return nameMatch;
  }
  if (short === "ml") {
    const nameMatch = by(v => String(v.name || "").toLowerCase().includes("malayalam"));
    if (nameMatch) return nameMatch;
  }
  return null;
}

// More permissive chooser when actually speaking:
// if target is en, pick the best English; if not en, prefer a language match;
// avoid forcing an English voice onto a non-English utterance (can be silent on some engines).
function chooseVoiceForSpeak(voices, desiredTag, hint) {
  if (!Array.isArray(voices) || voices.length === 0) return null;

  const tag = (desiredTag || "").toLowerCase();
  const short = (hint || "").toLowerCase();

  const by = (pred) => voices.find(v => {
    try { return pred(v) === true; } catch { return false; }
  }) || null;

  if (short && short !== "en") {
    // Native language requested
    const native = findLanguageVoice(voices, short);
    if (native) return native;

    // As a last resort for native, allow regional IN voice (some engines handle mixed text better)
    const inFallback = by(v => String(v.lang || "").toLowerCase().endsWith("-in"));
    if (inFallback) return inFallback;

    // Return null to let engine pick default for that lang (we set utter.lang below).
    return null;
  }

  // English or unknown: pick English
  const exactTag = tag ? by(v => String(v.lang || "").toLowerCase() === tag) : null;
  if (exactTag) return exactTag;

  const en = by(v => String(v.lang || "").toLowerCase().startsWith("en"));
  if (en) return en;

  return voices[0] || null;
}

// Exported: quick check used by UI to decide fallback to pronunciation
export function hasVoiceForLang(hint = "") {
  try {
    const short = (hint || "").toLowerCase();
    if (!short || short === "en") return true; // English is almost always available
    const v = getVoicesSafe();
    return !!findLanguageVoice(v, short);
  } catch {
    return false;
  }
}

function exposeDiagnostics() {
  if (typeof window === "undefined") return;
  if (window.ttsVoices) return;
  window.ttsVoices = () => {
    const v = getVoicesSafe()
      .map(v => `${v.name} [${v.lang}]`)
      .sort((a, b) => a.localeCompare(b));
    // eslint-disable-next-line no-console
    console.log("Available voices:", v);
    return v;
  };
}

export async function speak(text, langHint = "") {
  if (!text || typeof text !== "string" || text.trim() === "") return;
  if (typeof window === "undefined" || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;

  exposeDiagnostics();

  try {
    try { window.speechSynthesis.cancel(); } catch {}

    const voices = await waitForVoices({ timeoutMs: 6000, intervalMs: 120 });
    const desiredTag = mapHintToBCP47(langHint) || "";
    const chosen = chooseVoiceForSpeak(voices, desiredTag, langHint);

    const utter = new window.SpeechSynthesisUtterance(text);

    if (desiredTag) {
      try { utter.lang = desiredTag; } catch {}
    } else if (chosen && chosen.lang) {
      try { utter.lang = chosen.lang; } catch {}
    }

    // Only set voice if we actually picked one; otherwise let the engine choose based on lang.
    if (chosen) {
      try { utter.voice = chosen; } catch {}
    }

    try {
      utter.rate = 0.95;
      utter.pitch = 1.0;
      utter.volume = 1.0;
    } catch {}

    // Minimal log to help field debugging
    try {
      // eslint-disable-next-line no-console
      console.log("TTS:", {
        text: text.slice(0, 80),
        hint: langHint,
        desiredTag,
        chosen: chosen ? `${chosen.name} [${chosen.lang}]` : "engine-default",
        voices: (voices || []).length
      });
    } catch {}

    window.speechSynthesis.speak(utter);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn("speak() failed:", err);
  }
}

export default speak;