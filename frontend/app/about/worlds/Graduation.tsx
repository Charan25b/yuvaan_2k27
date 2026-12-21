"use client";
import {useState} from "react";
import {Evidence,sources} from "./evidence";
import s from "./worlds.module.css";
import {ArchivePhoto} from "./archive";
import {FESTIVAL_DATES} from "@/lib/data/festivalData";
const years=[
 ["2016","The beginning","12–14 February · Singing, group dance, painting, stories and quizzes featured in the cultural programme.",sources.early],
 ["2017","Genesis","3–4 March · IIITG released its first yearbook, Genesis, at Yuvaan.",sources.yearbook],
 ["2018","A growing festival","16–18 March · The annual festival returned.",sources.y2018],
 ["2019","Campus celebration","8–10 March · The student community organised Yuvaan 2019.",sources.y2019],
 ["2020–22","Archive gap","Edition details for these years await primary records.",null],
 ["2023","Sunrise","4–5 March · More than ten events and twenty competitions, with over sixty participants from other institutions.",sources.sunrise],
 ["2024","Enchanted Carnival Escapade","The organiser’s public recap identifies the sixth edition as a three-day festival and records Elina Chauhan’s closing performance.",sources.recap24],
 ["2025","Yuvaan 2025","1–2 March · The organiser’s dated photographs show festival banners, live music, dance, awards and campus activities. The full programme awaits confirmation.",null],
 ["2026","A pause","The main festival did not take place, as confirmed by the organising team.",null],
 ["2027","The return",FESTIVAL_DATES+" · Comic-Con themed Yuvaan is planned at IIIT Guwahati.",null],
];
export default function Graduation(){
 const [index,setIndex]=useState(0);const item=years[index];
 return <section className={s.graduation}><div className={s.graduationSun}/><header><span>GRADUATION / LEGACY</span><h1>From the beginning.</h1></header><div className={s.terraceScene}><div className={s.terraces} style={{transform:`translateX(${-index*3}%)`}} aria-hidden="true">{Array.from({length:6},(_,i)=><div className={s.terrace} key={i} style={{left:`${i*22-8}%`,top:`${40+(i%3)*12}%`}}><i/><b/></div>)}</div><article className={s.milestone} key={index}><strong>{item[0]}</strong><h2>{item[1]}</h2>{(index===0||index===1||index===5||index===7)&&<ArchivePhoto id={index===0?"earlyStage":index===1?"yearbook":index===5?"group":"day1Banner"} className={s.milestonePrint}/>}<p>{item[2]}</p>{item[3]&&<Evidence href={item[3]}>{item[0]==="2024"?"Organiser recap":"Institute archive"}</Evidence>}</article></div><nav className={s.yearNav} aria-label="Years"><button aria-label="Previous year" disabled={!index} onClick={()=>setIndex(index-1)}>←</button>{years.map(([year],i)=><button key={year} aria-pressed={index===i} onClick={()=>setIndex(i)}>{year}</button>)}<button aria-label="Next year" disabled={index===years.length-1} onClick={()=>setIndex(index+1)}>→</button></nav></section>
}
