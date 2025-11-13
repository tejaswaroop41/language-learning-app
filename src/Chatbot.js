// src/Chatbot.js
// Practice Bot improvements:
// - input auto-focus when opened
// - sessionActive flag to avoid duplicate greetings/overlaps
// - clears quizItems and quizIdx when practice finishes
// - accepts "practice" typed by user to start session
// - uses generateQuiz safely and speaks replies

import React, { useEffect, useRef, useState } from "react";
import { generateQuiz } from "./generateQuiz";
import { speak } from "./speak";
import { inferLangHintFromText } from "./langHint";

const CHAT_KEY = "practice_chat_messages_v1";
const MUTE_KEY = "practice_chat_mute_on_open_v1";
const DEFAULT_NUM = 10;

function normalizeForMatch(input) {
  if (!input || typeof input !== "string") return "";
  try {
    const nfd = input.normalize("NFD");
    return nfd.replace(/\p{M}/gu, "").replace(/[^0-9\p{Letter}]+/gu, "").toLowerCase();
  } catch (e) {
    return input.normalize ? input.normalize("NFD").replace(/[\u0300-\u036f]/g, "") : input;
  }
}

export default function Chatbot({ lessons = [], language, visible = false, onClose = () => {} }) {
  const [messages, setMessages] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CHAT_KEY) || "[]"); } catch (e) { return []; }
  });
  const [input, setInput] = useState("");
  const [quizItems, setQuizItems] = useState([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [muteOnOpen, setMuteOnOpen] = useState(() => {
    try { return JSON.parse(localStorage.getItem(MUTE_KEY) || "false"); } catch (e) { return false; }
  });
  const [sessionActive, setSessionActive] = useState(false); // prevents overlap / repeated greetings
  const lastBotUtter = useRef(null);
  const inputRef = useRef(null);
  const chatBodyRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(CHAT_KEY, JSON.stringify(messages));
    // Scroll to bottom when messages change
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    localStorage.setItem(MUTE_KEY, JSON.stringify(muteOnOpen));
  }, [muteOnOpen]);

  useEffect(() => {
    if (visible) {
      try { inputRef.current && inputRef.current.focus(); } catch (e) {}
      if (!muteOnOpen && !sessionActive) {
        // Greet only once per session
        const greeting = "Hi! I can help you practice phrases. Tap a button or type 'practice' to start.";
        pushBotMessage(greeting);
        speakWithHint(greeting, "en");
        setSessionActive(true);
      }
    } else {
      // when closed, reset sessionActive so next open can greet again
      setSessionActive(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, muteOnOpen]);

  function pushUserMessage(text) {
    setMessages(m => [...m, { from: "user", text, ts: Date.now() }]);
  }

  function pushBotMessage(text) {
    setMessages(m => [...m, { from: "bot", text, ts: Date.now() }]);
  }

  function speakWithHint(text, langTextCandidate) {
    if (muteOnOpen) return;
    const hint = inferLangHintFromText(langTextCandidate || text) || "en";
    lastBotUtter.current = { text, hint };
    speak(text, hint);
  }

  // Build phrase pool across lessons for practice
  function phrasePool() {
    try {
      return lessons.flatMap(l => (l.phrases || []).slice());
    } catch (e) {
      return [];
    }
  }

  function startPractice(opts = { difficulty: "easy", numQuestions: DEFAULT_NUM }) {
    setSessionActive(true); // ensure session is active
    const pool = phrasePool();
    if (!pool.length) {
      pushBotMessage("No phrases available for practice.");
      speakWithHint("No phrases available for practice.", "en");
      return;
    }
    const generated = generateQuiz(pool, { difficulty: opts.difficulty || "easy", numQuestions: opts.numQuestions || DEFAULT_NUM });
    const capped = Array.isArray(generated) ? generated.slice(0, opts.numQuestions || DEFAULT_NUM) : [];
    setQuizItems(capped);
    setQuizIdx(0);
    if (capped.length) {
      const q0 = capped[0];
      pushBotMessage(q0.question);
      speakWithHint(q0.question, "en");
    } else {
       pushBotMessage("Couldn't generate a quiz. Try another difficulty.");
       speakWithHint("Couldn't generate a quiz. Try another difficulty.", "en");
    }
  }

  // Accept user-typed "practice" as a start trigger as well
  function handleTypedCommand(text) {
    const normalized = (text || "").trim().toLowerCase();
    if (normalized === "practice" || normalized === "start practice") {
      startPractice({ difficulty: "easy", numQuestions: DEFAULT_NUM });
      return true;
    }
    return false;
  }

  function handleUserSubmitAnswer() {
    const txt = input.trim();
    if (!txt) return;
    pushUserMessage(txt);
    setInput("");

    // If user typed 'practice' start the session
    if (!quizItems || quizItems.length === 0) {
      if (handleTypedCommand(txt)) return;
      pushBotMessage("No active practice. Tap a button or type 'practice' to start.");
      speakWithHint("No active practice. Tap a button or type 'practice' to start.", "en");
      return;
    }

    const currentQ = quizItems[quizIdx];
    if (!currentQ) {
      pushBotMessage("No active practice. Tap a button or type 'practice' to start.");
      speakWithHint("No active practice. Tap a button or type 'practice' to start.", "en");
      return;
    }

    const expected = currentQ.answer || "";
    const userNorm = normalizeForMatch(txt);
    const expNorm = normalizeForMatch(expected);
    const correct = userNorm && expNorm && userNorm === expNorm;

    if (correct) {
      pushBotMessage("Correct! ✅ " + (currentQ.explanation || ""));
      speakWithHint("Correct!", "en");
    } else {
      pushBotMessage("Not quite. " + (currentQ.explanation || `The answer is: ${expected}`));
      const p = phrasePool().find(p => normalizeForMatch(p.lang) === expNorm || normalizeForMatch(p.en) === expNorm);
      speakWithHint(p?.pronunciation || expected, p?.lang || expected);
    }

    // Advance to next question or finish
    if (quizIdx < quizItems.length - 1) {
      const nextIndex = quizIdx + 1;
      setQuizIdx(nextIndex);
      const nextQ = quizItems[nextIndex];
      setTimeout(() => {
        pushBotMessage(nextQ.question);
        speakWithHint(nextQ.question, "en");
      }, 500);
    } else {
      pushBotMessage("Practice session finished. Good job!");
      speakWithHint("Practice session finished. Good job!", "en");
      setQuizItems([]);
      setQuizIdx(0);
      setSessionActive(false); // allow greeting on next open
    }
  }

  function replayLastBot() {
    if (lastBotUtter.current && !muteOnOpen) {
      speak(lastBotUtter.current.text, lastBotUtter.current.hint);
    }
  }

  if (!visible) {
    return null; // Don't render anything if not visible
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div style={{fontWeight: 700, color: '#104060'}}>Practice Bot</div>
        <div className="chat-header-actions">
           <button onClick={onClose} className="secondary-btn" style={{padding: '6px 12px'}}>Close</button>
        </div>
      </div>

      <div ref={chatBodyRef} className="chat-body">
        {messages.map((m, i) => (
          <div key={i} className={`chat-message ${m.from}`}>
            <div className="chat-message-text">{m.text}</div>
          </div>
        ))}
      </div>

      <div style={{ padding: 12, borderTop: "1px solid #e7f6ff", background: "#fff", display: "flex", gap: 8, alignItems: "center" }}>
        <button onClick={() => startPractice({ difficulty: "easy" })} className="secondary-btn" style={{padding: '8px 14px'}}>Easy</button>
        <button onClick={() => startPractice({ difficulty: "medium" })} className="secondary-btn" style={{padding: '8px 14px'}}>Medium</button>
        <button onClick={() => startPractice({ difficulty: "hard" })} className="secondary-btn" style={{padding: '8px 14px'}}>Hard</button>
        <label style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
          <input type="checkbox" checked={muteOnOpen} onChange={e => setMuteOnOpen(e.target.checked)} /> Mute
        </label>
      </div>

      <div className="chat-input-row">
        <input
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") handleUserSubmitAnswer(); }}
          placeholder="Type your answer..."
        />
        <button onClick={handleUserSubmitAnswer} className="primary-btn" style={{padding: '10px 18px'}}>Send</button>
        <button onClick={replayLastBot} title="Replay last bot audio" className="audio-btn">🔁</button>
      </div>
    </div>
  );
}