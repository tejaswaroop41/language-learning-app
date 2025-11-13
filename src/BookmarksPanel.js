// Simple panel to view and manage bookmarks for the current language.
// Shows native script, transliteration and English, with play and remove.
// Esc closes the panel.

import React, { useEffect } from "react";
import { speak } from "./speak";
import { inferLangHintFromText } from "./langHint";

function flattenPhrases(lessons = []) {
  const out = [];
  (lessons || []).forEach((lesson, li) => {
    (lesson?.phrases || []).forEach((p, pi) => {
      out.push({
        key: p?.lang || p?.en || `L${li}-P${pi}`,
        ...p,
        lessonTitle: lesson?.title || `Lesson ${li + 1}`,
      });
    });
  });
  return out;
}

export default function BookmarksPanel({
  open = false,
  onClose = () => {},
  bookmarks = [],
  lessons = [],
  removeBookmark = () => {},
}) {
  const items = React.useMemo(() => {
    const all = flattenPhrases(lessons);
    const byKey = new Map(all.map(p => [String(p.key).trim(), p]));
    return (bookmarks || [])
      .map(k => ({ key: k, phrase: byKey.get(String(k).trim()) }))
      .filter(x => !!x.phrase);
  }, [lessons, bookmarks]);

  useEffect(() => {
    function onEsc(e) {
      if (e.key === "Escape") onClose();
    }
    if (open) window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="chat-window"
      style={{
        position: "fixed",
        right: 18,
        bottom: 86,
        width: 420,
        maxWidth: "calc(100vw - 36px)",
        height: 520,
        zIndex: 100001,
        borderRadius: 12,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
      role="dialog"
      aria-label="Bookmarks"
    >
      <div className="chat-header">
        <div style={{ fontWeight: 700, color: "#104060" }}>Bookmarks</div>
        <div className="chat-header-actions">
          <button onClick={onClose} className="secondary-btn" style={{ padding: "6px 12px" }}>
            Close
          </button>
        </div>
      </div>

      <div className="chat-body" style={{ background: "#fff" }}>
        {items.length === 0 ? (
          <div style={{ color: "#444" }}>No bookmarks yet. Click the star next to a phrase to save it.</div>
        ) : (
          items.map(({ key, phrase }) => {
            const hint = inferLangHintFromText(phrase?.lang || "");
            return (
              <div
                key={key}
                style={{
                  background: "#f8fafc",
                  border: "1px solid #e7f6ff",
                  borderRadius: 10,
                  padding: 10,
                  marginBottom: 10,
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 6 }} className={
                  hint === "te" ? "lang-telugu" : hint === "kn" ? "lang-kannada" : hint === "ta" ? "lang-tamil" : hint === "ml" ? "lang-malayalam" : ""
                }>
                  {phrase?.lang || "—"}
                </div>
                <div style={{ color: "#666", fontSize: 13 }}>{phrase?.pronunciation || ""}</div>
                <div style={{ color: "#333", fontSize: 14, fontWeight: 600 }}>{phrase?.en || ""}</div>
                <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
                  <button
                    className="audio-btn"
                    onClick={() => speak(phrase?.lang || phrase?.en || "", hint || (phrase?.en ? "en" : ""))}
                    title="Play"
                  >
                    🔊
                  </button>
                  <button
                    className="bookmark-btn"
                    style={{ color: "#ff9800" }}
                    onClick={() => removeBookmark(key)}
                    title="Remove"
                  >
                    ★
                  </button>
                  <div style={{ marginLeft: "auto", color: "#889" }}>
                    <small>{phrase?.lessonTitle}</small>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}