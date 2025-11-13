// src/TTSSettings.js
// Simple persisted TTS preference control (pronunciation/script/english). Place in header.

import React, { useEffect, useState } from "react";

const KEY = "tts_source";

export default function TTSSettings({ className = "" }) {
  const [value, setValue] = useState(() => {
    try { return localStorage.getItem(KEY) || "pronunciation"; } catch (e) { return "pronunciation"; }
  });

  useEffect(() => {
    try { localStorage.setItem(KEY, value); } catch (e) {}
  }, [value]);

  return (
    <div className={`tts-settings ${className}`} style={{ display: "inline-block", marginLeft: 12 }}>
      <label htmlFor="tts-source-select" style={{ marginRight: 8, fontSize: 13, color: "#0b7fa8" }}>TTS</label>
      <select
        id="tts-source-select"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-label="Choose TTS source"
        style={{ padding: "6px 8px", borderRadius: 8, border: "1px solid #dbeef6" }}
      >
        <option value="pronunciation">Pronunciation (transliteration)</option>
        <option value="script">Script (native)</option>
        <option value="english">English</option>
      </select>
    </div>
  );
}