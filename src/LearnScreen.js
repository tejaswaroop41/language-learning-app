// LearnScreen: if a native (te/kn/ta/ml) voice isn't available, fall back to pronunciation in English.

import React from "react";
import { speak, hasVoiceForLang } from "./speak";
import { inferLangHintFromText } from "./langHint";

export default function LearnScreen({
  lesson = {},
  onStartQuiz = () => {},
  onBack = () => {},
  bookmarks = [],
  addBookmark,
  removeBookmark,
  language
}) {
  const showTranslit = true; // show transliteration

  function playPhrase(p) {
    if (!p) return;
    const hint = inferLangHintFromText(p.lang || "");
    const isNative = ["te", "kn", "ta", "ml"].includes((hint || "").toLowerCase());

    if (p.lang && p.lang.trim() && isNative) {
      // If no native voice on this device, speak pronunciation in English
      const canNative = hasVoiceForLang(hint);
      if (canNative) {
        speak(p.lang, hint || "");
      } else {
        speak(p.pronunciation || p.en || p.lang, "en");
      }
      return;
    }

    // Otherwise English/Latin is fine
    speak(p.en || p.pronunciation || p.lang || "", "en");
  }

  function getLangClass(text) {
    const hint = inferLangHintFromText(text || "");
    if (hint === "ta") return "lang-tamil";
    if (hint === "kn") return "lang-kannada";
    if (hint === "te") return "lang-telugu";
    if (hint === "ml") return "lang-malayalam";
    return "";
  }

  function handleQuizClick() {
    onStartQuiz();
  }

  const isBookmarked = (key) => Array.isArray(bookmarks) && bookmarks.includes(String(key || "").trim());

  function toggleBookmark(key) {
    const k = String(key || "").trim();
    if (!k) return;
    if (isBookmarked(k)) {
      removeBookmark && removeBookmark(k);
    } else {
      addBookmark && addBookmark(k);
    }
  }

  return (
    <div className="learn-screen">
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
        <button onClick={onBack}>Back</button>
      </div>

      <h2>{lesson.title}</h2>
      <p>{lesson.desc}</p>

      <div className="phrases-list">
        {(lesson.phrases || []).map((p, i) => {
          const key = p?.lang || p?.en || `p-${i}`;
          const bookmarked = isBookmarked(key);
          return (
            <div key={i} className="phrase-card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: 8, borderBottom: "1px solid #eee" }}>
              <div style={{ width: "100%" }}>
                <div className={`phrase-text ${getLangClass(p.lang)}`} style={{ fontSize: 20, textAlign: "center" }}>{p.lang}</div>
                {showTranslit && <div className="phrase-pron" style={{ color: "#666", textAlign: "center", marginTop: 6 }}>{p.pronunciation}</div>}
                <div style={{ color: "#888", fontSize: 12, textAlign: "center", marginTop: 6 }}>{p.en}</div>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <button className="audio-btn" onClick={() => playPhrase(p)} title="Play">
                  🔊
                </button>
                <button
                  className="bookmark-btn"
                  onClick={() => toggleBookmark(key)}
                  title={bookmarked ? "Remove bookmark" : "Add bookmark"}
                  style={{ color: bookmarked ? "#ff9800" : "#ffe066" }}
                >
                  {bookmarked ? "★" : "☆"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", justifyContent: "center", marginTop: 18 }}>
        <button className="primary-btn" onClick={handleQuizClick}>Quiz me</button>
      </div>
    </div>
  );
}