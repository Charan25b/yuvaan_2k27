"use client";
import {useState} from "react";
import Link from "next/link";
import {FESTIVAL_DATES,FESTIVAL_CAMPUS} from "@/lib/data/festivalData";
import s from "./worlds.module.css";
import {ArchivePhoto} from "./archive";
export default function Encore(){
 const [open,setOpen]=useState(false);
 return <section className={s.encore} data-open={open}><div className={s.stageTruss} aria-hidden="true"/><div className={s.stageFloor}/><div className={s.stageLights} aria-hidden="true"><i/><i/><i/><i/></div><div className={s.stageCurtain} aria-hidden="true"/><div className={s.stageCurtainRight} aria-hidden="true"/><div className={s.encoreCopy}>{open?<><span>THE RETURN / COMIC-CON</span><ArchivePhoto id="day2Concert" className={s.encorePhoto}/><h1>YUVAAN<br/>2027</h1><p>Different sounds. Different stories. One stage.</p><p>{FESTIVAL_DATES} · {FESTIVAL_CAMPUS}</p><nav><Link href="/events">Explore events ↗</Link><Link href="/schedule">Schedule ↗</Link></nav></>:<><span>ALL-ACCESS PASS</span><h1>The encore.</h1><button onClick={()=>setOpen(true)}>Step onto the stage →</button></>}<small>Illustrative stage concept</small></div></section>
}
