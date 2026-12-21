"use client";
import {useState} from "react";
import Link from "next/link";
import {Evidence,sources} from "./evidence";
import s from "./worlds.module.css";
import {ArchivePhoto} from "./archive";
const categories=[
 ["Music","Singing & chorus","2016 · Singing and chorus were part of the cultural programme.",sources.early],
 ["Dance","Group dance","2016 · Group dance was included in the February cultural competitions.",sources.early],
 ["Art","Face painting","2023 · Fine Arts Club held face painting on 4 March and comic strip/manga making on 5 March.",sources.arts],
 ["Literature","Writing & debate","2016 · Short story writing and extempore. 2023 · Debate was among the festival activities.",sources.sunrise],
 ["Quiz / MUN","Model United Nations","2023 · The Literary Club organised IIITG’s first MUN during Sunrise.",sources.sunrise],
 ["Gaming","LAN gaming","2016 · Counter-Strike: Source and Call of Duty: Modern Warfare 4 were listed in the sports and gaming programme.",sources.early],
];
export default function AM(){
 const [active,setActive]=useState(0);
 const points=Array.from({length:430},(_,i)=>{const x=i/429*1000;const group=Math.min(5,Math.floor(x/166.67));const local=(x%166.67)/166.67;const envelope=Math.sin(local*Math.PI)*(group===active?69:25+group*4);return [x,95+Math.sin(i*.67)*envelope].join(",")}).join(" ");
 return <section className={s.am}><header><span>AM / COMPETITIONS</span><h1>Find your frequency.</h1><p>More than 20 competitions were reported at Sunrise in 2023.</p></header><div className={s.signal}><svg viewBox="0 0 1000 190" aria-hidden="true"><polyline points={points} stroke="currentColor" strokeWidth="2" fill="none"/></svg><nav aria-label="Competition categories">{categories.map(([name],i)=><button key={name} aria-pressed={active===i} onClick={()=>setActive(i)}>{name}</button>)}</nav></div><article className={s.signalDetail} key={active}><span>{String(active+1).padStart(2,"0")} / 06</span>{active!==5&&<ArchivePhoto id={active===0?"day1Band":active===1?"day2DanceLeap":active===2?"archive23Craft":active===3?"archive23MunSpeaker":"archive23MunDelegates"} className={s.signalPrint}/>}<div><h2>{categories[active][1]}</h2><p>{categories[active][2]}</p><Evidence href={categories[active][3]}/></div><Link href="/events">Current events ↗</Link></article></section>
}
