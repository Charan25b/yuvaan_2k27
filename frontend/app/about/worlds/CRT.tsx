"use client";
import {useState} from "react";
import Link from "next/link";
import {Evidence,sources} from "./evidence";
import s from "./worlds.module.css";
import {ArchivePhoto} from "./archive";
const channels=[
 ["Cinema","Culture on screen","Indian film brings together music, dance, performance and visual storytelling.",null],
 ["Rhythm","Dance & music","Yuvaan 2023 featured dance and music. The institute’s photographic record includes cultural performances.",sources.photos],
 ["Northeast","Sunrise in Assam","The 2023 edition celebrated the cultural diversity of Northeast India, with cultural artists from Sualkuchi.",sources.sunrise],
 ["Rewind","2023 archive","View the official institute’s festival record and historical photographs.",sources.photos],
 ["Yuvaan TV","The next chapter","The planned 2027 Comic-Con themed edition marks Yuvaan’s return.",null]
] as const;
export default function CRT(){
 const [channel,setChannel]=useState(0);const c=channels[channel];
 return <section className={s.crtWorld}><div className={s.crtBody}><div className={s.crtGlass}><article className={s.crtProgramme} key={channel}><span>CH {String(channel+1).padStart(2,"0")} / {c[0]}</span><h1>{c[1]}</h1><p>{c[2]}</p>{(channel===1||channel===2||channel===3)&&<ArchivePhoto id={channel===1?"day2DanceSolo":channel===2?"regionalDance":"archive23StageBanner"} className={s.crtPhoto}/>}{c[3]&&<Evidence href={c[3]}/>}
 {channel===3&&<Evidence href="https://www.youtube.com/watch?v=DMswLGK7JXE">2023 teaser source</Evidence>}{channel===4&&<Link href="/events">Explore events ↗</Link>}</article></div><div className={s.crtSide}><div className={s.crtGrille}/><span>YUVAAN TV</span><button aria-label="Previous channel" onClick={()=>setChannel((channel+4)%5)}>CH −</button><button aria-label="Next channel" onClick={()=>setChannel((channel+1)%5)}>CH +</button><i/></div></div><nav className={s.remote} aria-label="TV remote">{channels.map(([name],i)=><button key={name} aria-pressed={i===channel} onClick={()=>setChannel(i)}><b>0{i+1}</b>{name}</button>)}</nav></section>
}
