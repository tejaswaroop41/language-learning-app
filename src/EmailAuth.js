import React, { useState } from "react";
import { useAuth } from "./AuthContext";

function EmailAuth({ onClose }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSigningUp, setIsSigningUp] = useState(false);
  const { emailLogin, emailSignup } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (isSigningUp) {
        await emailSignup(email, password);
      } else {
        await emailLogin(email, password);
      }
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="modal-bg">
      <div className="modal">
        <button className="close-btn" onClick={onClose}>
          &times;
        </button>
        <h2>{isSigningUp ? "Sign Up" : "Login"} with Email</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
            style={{ width: "100%", padding: "8px 10px", margin: "8px 0", borderRadius: 8, fontSize: "1.1em", border: "1.5px solid #e1ffe7" }}
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
            style={{ width: "100%", padding: "8px 10px", margin: "8px 0 14px 0", borderRadius: 8, fontSize: "1.1em", border: "1.5px solid #e1ffe7" }}
          />
          {error && <p style={{ color: "red" }}>{error}</p>}
          <button className="primary-btn" type="submit" style={{ width: "100%" }}>
            {isSigningUp ? "Sign Up" : "Login"}
          </button>
        </form>
        <button
          onClick={() => setIsSigningUp(!isSigningUp)}
          style={{ background: "none", border: "none", color: "#365f91", cursor: "pointer", marginTop: 10, textDecoration: "underline" }}
        >
          {isSigningUp ? "Already have an account? Login" : "Need an account? Sign Up"}
        </button>
      </div>
    </div>
  );
}

export default EmailAuth;