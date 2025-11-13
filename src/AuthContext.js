import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, googleProvider } from "./firebase";
import {
  signInWithPopup,
  onAuthStateChanged,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { logEvent } from "./logging";

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const login = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      logEvent("login", { method: "google" });
    } catch (error) {
      console.error("Google login error:", error);
      logEvent("login_error", { method: "google", error: error.message });
    }
  };

  const emailLogin = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      logEvent("login", { method: "email" });
    } catch (error) {
      console.error("Email login error:", error);
      logEvent("login_error", { method: "email", error: error.message });
      throw error; // re-throw to handle in UI
    }
  };

  const emailSignup = async (email, password) => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      logEvent("signup", { method: "email" });
    } catch (error) {
      console.error("Email signup error:", error);
      logEvent("signup_error", { method: "email", error: error.message });
      throw error; // re-throw to handle in UI
    }
  };


  const logout = async () => {
    try {
      await signOut(auth);
      logEvent("logout");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    user,
    login,
    logout,
    emailLogin,
    emailSignup,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}