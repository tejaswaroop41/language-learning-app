import React, { useState } from "react";

function SearchBar({ lessons = [] }) {
  const [query, setQuery] = useState("");
  const q = (query || "").trim().toLowerCase();

  // Safely build results; avoid referencing missing fields
  const results = lessons.flatMap((lesson, idx) => {
    const lessonTitle = lesson && (lesson.title || lesson.name || `Lesson ${idx + 1}`);
    const phrases = Array.isArray(lesson && lesson.phrases) ? lesson.phrases : [];
    if (!q) return [];
    return phrases
      .filter(ph => {
        if (!ph) return false;
        const en = (ph.en || "").toLowerCase();
        const native = ph.lang || "";
        return en.includes(q) || (native && native.toLowerCase().includes(q));
      })
      .map(ph => ({ ...ph, lessonTitle }));
  });

  return (
    <div className="search-bar" style={{ padding: 12 }}>
      <input
        type="text"
        placeholder="Search for a phrase..."
        value={query}
        onChange={e => setQuery(e.target.value)}
        style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #e7f6ff" }}
      />
      {q && (
        <div className="search-results" style={{ marginTop: 8 }}>
          {results.length ? results.map((r, i) => (
            <div key={i} style={{ padding: 8, borderBottom: "1px solid #fafafa" }}>
              <strong>{r.lang || r.native || "—"}</strong> — {r.en || ""} <span style={{ color: "#888" }}>({r.lessonTitle})</span>
            </div>
          )) : <div style={{ padding: 10, color: "#666" }}>No matches</div>}
        </div>
      )}
    </div>
  );
}

export default SearchBar;