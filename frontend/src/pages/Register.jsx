import React, { useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";

export default function Register(){
  const [username,setUsername] = useState("");
  const [email,setEmail] = useState("");
  const [pwd,setPwd] = useState("");
  const [nickname,setNickname] = useState("");
  const nav = useNavigate();

  const submit = async () => {
    try {
      const res = await api.post("/api/auth/register", { username, email, password: pwd, nickname });
      alert(res.data.message);
      nav("/");
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    }
  };

  return (
    <div className="auth">
      <h2>Register</h2>
      <input placeholder="Username" value={username} onChange={e=>setUsername(e.target.value)} />
      <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input placeholder="Password" type="password" value={pwd} onChange={e=>setPwd(e.target.value)} />
      <input placeholder="Nickname (optional)" value={nickname} onChange={e=>setNickname(e.target.value)} />
      <button onClick={submit}>Register</button>
      <p><a href="/">Login</a></p>
    </div>
  );
}
