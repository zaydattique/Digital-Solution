"use client";
import {useState} from "react";
export function PasswordInput(){
 const [visible,setVisible]=useState(false);
 return <div className="hx-admin-password"><input id="admin-pass" type={visible?"text":"password"} name="password" required maxLength={256} autoComplete="current-password"/><button type="button" aria-label={visible?"Hide password":"Show password"} aria-controls="admin-pass" onClick={()=>setVisible(value=>!value)}>{visible?"Hide":"Show"}</button></div>;
}
