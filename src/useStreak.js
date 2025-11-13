import { useEffect, useState } from "react";

export default function useStreak(user) {
  const key = user ? `streak_${user.uid}` : "streak_guest";
  const [streak, setStreak] = useState(() => {
    const streakValue = Number(localStorage.getItem(key));
    return isNaN(streakValue) ? 0 : streakValue;
  });

  useEffect(() => {
    const streakValue = Number(localStorage.getItem(key));
    setStreak(isNaN(streakValue) ? 0 : streakValue);
  }, [user, key]);

  const markPracticed = () => {
    const today = new Date().toISOString().slice(0, 10);
    const lastPractice = localStorage.getItem(`${key}_lastPractice`);
    let newStreak = streak;
    if (lastPractice !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      if (lastPractice === yesterday) {
        newStreak = streak + 1;
      } else {
        newStreak = 1;
      }
      setStreak(newStreak);
      localStorage.setItem(key, newStreak);
      localStorage.setItem(`${key}_lastPractice`, today);
    }
  };

  return [streak, markPracticed];
}