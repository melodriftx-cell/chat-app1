import React, { useState } from "react";
import api from "../api";

export default function ForgotPassword(){
  const [identifier, setId] = useState("");

  const submit = async () => {
    try {
      const res = await api.post("/api/auth/request-reset", { emailOrUsername: identifier });
      alert(res.data.message + (res.data.resetLink ? `\n\nDev reset link:\n${res.data.resetLink}` : ""));
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    }
  };

  return (
    <div className="auth">
      <h2>Reset Password</h2>
      <input placeholder="Email or username" value={identifier} onChange={e=>setId(e.target.value)} />
      <button onClick={submit}>Request reset</button>
    </div>
  );
}
