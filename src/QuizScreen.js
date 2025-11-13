// QuizScreen: prefer native TTS when available; otherwise fall back to pronunciation in English for that option/question.

import React, { useEffect, useState } from "react";
import { speak, hasVoiceForLang } from "./speak";
import { generateQuiz } from "./generateQuiz";
import { inferLangHintFromText } from "./langHint";

const MAX_QUESTIONS = 10;

function hasNonAscii(text) {
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) > 0x7f) return true;
  }
  return false;
}

export default function QuizScreen({
  lesson = { quiz: [], phrases: [] },
  quiz = null,
  quizOptions = { difficulty: "easy", numQuestions: MAX_QUESTIONS },
  selectedOption,
  setSelectedOption,
  onSubmit,
  score = 0
}) {
  const [items, setItems] = useState([]);
  const [idx, setIdx] = useState(0);
  const [localScore, setLocalScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [finished, setFinished] = useState(false);

  function shuffleArray(a) {
    const arr = Array.isArray(a) ? a.slice() : [];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function makeMCQFromEnLocal(p, pool) {
    const correct = p.lang || p.en || "";
    const distractors = (pool || [])
      .map(x => x.lang)
      .filter(x => x && x !== correct);
    const choices = [];
    for (let i = 0; i < 3 && distractors.length > 0; i++) {
      const j = Math.floor(Math.random() * distractors.length);
      choices.push(distractors.splice(j, 1)[0]);
    }
    const optionsArr = shuffleArray([correct, ...choices]).slice(0, Math.max(2, Math.min(4, 1 + choices.length)));
    return {
      type: "mcq",
      question: `How do you say '${p.en || p.pronunciation || "this"}' in the native script?`,
      options: optionsArr,
      answer: correct,
      explanation: `${p.en || ""} → ${correct}`
    };
  }

  useEffect(() => {
    setIdx(0);
    setLocalScore(0);
    setAnswered(false);
    setFinished(false);
    setSelectedOption && setSelectedOption("");

    if (Array.isArray(quiz) && quiz.length > 0) {
      setItems(quiz.slice(0, MAX_QUESTIONS));
      return;
    }

    const phrases = Array.isArray(lesson.phrases) ? lesson.phrases : [];
    if (phrases.length > 0) {
      try {
        const gen = generateQuiz(phrases, { difficulty: quizOptions.difficulty || "easy", numQuestions: MAX_QUESTIONS });
        const generated = Array.isArray(gen) ? gen.slice(0, MAX_QUESTIONS) : [];
        if (generated.length > 0) {
          setItems(generated);
          return;
        }
        const fallback = phrases.slice(0, MAX_QUESTIONS).map(p => makeMCQFromEnLocal(p, phrases));
        if (fallback.length > 0) {
          setItems(fallback);
          return;
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error("[QuizScreen] generateQuiz error:", err);
      }
    }

    if (Array.isArray(lesson.quiz) && lesson.quiz.length > 0) {
      setItems(lesson.quiz.slice(0, MAX_QUESTIONS));
      return;
    }

    setItems([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson, quiz]);

  useEffect(() => {
    setSelectedOption && setSelectedOption("");
    setAnswered(false);
  }, [idx, setSelectedOption]);

  const curr = items[idx] || null;

  function normalizeForMatch(input) {
    if (!input || typeof input !== "string") return "";
    try {
      const nfd = input.normalize ? input.normalize("NFD") : input;
      const withoutDiacritics = nfd.replace(/[\u0300-\u036f]/g, "");
      return withoutDiacritics.replace(/[^\p{L}\p{N}]+/gu, "").toLowerCase();
    } catch (err) {
      try {
        const n = (input || "").normalize ? input.normalize("NFD") : input;
        const noDi = n.replace(/[\u0300-\u036f]/g, "");
        return noDi.replace(/[^0-9A-Za-z]+/g, "").toLowerCase();
      } catch (e) {
        return (input || "").replace(/[\u0300-\u036f]/g, "").replace(/[^0-9A-Za-z]+/g, "").toLowerCase();
      }
    }
  }

  function findPhraseByText(text) {
    const phrases = Array.isArray(lesson.phrases) ? lesson.phrases : [];
    if (!text || !phrases || !phrases.length) return null;
    const key = normalizeForMatch(text || "");
    return phrases.find(p => {
      if (p.lang && normalizeForMatch(p.lang) === key) return true;
      if (p.en && normalizeForMatch(p.en) === key) return true;
      if (p.pronunciation && normalizeForMatch(p.pronunciation) === key) return true;
      return false;
    }) || null;
  }

  function handlePlayText(text) {
    if (!text) return;
    const hint = hasNonAscii(text) ? (inferLangHintFromText(text) || "") : "en";
    const isNative = ["te", "kn", "ta", "ml"].includes((hint || "").toLowerCase());
    if (isNative && !hasVoiceForLang(hint)) {
      // Text is likely native but device has no voice; do nothing or read in English (usually not desired for questions).
      // Here we fall back to English so at least something is audible.
      speak(text, "en");
      return;
    }
    speak(text, hint);
  }

  function handlePlayOption(option) {
    if (!option) return;
    const p = findPhraseByText(option);
    if (p) {
      // If user clicked native option and no native voice exists, speak pronunciation in English
      if (String(option).trim() === String(p.lang || "").trim()) {
        const hint = inferLangHintFromText(p.lang || "");
        if (["te", "kn", "ta", "ml"].includes((hint || "").toLowerCase()) && !hasVoiceForLang(hint)) {
          speak(p.pronunciation || p.en || p.lang || "", "en");
          return;
        }
        speak(p.lang || "", hint || "");
        return;
      }
      // If clicked English option, speak in English
      if (String(option).trim().toLowerCase() === String(p.en || "").trim().toLowerCase()) {
        speak(p.en || "", "en");
        return;
      }
      // If clicked transliteration, speak English
      if (String(option).trim().toLowerCase() === String(p.pronunciation || "").trim().toLowerCase()) {
        speak(p.pronunciation || "", "en");
        return;
      }
    }

    // Fallback: detect by content
    const hint = hasNonAscii(option) ? (inferLangHintFromText(option) || "") : "en";
    if (["te", "kn", "ta", "ml"].includes((hint || "").toLowerCase()) && !hasVoiceForLang(hint)) {
      // If option looks native but we have no voice, just read it in English so it’s audible
      speak(option, "en");
      return;
    }
    speak(option, hint);
  }

  function checkAnswer(userAnswer) {
    if (!curr) return false;
    const expected = curr.answer || "";
    if (curr.type === "mcq") return userAnswer === expected;
    const ua = normalizeForMatch(userAnswer || "");
    const ex = normalizeForMatch(expected || "");
    return ua && ex && ua === ex;
  }

  function finishAndReport(finalScore) {
    if (finished) return;
    setFinished(true);
    setItems([]);
    try { onSubmit && onSubmit({ score: finalScore, total: Math.max(1, items.length) }); } catch (e) { /* noop */ }
  }

  function handleSubmitAndNext() {
    if (!curr) return;

    if (!answered) {
      const user = selectedOption;
      const correct = checkAnswer(user);
      const newScore = localScore + (correct ? 1 : 0);
      setLocalScore(newScore);
      setAnswered(true);

      if (idx >= (items ? items.length : 0) - 1) {
        finishAndReport(newScore);
        return;
      }
      return;
    }

    if (answered) {
      if (idx < (items ? items.length : 0) - 1) {
        setIdx(i => i + 1);
        setSelectedOption && setSelectedOption("");
        setAnswered(false);
      } else {
        finishAndReport(localScore);
      }
    }
  }

  if (!items || items.length === 0) {
    return (
      <div className="quiz-screen">
        <div className="quiz-meta-row"><div>No questions</div></div>
        <div className="quiz-card">
          <p>No quiz questions available for this lesson.</p>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="primary-btn" onClick={() => window.history.back()}>Back</button>
            <button className="primary-btn" onClick={() => window.location.reload()}>Reload</button>
          </div>
        </div>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="quiz-screen">
        <div className="quiz-card">
          <h3>Quiz finished</h3>
          <p>Your score: {localScore} / {items.length || MAX_QUESTIONS}</p>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="primary-btn" onClick={() => { try { onSubmit && onSubmit({ score: localScore, total: Math.max(1, items.length) }); } catch (e) {} }}>See Results</button>
          </div>
        </div>
      </div>
    );
  }

  const isLast = idx >= (items.length - 1);
  let mainButtonLabel = "Submit";
  if (answered && !isLast) mainButtonLabel = "Next";
  if (answered && isLast) mainButtonLabel = "Finish";

  return (
    <div className="quiz-screen">
      <div className="quiz-meta-row">
        <div>Question {idx + 1} of {items.length}</div>
        <div>Score: {localScore}</div>
      </div>

      <div className="quiz-card">
        <div className="quiz-question-row">
          <b>{curr ? curr.question : ""}</b>
          <button className="audio-btn" onClick={() => handlePlayText(curr ? curr.question : "")}>
            <span role="img" aria-label="audio">🔊</span>
          </button>
        </div>

        {curr && curr.type === "mcq" && (
          <div className="quiz-options-list">
            {curr.options.map((opt, i) => (
              <label key={i} className="quiz-option" style={{ opacity: answered ? 0.95 : 1 }}>
                <input
                  type="radio"
                  name={`quiz-${idx}`}
                  value={opt}
                  checked={selectedOption === opt}
                  onChange={() => { if (!answered) setSelectedOption && setSelectedOption(opt); }}
                />
                <span style={{ marginRight: 8 }}>{opt}</span>
                <button
                  className="audio-btn"
                  onClick={(e) => { e.preventDefault(); handlePlayOption(opt); }}
                >
                  <span role="img" aria-label="audio">🔊</span>
                </button>
              </label>
            ))}
          </div>
        )}

        {curr && curr.type === "fill" && (
          <input
            className="quiz-fill"
            type="text"
            placeholder="Type your answer"
            value={selectedOption || ""}
            onChange={(e) => { if (!answered) setSelectedOption && setSelectedOption(e.target.value); }}
          />
        )}

        <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
          <button
            className="primary-btn submit-btn"
            onClick={handleSubmitAndNext}
            disabled={!answered && (curr.type === "mcq" ? !selectedOption : !selectedOption || selectedOption.trim() === "")}
          >
            {mainButtonLabel}
          </button>

          {answered && curr && curr.explanation && (
            <div style={{ alignSelf: "center", color: "#666" }}>
              <small>{curr.explanation}</small>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}