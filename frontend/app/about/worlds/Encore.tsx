"use client";
import {usePage,useSay} from "@/components/content/ContentProvider";
import {useState} from "react";
import Link from "next/link";
import {Shot} from "./archive";
import {Credits} from "./kit";
import {calm,gsap,useStage} from "../motion";
import s from "./encore.module.css";

export default function Encore(){
  const say=useSay();
  const [open,setOpen]=useState(false);
  const site=usePage("site");
  const root=useStage(s,Number(open),({first,from,chars,lines})=>{
    if(!open){from(".entrance button",{y:-420,rotation:14,duration:1.3},.1);return;}
    if(first)return;
    from(".cloth",{rotation:-5,transformOrigin:"50% -80%",duration:1.5},1.05);
    chars(".date",1);lines(".programme>p:not(.date)",1.1);
    from(".programme nav a",{y:30,autoAlpha:0,stagger:.1},1.25);
  });
  const enter=()=>{
    const pass=root.current?.querySelector(`.${s.entrance} button`);
    if(!pass||calm()){setOpen(true);return;}
    gsap.timeline({onComplete:()=>setOpen(true)}).to(pass,{y:14,duration:.16,ease:"power2.out"}).to(pass,{y:-window.innerHeight,rotation:-12,duration:.55,ease:"power3.in"});
  };
  return <section ref={root} className={s.world} data-open={open}>
    <Shot id="concertWide" caption={false} eager sizes="(max-width: 800px) 180vw, 100vw" className={s.stagePhoto}/>
    <div className={s.haze} aria-hidden="true"/>
    <div className={s.banner} inert={!open}>
      <svg className={s.ropes} viewBox="0 0 600 80" preserveAspectRatio="none" aria-hidden="true"><path d="M40 80V0M560 80V0" stroke="#0d0b10" strokeWidth="4"/></svg>
      <div className={s.cloth}><h1><span>Yuvaan</span><b>{site.year}</b></h1></div>
    </div>
    <article className={s.programme} inert={!open}>
      <p className={s.date}>{site.dates}<br/>{site.campus}</p>
      <p>{say("There was no main festival in 2026. Yuvaan is planned to return with a Comic-Con theme.")}</p>
      <nav aria-label="Yuvaan 2027"><Link href="/events">{say("Explore events")}</Link><Link href="/schedule">{say("See the schedule")}</Link></nav>
    </article>
    <p className={s.caption}>{say("Stage photo: Yuvaan, 2 March 2025")}</p>
    <div className={s.curtainLeft} aria-hidden="true"/><div className={s.curtainRight} aria-hidden="true"/>
    {!open&&<div className={s.entrance}><button onClick={enter}><span>{say("All-access pass")}</span><strong>{say("Go on stage")}</strong><i aria-hidden="true"/></button></div>}
    {open&&<Credits photos={["concertWide"]} notes={["The photograph is from Yuvaan 2025, not a preview of the 2027 stage. Curtain fabric: Poly Haven, CC0. Banner: original."]}/>}
  </section>;
}
