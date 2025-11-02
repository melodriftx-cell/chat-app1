import React, { useEffect, useState } from "react";
import api from "../api";
import { useParams } from "react-router-dom";

export default function UserProfile(){
  const { username } = useParams();
  const [profile,setProfile] = useState(null);

  useEffect(()=>{
    api.get(`/api/users/${username}`).then(r=> setProfile(r.data)).catch(()=> setProfile(null));
  },[username]);

  if(!profile) return <div style={{padding:20}}>Loading...</div>;
  return (
    <div style={{padding:20}}>
      <h2>{profile.username}</h2>
      <h4>{profile.nickname}</h4>
      {profile.avatar && <img src={api.defaults.baseURL + profile.avatar} alt="avatar" style={{width:120}} />}
      <p>{profile.bio}</p>
      <a href="/chat">Back to chat</a>
    </div>
  );
}
