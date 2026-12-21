"use client";
import {useState} from "react";
import {Evidence,sources} from "./evidence";
import s from "./worlds.module.css";
import {ArchivePhoto} from "./archive";
const entries=[["Short stories","12–14 February 2016","Short story writing featured in the cultural competitions at Yuvaan’s documented beginning."],["Mono act","12–14 February 2016","Solo theatre was represented through a mono act competition."],["Extempore","12–14 February 2016","The programme included extempore expression."],["Poster & painting","12–14 February 2016","Painting and poster competitions offered visual forms of expression."]];
export default function Guts(){
 const [page,setPage]=useState(0);
 return <section className={s.guts}><header><span>GUTS / INDIVIDUAL EXPRESSION</span><h1>Make it<br/> <em>your own.</em></h1></header><div className={s.zine}><div className={s.zineBinding}/><aside className={s.zineIndex}><h2>Collected pages</h2>{entries.map(([label],i)=><button key={label} aria-pressed={i===page} onClick={()=>setPage(i)}>{label}</button>)}</aside><article className={s.zinePage} key={page}><span>{entries[page][1]}</span><h2>{entries[page][0]}</h2><p>{entries[page][2]}</p><Evidence href={sources.early}/><ArchivePhoto id={page===3?"day1CreativeWork":page===1?"day2Masks":page===2?"archive23MunSpeaker":"day1Solo"} className={s.zinePhoto}/><small>Author-approved student work and personal reflections pending.</small><footer><button onClick={()=>setPage(page-1)} disabled={!page}>←</button><span>{page+1} / {entries.length}</span><button onClick={()=>setPage(page+1)} disabled={page===entries.length-1}>→</button></footer></article></div></section>
}
