// Adds a Bookmarks button and panel; keeps all previous logic intact.

import React, { useState, useMemo } from "react";
import useProgress from "./useProgress";
import useBookmarks from "./useBookmarks";
import SearchBar from "./SearchBar";
import LessonMap from "./LessonMap";
import LearnScreen from "./LearnScreen";
import QuizScreen from "./QuizScreen";
import ResultScreen from "./ResultScreen";
import lessonsData from "./lessonsData";
import "./App.css";
import { useAuth } from "./AuthContext";
import EmailAuth from "./EmailAuth";
import ProfilePage from "./ProfilePage";
import useStreak from "./useStreak";
import Chatbot from "./Chatbot";
import BookmarksPanel from "./BookmarksPanel";

const MAX_QUESTIONS = 10;
const LANGUAGES = Object.keys(lessonsData || {});

function App() {
  const { user, login, logout, loading } = useAuth();
  const [guest, setGuest] = useState(null);

  const [showProfile, setShowProfile] = useState(false);
  const [language, setLanguage] = useState(LANGUAGES[0] || "Telugu");
  const [screen, setScreen] = useState("map");
  const [searchOpen, setSearchOpen] = useState(false);
  const [showEmailAuth, setShowEmailAuth] = useState(false);
  const [showBookmarks, setShowBookmarks] = useState(false);

  const [lessonIdx, setLessonIdx] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState("");
  const [quizScore, setQuizScore] = useState(0);
  const [lastQuizTotal, setLastQuizTotal] = useState(0);

  const [quizOptions, setQuizOptions] = useState({ difficulty: "easy", numQuestions: MAX_QUESTIONS });
  const [prebuiltQuiz, setPrebuiltQuiz] = useState(null);

  const [showChat, setShowChat] = useState(false);

  const effectiveUser = user || guest;

  const [streak, markPracticed] = useStreak(effectiveUser);
  const [progress, updateProgress] = useProgress(language, effectiveUser);
  const [bookmarks, addBookmark, removeBookmark] = useBookmarks(language, effectiveUser);

  const lessons = useMemo(() => lessonsData[language] || [], [language]);
  const currLesson = lessons[lessonIdx] || {};

  if (loading) {
    return (
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "center", height: "100vh",
        fontSize: "1.5em", fontFamily: "Baloo 2, sans-serif", background: "#f5f7fa"
      }}>
        Loading...
      </div>
    );
  }

  if (!user && !guest) {
    return (
      <div className="login-page" style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #e1ffe7 0%, #fffbe6 100%)"
      }}>
        <div className="app-title" style={{ marginBottom: 30, fontSize: "2.7em" }}>
          Learn2Talk – Language Learning App
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, width: 360 }}>
          <button className="primary-btn" onClick={login}>Login with Google</button>
          <button className="secondary-btn" onClick={() => setShowEmailAuth(true)}>Login with Email</button>
          <button
            className="secondary-btn"
            style={{ background: "#e1ffe7", color: "#17682a", borderColor: "#fee440" }}
            onClick={() => setGuest({ displayName: "Guest", uid: "guest_user" })}
          >
            Continue as Guest
          </button>
        </div>

        {showEmailAuth && <EmailAuth onClose={() => setShowEmailAuth(false)} />}
      </div>
    );
  }

  const startLesson = (idx) => {
    setLessonIdx(idx);
    setScreen("learn");
    setQuizIdx(0);
    setSelectedOption("");
    setQuizScore(0);
    setLastQuizTotal(0);
    setPrebuiltQuiz(null);
  };

  const startQuiz = (opts = {}) => {
    if (opts.quiz && Array.isArray(opts.quiz)) {
      const capped = opts.quiz.slice(0, MAX_QUESTIONS);
      setPrebuiltQuiz(capped);
      setQuizOptions({ difficulty: "custom", numQuestions: MAX_QUESTIONS });
      setLastQuizTotal(capped.length);
    } else {
      setPrebuiltQuiz(null);
      setQuizOptions({ difficulty: opts.difficulty || "easy", numQuestions: MAX_QUESTIONS });
      setLastQuizTotal(MAX_QUESTIONS);
    }

    setScreen("quiz");
    setQuizIdx(0);
    setSelectedOption("");
    setQuizScore(0);
  };

  const submitQuiz = (result) => {
    if (result && typeof result === "object") {
      const score = typeof result.score === "number" ? result.score : 0;
      const total = typeof result.total === "number" ? result.total : lastQuizTotal;

      if (Array.isArray(prebuiltQuiz) && prebuiltQuiz.length > 0) {
        setQuizScore((q) => q + score);
        setLastQuizTotal(prebuiltQuiz.length);
      } else {
        setQuizScore(score);
        setLastQuizTotal(total || MAX_QUESTIONS);
      }
    } else if (typeof result === "number") {
      if (Array.isArray(prebuiltQuiz) && prebuiltQuiz.length > 0) {
        setQuizScore((q) => q + result);
        setLastQuizTotal(prebuiltQuiz.length);
      } else {
        setQuizScore(result);
      }
    } else {
      setLastQuizTotal(lastQuizTotal || MAX_QUESTIONS);
    }

    setScreen("result");
    markPracticed();
  };

  const nextQuiz = () => {
    if (Array.isArray(prebuiltQuiz) && prebuiltQuiz.length > 0) {
      if (quizIdx < prebuiltQuiz.length - 1) {
        setQuizIdx(q => q + 1);
        setSelectedOption("");
        setScreen("quiz");
        return;
      } else {
        try { updateProgress(lessonIdx, quizScore); } catch (e) {}
        setPrebuiltQuiz(null);
        setScreen("map");
        return;
      }
    }

    try { updateProgress(lessonIdx, quizScore); } catch (e) {}
    setScreen("map");
  };

  const handleRetry = () => {
    if (Array.isArray(prebuiltQuiz) && prebuiltQuiz.length > 0) {
      setSelectedOption("");
      setScreen("quiz");
    } else {
      startQuiz({ difficulty: quizOptions.difficulty });
    }
  };

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    setScreen("map");
    setLessonIdx(0);
    setQuizIdx(0);
    setSelectedOption("");
    setQuizScore(0);
    setLastQuizTotal(0);
    setPrebuiltQuiz(null);
  };

  return (
    <div className="app-root">
      <header className="app-header">
        <div className="app-title">Learn2Talk – Language Learning App</div>

        <div className="header-controls">
          <select
            className="language-select"
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
          >
            {LANGUAGES.map((lang) => <option key={lang}>{lang}</option>)}
          </select>

          <button className="search-btn" onClick={() => setSearchOpen(o => !o)}>
            {searchOpen ? "Close Search" : "Search"}
          </button>

          <button className="search-btn" onClick={() => setShowBookmarks(s => !s)} title="Show bookmarks">
            {showBookmarks ? "Close Bookmarks" : "Bookmarks"}
          </button>
        </div>

        <div className="auth-controls">
          <span style={{ marginRight: 10, fontSize: "1.2em" }} title="Your daily streak">🔥 {streak}</span>

          {effectiveUser?.photoURL && (
            <img
              src={effectiveUser.photoURL}
              alt={effectiveUser.displayName || effectiveUser.email}
              title="Open profile"
              style={{ cursor: "pointer", width: 40, height: 40, borderRadius: '50%' }}
              onClick={() => setShowProfile(true)}
            />
          )}

          <span
            style={{ color: "#fff", fontWeight: 500, marginRight: 6, cursor: "pointer", textDecoration: "underline dotted" }}
            onClick={() => setShowProfile(true)}
            title="Click to edit name"
          >
            {effectiveUser.displayName || effectiveUser.email}
          </span>

          <button className="secondary-btn" onClick={() => { logout(); setGuest(null); }}>
            Logout
          </button>
        </div>
      </header>

      <main style={{ padding: "28px 0" }}>
        {showProfile && (
          <ProfilePage onClose={() => setShowProfile(false)} streak={streak} user={effectiveUser} setGuest={setGuest} />
        )}

        {searchOpen && <SearchBar lessons={lessons} />}

        {!searchOpen && screen === "map" && (
          <LessonMap lessons={lessons} progress={progress} startLesson={startLesson} />
        )}

        {!searchOpen && screen === "learn" && (
          <LearnScreen
            lesson={currLesson}
            onStartQuiz={(opts) => startQuiz(opts)}
            onBack={() => setScreen("map")}
            bookmarks={bookmarks}
            addBookmark={addBookmark}
            removeBookmark={removeBookmark}
            language={language}
          />
        )}

        {!searchOpen && screen === "quiz" && (
          <QuizScreen
            lesson={currLesson}
            quiz={Array.isArray(prebuiltQuiz) && prebuiltQuiz.length > 0 ? (prebuiltQuiz[quizIdx] ? [prebuiltQuiz[quizIdx]] : prebuiltQuiz) : null}
            quizOptions={quizOptions}
            quizIdx={quizIdx}
            selectedOption={selectedOption}
            setSelectedOption={setSelectedOption}
            onSubmit={(res) => submitQuiz(res)}
            score={quizScore}
          />
        )}

        {!searchOpen && screen === "result" && (
          <ResultScreen
            lesson={currLesson}
            score={quizScore}
            total={lastQuizTotal}
            onNext={nextQuiz}
            onRetry={handleRetry}
          />
        )}
      </main>

      <BookmarksPanel
        open={showBookmarks}
        onClose={() => setShowBookmarks(false)}
        bookmarks={bookmarks}
        lessons={lessons}
        removeBookmark={removeBookmark}
      />

      {!showChat && (
        <button
          className="chat-min-button"
          onClick={() => setShowChat(true)}
          title="Practice Bot"
          aria-label="Open Practice Bot"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2ZM20 16H5.17L4 17.17V4H20V16Z" />
          </svg>
          <span className="chat-min-badge" />
        </button>
      )}

      <Chatbot
        lessons={lessons}
        language={language}
        visible={showChat}
        onClose={() => setShowChat(false)}
      />
    </div>
  );
}

export default App;
