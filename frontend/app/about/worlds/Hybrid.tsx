"use client";
import {useState} from "react";
import Link from "next/link";
import {Evidence,sources} from "./evidence";
import s from "./worlds.module.css";
import {ArchivePhoto} from "./archive";
const sheets=[
  {label:"Production",heading:"4–5 March 2023",copy:"Sunrise brought events, competitions, cultural pronites and workshops to the IIITG campus at Tech City, Bongora.",source:sources.sunrise},
  {label:"Club coordination",heading:"Student-led programming",copy:"The Literary Club conducted IIITG’s first Model United Nations at Yuvaan 2023. The Fine Arts Club organised face painting and a comic strip/manga competition.",source:sources.arts},
  {label:"Media",heading:"Documenting Sunrise",copy:"The institute records coverage by G Plus and PRAG NEWS. The media archive also preserves a view of the Sunrise stage being filmed.",source:sources.sunrise},
  {label:"Partnerships",heading:"2023 support",copy:"Oil India Ltd., State Bank of India and Assam Petrochemical Ltd. supported the 2023 festival. The Central Bureau of Communication brought cultural artists from Sualkuchi.",source:sources.sunrise},
  {label:"Technical sheet",heading:"Design & engineering",copy:"Explore the interactive room, real-time 3D models and the game experience in Discovery.",source:null}
];
export default function Hybrid(){
 const [active,setActive]=useState(0);const item=sheets[active];
 return <section className={s.hybrid}><header><span>HYBRID THEORY / CASSETTE A</span><h1>Behind<br/> the scenes</h1></header><div className={s.productionBoard}>
 <div className={s.productionPlan}><div className={s.planHeader}>YUVAAN / PRODUCTION ARCHIVE <span>2023</span></div><div className={s.schematic} aria-label="Illustrative programme planning diagram"><div>PERFORMANCES</div><div>COMPETITIONS</div><div>WORKSHOPS</div><div>STUDENT CLUBS</div><div>PARTNERS</div></div><small>Programme relationships · editorial diagram</small></div>
 <nav aria-label="Production documents" className={s.productionTabs}>{sheets.map((sheet,i)=><button key={sheet.label} aria-pressed={active===i} onClick={()=>setActive(i)}><span>0{i+1}</span>{sheet.label}</button>)}</nav>
 <article className={s.productionSheet} key={item.label}><span>{item.label}</span><ArchivePhoto id={active===0?"archive23Backstage":active===1?"archive23MunGroup":active===2?"archive23Recording":active===3?"award":"archive23StageConsole"} className={s.productionPhoto}/><h2>{item.heading}</h2><p>{item.copy}</p>{item.source?<Evidence href={item.source}/>:<Link href="/about#daft-punk">Open Discovery ↗</Link>}</article></div></section>
}
