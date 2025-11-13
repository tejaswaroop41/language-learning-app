import React from "react";

function LessonMap({ lessons = [], progress = {}, startLesson }) {
  const completedCount = Object.keys(progress || {}).length;
  return (
    <div className="lesson-map">
      <h2 className="section-title">Course Map</h2>
      <div className="lesson-progress-summary">
        <span>{completedCount} / {lessons.length} lessons completed</span>
      </div>
      <div className="lesson-list">
        {lessons.map((lesson, idx) => (
          <div
            key={idx}
            className={`lesson-card${progress && progress[idx] ? " completed" : ""}`}
            onClick={() => startLesson && startLesson(idx)}
            tabIndex={0}
            role="button"
            aria-pressed={!!(progress && progress[idx])}
          >
            <div className="lesson-title">{lesson.title || lesson.name || `Lesson ${idx + 1}`}</div>
            <div className="lesson-desc">{lesson.desc || lesson.description || ""}</div>
            {progress && progress[idx] && <div className="lesson-status">✓ Completed</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default LessonMap;