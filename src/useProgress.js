// src/useProgress.js
import { useState, useEffect } from "react";
import { db } from "./firebase";
import { doc, getDoc, setDoc, onSnapshot } from "firebase/firestore";

function useProgress(language, user) {
  const [progress, setProgress] = useState({});
  const docId = user ? `progress_${user.uid}` : "progress_guest";

  useEffect(() => {
    if (user?.uid === "guest_user") {
      // Handle guest user with localStorage
      const guestProgress = JSON.parse(localStorage.getItem(docId) || "{}");
      setProgress(guestProgress[language] || {});
    } else if (user) {
      // Handle Firebase user with Firestore
      const docRef = doc(db, "users", docId);
      const unsub = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProgress(data[language] || {});
        }
      });
      return () => unsub(); // Cleanup on unmount
    }
  }, [language, user, docId]);

  const updateProgress = async (lessonIndex, score) => {
    const newProgress = { ...progress, [lessonIndex]: { score, completed: true } };

    if (user?.uid === "guest_user") {
      // Update guest progress in localStorage
      const guestProgress = JSON.parse(localStorage.getItem(docId) || "{}");
      guestProgress[language] = newProgress;
      localStorage.setItem(docId, JSON.stringify(guestProgress));
      setProgress(newProgress);
    } else if (user) {
      // Update Firebase progress in Firestore
      const docRef = doc(db, "users", docId);
      try {
        await setDoc(docRef, { [language]: newProgress }, { merge: true });
        setProgress(newProgress);
      } catch (error) {
        console.error("Failed to update progress:", error);
      }
    }
  };

  return [progress, updateProgress];
}

export default useProgress;