"use client";
import {useSay} from "@/components/content/ContentProvider";
import {useState,type ReactNode} from "react";
import {scrawl,typewriter} from "./fonts";
import {Shot,type ArchiveId} from "./archive";
import {Credits,Piece} from "./kit";
import {useStage} from "../motion";
import s from "./guts.module.css";

const photos:ArchiveId[]=["speaker","day1Solo","day2Masks","danceKick","vocalScreen","host","day1CreativeWork","panels","archive23Craft"];
function Cutout({text,as:Tag="h2"}:{text:string;as?:"h1"|"h2"}){
  return <Tag className={s.cutout} aria-label={text}>{text.split(" ").map((word,w)=><span key={w} aria-hidden="true">{word.split("").map((letter,i)=><i key={i} data-v={(i*3+w*2+text.length)%7}>{letter}</i>)}</span>)}</Tag>;
}
const Pin=({className}:{className?:string})=><svg className={className} viewBox="0 0 150 44" aria-hidden="true"><path d="M20 22c-14-2-14-18 0-18h104M20 22c10 2 12 12 2 14-12 2-18-8-12-14M22 36 128 30" fill="none" stroke="#5e5e68" strokeWidth="5" strokeLinecap="round"/><path d="M20 21c-12-2-12-16 0-16h104" fill="none" stroke="#e8e8ef" strokeWidth="2"/><path d="M118 0c20-2 28 8 28 18s-8 18-24 17c-8-8-10-24-4-35Z" fill="#b9bac6" stroke="#5e5e68" strokeWidth="2"/></svg>;
function Note({label,children,className}:{label:string;children:ReactNode;className?:string}){
  const [open,setOpen]=useState(false);
  return <button className={`${s.note} ${className??""}`} data-open={open} aria-expanded={open} onClick={()=>setOpen(!open)}><b className={scrawl.className}>{label}</b><span className={typewriter.className} hidden={!open}>{children}</span></button>;
}
const pages=["Stories","Mono act","Extempore","Paint"];
function Spread({page}:{page:number}){
  const say=useSay();
  if(page===0)return <>
    <div className={`${s.page} ${s.lined}`}><Cutout text={say("write it down")} as="h1"/><p className={s.body}>{say("Short story writing was a contest at the first documented Yuvaan, 12 to 14 February 2016. A room, a prompt, a clock.")}</p><Piece src="star-1" className={s.starA}/><Note label={say("open me")} className={s.noteA}>{say("None of those 2016 stories have surfaced. If one of them is yours, the team would love to put it on this page.")}</Note></div>
    <div className={`${s.page} ${s.lilac}`}><div className={`${s.mount} ${s.mountTall}`}><Shot id="speaker" position="55% 50%"/><Piece src="tape-black" className={s.tapeA}/></div><Pin className={s.pin}/><p className={`${s.doodle} ${scrawl.className}`} aria-hidden="true">{say("say it out loud")}</p><Piece src="star-2" className={s.starB}/></div>
  </>;
  if(page===1)return <>
    <div className={`${s.page} ${s.black}`}><div className={`${s.mount} ${s.mountWide}`}><Shot id="day2Masks"/><Piece src="tape-lilac" className={s.tapeA}/></div><Piece src="star-1" className={s.starC}/><p className={`${s.doodle} ${s.doodleLight} ${scrawl.className}`} aria-hidden="true">{say("who, me?")}</p></div>
    <div className={`${s.page} ${s.lined}`}><Cutout text={say("be somebody else")}/><p className={s.body}>{say("Mono act: one person, every part. It was on the 2016 competition list. The masks are from 2025, when a whole group went on stage without faces.")}</p><div className={`${s.mount} ${s.mountSmall}`}><Shot id="danceKick"/><Piece src="tape-cream" className={s.tapeA}/></div></div>
  </>;
  if(page===2)return <>
    <div className={`${s.page} ${s.lilac}`}><Cutout text={say("no script")}/><div className={`${s.mount} ${s.mountWide} ${s.tilt}`}><Shot id="vocalScreen"/><Piece src="tape-black" className={s.tapeA}/></div><Piece src="star-2" className={s.starA}/></div>
    <div className={`${s.page} ${s.lined}`}><p className={`${s.body} ${s.big}`}>{say("Extempore, 2016. They give you a topic. You start talking.")}</p><Note label={say("pick a topic")} className={s.noteB}>{say("“Something you changed your mind about.” You have a minute. Go.")}</Note><div className={`${s.mount} ${s.mountSmall}`}><Shot id="host"/><Pin className={s.pinSmall}/></div></div>
  </>;
  return <>
    <div className={`${s.page} ${s.lined}`}><Cutout text={say("make a mess")}/><p className={s.body}>{say("Painting and poster contests go back to 2016. In 2023 the Fine Arts Club added face painting, comics and manga.")}</p><div className={`${s.mount} ${s.mountWide}`}><Shot id="day1CreativeWork"/><Piece src="tape-lilac" className={s.tapeA}/></div></div>
    <div className={`${s.page} ${s.black}`}><div className={`${s.mount} ${s.mountPortrait}`}><Shot id="panels"/><Piece src="tape-cream" className={s.tapeA}/></div><div className={`${s.mount} ${s.mountCorner}`}><Shot id="archive23Craft"/></div><Piece src="star-1" className={s.starB}/></div>
  </>;
}
export default function Guts(){
  const say=useSay();
  const [page,setPage]=useState(0);
  const root=useStage(s,page,({first,dir,from,lines})=>{
    const at=first?.25:0;
    from(".spread",{rotationY:dir>0?52:-52,xPercent:7*dir,transformPerspective:1900,transformOrigin:dir>0?"0% 50%":"100% 50%",autoAlpha:0,duration:.85},at);
    from(".cutout i",{y:-46,rotation:"random(-70,70)",scale:1.6,autoAlpha:0,duration:.42,stagger:.028,ease:"power4.in"},at+.25);
    lines(".body",at+.45);
    from(".mount",{y:70,rotation:9*dir,scale:1.12,autoAlpha:0,duration:.8,stagger:.1},at+.35);
    from(".tapeA",{scaleX:0,duration:.35,stagger:.1,ease:"power3.inOut"},at+.85);
    from(".starA,.starB,.starC",{scale:0,rotation:-160,duration:.9},at+.7);
    from(".pin,.pinSmall",{x:50,autoAlpha:0,duration:.6},at+.8);
    from(".note",{scale:.7,rotation:-10,autoAlpha:0,duration:.6},at+.75);
    from(".doodle",{clipPath:"inset(0% 100% 0% 0%)",duration:.7,ease:"power2.inOut"},at+.7);
    if(first){from(".checks",{xPercent:-50,duration:1.3,ease:"expo.out"},0);from(".scrap,.deskStar",{scale:.4,rotation:60,autoAlpha:0,stagger:.12,duration:1.1},.1);from(".flags button",{xPercent:-70,autoAlpha:0,stagger:.07},.8);}
  },{".spread":"under"});
  return <section ref={root} className={s.world}>
    <div className={s.desk} aria-hidden="true"><i className={s.checks}/><Piece src="torn-lilac" className={s.scrap}/><Piece src="star-2" className={s.deskStar}/></div>
    <div className={s.stage}>
      <div className={s.book}>
        <div className={s.spread} key={page} data-page={page}><Spread page={page}/></div>
        <nav className={s.flags} aria-label="Scrapbook pages">{pages.map((name,i)=><button key={name} className={scrawl.className} aria-pressed={i===page} onClick={()=>setPage(i)}>{say(name)}</button>)}</nav>
      </div>
      <div className={s.turn}><button onClick={()=>setPage(page-1)} disabled={!page}>← Back</button><button onClick={()=>setPage(page+1)} disabled={page===pages.length-1}>Turn the page →</button></div>
    </div>
    <Credits photos={photos} facts={["early","arts"]} notes={["Paper, tape and foil stars built from ambientCG scans, CC0. Lettering and safety pins: original."]}/>
  </section>;
}
