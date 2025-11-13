// useBookmarks: persistent bookmarks per language and user.
// Stores bookmarks (array of phrase keys) in localStorage and Firestore for signed-in users.

import { useEffect, useState } from "react";
import { db } from "./firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

export default function useBookmarks(language, user) {
  const uid = user && user.uid ? user.uid : "guest_user";
  const key = `bookmarks_${uid}_${language}`;

  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  });

  // Load from Firestore for real users, else from localStorage
  useEffect(() => {
    let mounted = true;

    async function load() {
      if (uid !== "guest_user") {
        try {
          const ref = doc(db, "bookmarks", `${uid}_${language}`);
          const snap = await getDoc(ref);
          if (mounted && snap.exists()) {
            const items = snap.data()?.items;
            if (Array.isArray(items)) {
              setBookmarks(items.filter(Boolean));
              return;
            }
          }
        } catch (e) {
          // fall back to local storage
          // eslint-disable-next-line no-console
          console.warn("[useBookmarks] Firestore read failed:", e?.code, e?.message);
        }
      }
      try {
        const raw = localStorage.getItem(key);
        const arr = raw ? JSON.parse(raw) : [];
        mounted && setBookmarks(Array.isArray(arr) ? arr.filter(Boolean) : []);
      } catch {
        mounted && setBookmarks([]);
      }
    }

    load();
    return () => { mounted = false; };
  }, [uid, language, key]);

  // Persist to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(bookmarks));
    } catch {}
  }, [key, bookmarks]);

  async function saveToServer(next) {
    if (uid === "guest_user") return;
    try {
      const ref = doc(db, "bookmarks", `${uid}_${language}`);
      await setDoc(ref, { items: next, userId: uid, language }, { merge: true });
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn("[useBookmarks] Firestore write failed:", e?.code, e?.message);
    }
  }

  const addBookmark = async (itemKey) => {
    const k = String(itemKey || "").trim();
    if (!k) return;
    setBookmarks(prev => {
      if (prev.includes(k)) return prev;
      const next = [...prev, k];
      saveToServer(next);
      return next;
    });
  };

  const removeBookmark = async (itemKey) => {
    const k = String(itemKey || "").trim();
    setBookmarks(prev => {
      const next = prev.filter(x => x !== k);
      saveToServer(next);
      return next;
    });
  };

  return [bookmarks, addBookmark, removeBookmark];
}