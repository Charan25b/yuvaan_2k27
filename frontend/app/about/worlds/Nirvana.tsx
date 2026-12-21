"use client";
import {useState} from "react";
import {Evidence,sources} from "./evidence";
import s from "./worlds.module.css";
import {ArchivePhoto} from "./archive";
const setlist=[
 ["Solo","Singing","The first documented Yuvaan cultural programme included a singing competition from 12–14 February 2016."],
 ["Ensemble","Chorus & group dance","Chorus and group dance were part of the 2016 cultural competitions."],
 ["Theatre","Mono act","The 2016 report lists mono act as a competitive event."],
 ["Spoken word","Short stories & extempore","Short story writing and extempore were included in the 2016 programme."],
];
export default function Nirvana(){
 const [active,setActive]=useState(0);
 return <section className={s.nirvana}><div className={s.garage}><div className={s.acousticPanels}/><div className={s.amp}><button onClick={()=>setActive(active===1?0:1)} aria-label="Switch between solo and group performance">AMP <b>●</b></button><div/></div><button className={s.microphone} onClick={()=>setActive(0)} aria-label="Select solo singing"><i/><b/></button><div className={s.carpet}/></div><header><span>IN UTERO / SIDE A</span><h1>Student<br/> <em>expression.</em></h1></header><ArchivePhoto id={active===0?"day1Guitar":active===1?"day2GroupDance":active===2?"day1Solo":"day1Keys"} className={s.garagePrint}/><div className={s.setlist}><h2>Setlist / 2016</h2>{setlist.map(([label],i)=><button key={label} aria-pressed={active===i} onClick={()=>setActive(i)}>{String(i+1).padStart(2,"0")} <span>{label}</span></button>)}</div><article className={s.gigNote} key={active}><h2>{setlist[active][1]}</h2><p>{setlist[active][2]}</p><Evidence href={sources.early}/></article></section>
}
