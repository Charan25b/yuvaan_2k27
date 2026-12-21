"use client";
import {useState} from "react";
import {Evidence,sources} from "./evidence";
import s from "./worlds.module.css";
import {ArchivePhoto} from "./archive";
const scenes=[["After dark","Cultural pronites","Sunrise in 2023 included cultural evening programmes alongside its daytime events."],["The dance floor","DJ sets","A 2025 archive photograph captures a performer operating DJ equipment. The 2023 annual report separately confirms DJ Bickx’s performance."],["Audience","After dark / 2025","Day two photographs capture the audience gathered under stage lighting."]];
export default function Chase(){
 const [active,setActive]=useState(0);
 return <section className={s.chase}><div className={s.windowImage} role="img" aria-label="Atmospheric photograph of rain on glass with distant city lights"/><div className={s.windowFrame}/><header><span>CHASE ATLANTIC / 2017</span><h1>Yuvaan<br/> after dark.</h1></header><div className={s.nightWindows}>{scenes.map(([label],i)=><button key={label} aria-pressed={active===i} onClick={()=>setActive(i)}>{label}</button>)}</div><article className={s.nightFocus}><span>AFTER DARK / ARCHIVE</span><h2>{scenes[active][1]}</h2><p>{scenes[active][2]}</p><ArchivePhoto id={active===0?"archive23RedCrowd":active===1?"day2Dj":"day2Crowd"} className={s.nightPrint}/><Evidence href={sources.sunrise}/><small>Atmospheric background: Milada Vigerova, Pexels.</small></article></section>
}
