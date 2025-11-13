import React, { useState } from "react";
import { useAuth } from "./AuthContext";
import { updateProfile } from "firebase/auth";

function ProfilePage({ onClose, streak, user, setGuest }) {
  const { user: firebaseUser } = useAuth();
  const [name, setName] = useState(user?.displayName || "");
  const [msg, setMsg] = useState("");

  const save = async () => {
    if (user?.uid === "guest_user") {
      setGuest(g => ({ ...g, displayName: name }));
      setMsg("Name updated for this session!");
      setTimeout(onClose, 800);
      return;
    }
    try {
      await updateProfile(firebaseUser, { displayName: name });
      await firebaseUser.reload();
      setMsg("Name updated!");
      setTimeout(onClose, 1000);
    } catch (e) {
      setMsg("Failed to update name.");
    }
  };

  return (
    <div className="modal-bg">
      <div className="modal">
        <button className="close-btn" onClick={onClose}>&times;</button>
        <h2 style={{marginTop:0}}>Your Profile</h2>
        <label htmlFor="name" style={{fontWeight:600}}>Display Name:</label>
        <input
          id="name"
          value={name}
          onChange={e => setName(e.target.value)}
          style={{width:"100%", padding:"8px 10px", margin:"8px 0 14px 0", borderRadius:8, fontSize:"1.1em", border:"1.5px solid #e1ffe7"}}
        />
        <button className="primary-btn" onClick={save} style={{width:"100%"}}>Save</button>
        <div style={{marginTop:22, fontSize:"1.15em", textAlign:"center"}}>
          <span style={{fontSize:"1.4em",marginRight:6}}>🔥</span>
          <b>Streak: {streak} day{streak>1?"s":""}</b>
        </div>
        {user?.uid === "guest_user" && (
          <div style={{marginTop:12, color:"#b4ad22", fontSize:"1em", textAlign:"center"}}>
            As a guest, your name and progress are saved only for this session.
          </div>
        )}
        {msg && <div style={{color:"#3ddc91",marginTop:16}}>{msg}</div>}
      </div>
    </div>
  );
}
export default ProfilePage;