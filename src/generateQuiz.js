// src/generateQuiz.js
// Defensive quiz generator: tolerates malformed input and avoids reading properties of undefined.
// Accepts either a lesson object (with .phrrases) or an array of phrases.
// Filters invalid phrases and candidate entries before using them.
// Ensures output is always a well-formed array of question objects.

function shuffle(arr) {
  const a = Array.isArray(arr) ? arr.slice() : [];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function sample(arr, n) {
  if (!Array.isArray(arr)) return [];
  return shuffle(arr).slice(0, Math.min(n, arr.length));
}

export function generateQuiz(lesson = {}, options = {}) {
  const { difficulty = "easy", numQuestions = 10 } = options;

  // Accept either an array of phrases or a lesson object with .phrases
  const rawPhrases = Array.isArray(lesson) ? lesson.slice() : (Array.isArray(lesson.phrases) ? lesson.phrases.slice() : []);
  if (!rawPhrases || rawPhrases.length === 0) {
    console.debug("[generateQuiz] no raw phrases provided");
    return [];
  }

  // Filter only valid phrase entries (objects with at least lang or en)
  const phrases = rawPhrases.filter(p => p && typeof p === "object" && (p.lang || p.en));
  if (!phrases.length) {
    console.debug("[generateQuiz] no valid phrases after filtering", rawPhrases);
    return [];
  }

  // Helper creators (return null on invalid input)
  function makeMCQFromEn(p) {
    if (!p || !p.en || !p.lang) return null;
    const correct = p.lang;
    const distractorPool = phrases.map(x => x.lang).filter(x => x && x !== correct);
    const distractors = sample(distractorPool, Math.min(3, distractorPool.length));
    const optionsArr = shuffle([correct, ...distractors]);
    return {
      type: "mcq",
      question: `How do you say '${p.en}' in this language?`,
      options: optionsArr,
      answer: correct,
      explanation: `${p.en} → ${correct}`
    };
  }

  function makeMCQFromLang(p) {
    if (!p || !p.en || !p.lang) return null;
    const correct = p.en;
    const distractorPool = phrases.map(x => x.en).filter(x => x && x !== correct);
    const distractors = sample(distractorPool, Math.min(3, distractorPool.length));
    const optionsArr = shuffle([correct, ...distractors]);
    return {
      type: "mcq",
      question: `What is the meaning of '${p.lang}'?`,
      options: optionsArr,
      answer: correct,
      explanation: `${p.lang} → ${correct}`
    };
  }

  function makeFillFromLang(p) {
    if (!p || (!p.pronunciation && !p.en && !p.lang)) return null;
    return {
      type: "fill",
      question: `Type the transliteration of: ${p.lang || p.en || ""}`,
      answer: (p.pronunciation || p.en || "").trim(),
      explanation: `Expected: ${p.pronunciation || p.en || ""}`
    };
  }

  // Build candidate pool but always validate candidate.q exists and has a question string
  const candidates = [];

  for (const p of phrases) {
    const q = makeMCQFromEn(p);
    if (q && typeof q.question === "string") candidates.push({ weight: 1, q });
  }

  for (const p of phrases) {
    const q2 = makeMCQFromLang(p);
    if (q2 && typeof q2.question === "string") candidates.push({ weight: 1.2, q: q2 });
    const q3 = makeFillFromLang(p);
    if (q3 && typeof q3.question === "string") candidates.push({ weight: difficulty === "hard" ? 1.5 : 1.1, q: q3 });
  }

  if (difficulty === "hard") {
    for (const p of phrases) {
      if (p.pronunciation) {
        const qf = makeFillFromLang(p);
        if (qf && typeof qf.question === "string") candidates.push({ weight: 1.6, q: qf });
      }
      if (p.en && p.lang) {
        const qx = {
          type: "fill",
          question: `Write the ${lesson && lesson.title ? lesson.title : "phrase"} for: '${p.en}' in the native script`,
          answer: p.lang,
          explanation: `Expected: ${p.lang}`
        };
        if (qx && typeof qx.question === "string") candidates.push({ weight: 1.2, q: qx });
      }
    }
  }

  // Build weighted pool and avoid duplicates — validate c.q.question at every step
  const weighted = [];
  const seen = new Set();
  for (const c of candidates) {
    if (!c || !c.q || typeof c.q.question !== "string") continue;
    if (seen.has(c.q.question)) continue;
    const count = Math.max(1, Math.round((c.weight || 1) * 1));
    for (let i = 0; i < count; i++) weighted.push(c.q);
    seen.add(c.q.question);
  }

  // Sample and pad if needed
  let selected = sample(weighted, Math.min(numQuestions, weighted.length));

  if (selected.length < numQuestions) {
    const needed = numQuestions - selected.length;
    const enPool = shuffle(phrases);
    const pad = [];
    for (let i = 0; i < needed && i < enPool.length; i++) {
      const q = makeMCQFromEn(enPool[i]);
      if (q && typeof q.question === "string" && !selected.some(s => s.question === q.question)) pad.push(q);
    }
    selected = selected.concat(pad);
  }

  // Final dedupe and trim
  const unique = [];
  const qSeen = new Set();
  for (const q of selected) {
    if (q && typeof q.question === "string" && !qSeen.has(q.question)) {
      unique.push(q);
      qSeen.add(q.question);
    }
  }

  // Return up to requested length
  const out = unique.slice(0, numQuestions);
  console.debug("[generateQuiz] returning", out.length, "questions");
  return out;
}