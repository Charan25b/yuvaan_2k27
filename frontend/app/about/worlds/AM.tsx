"use client";
import {useCopy,useSay} from "@/components/content/ContentProvider";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {grotesk} from "./fonts";
import {Shot,type ArchiveId} from "./archive";
import {Credits} from "./kit";
import {calm,useStage} from "../motion";
import s from "./am.module.css";

const categoriesCopy:{name:string;title:string;text:string;photo?:ArchiveId;position?:string}[]=[
  {name:"Music",title:"Singing, solo and in chorus",text:"Both were contested at the first documented Yuvaan, 12–14 February 2016. Nine years on, bands and soloists still open the stage.",photo:"day1Band"},
  {name:"Dance",title:"Group dance",text:"On the 2016 competition list and still filling the stage in 2025, from solo sets to full crews.",photo:"day2DanceLeap",position:"62% 50%"},
  {name:"Art",title:"Paint, paper, panels",text:"The Fine Arts Club ran face painting on 4 March 2023 and a comic strip and manga contest the day after.",photo:"archive23Craft"},
  {name:"Literature",title:"Stories, debate, extempore",text:"Short story writing and extempore featured in 2016. Debate joined the programme at Sunrise 2023.",photo:"speaker"},
  {name:"Quiz & MUN",title:"The first IIITG MUN",text:"The Literary Club organised it during Sunrise 2023. Quizzes go back to 2016.",photo:"archive23MunDelegates"},
  {name:"Gaming",title:"LAN gaming",text:"Counter-Strike: Source and Call of Duty 4 were both on the 2016 schedule. No photograph of those LAN rooms has turned up yet."},
];
const rest=(group:number,active:number)=>group===active?112:26+((group*7)%4)*5;
const wave=(peaks:number[])=>Array.from({length:900},(_,i)=>{
  const x=i/899*1200;
  const group=Math.min(5,Math.floor(x/200));
  const local=(x%200)/200;
  const height=Math.pow(Math.sin(local*Math.PI),1.25)*peaks[group];
  return `${x.toFixed(1)},${(120+Math.sin(i*.42)*height).toFixed(1)}`;
}).join(" ");

export default function AM(){
  const say=useSay();
  const categories=useCopy(categoriesCopy);
  const [active,setActive]=useState(0);
  const item=categories[active];
  const peaks=useRef(categories.map(()=>0));
  const still=useRef<SVGPolylineElement>(null);
  useEffect(()=>{if(calm()){peaks.current=categories.map((_,i)=>rest(i,active));still.current?.setAttribute("points",wave(peaks.current));}},[active,categories]);
  const root=useStage(s,active,({tl,first,dir,q,wipe,lines,chars,from})=>{
    const line=q(".wave polyline")[0];
    const start=[...peaks.current],sweep={k:0};
    tl.to(sweep,{k:1,duration:first?1.5:.8,ease:first?"expo.out":"power3.inOut",onUpdate:()=>{
      if(!sweep.k)return;
      peaks.current=start.map((height,i)=>height+(rest(i,active)-height)*sweep.k);
      line.setAttribute("points",wave(peaks.current));
    }},0);
    const at=first?.15:.1;
    wipe(".picture",at,{from:dir>0?"left":"right",duration:1,ease:"power3.inOut"});
    from(".picture img,.noPhoto",{scale:1.22,xPercent:-6*dir,duration:1.4},at);
    lines(".copy h2",at+.4);lines(".copy p",at+.5);
    if(first){chars(".title",.2);from(".wave button",{y:26,autoAlpha:0,stagger:.06},.4);from(".aside",{autoAlpha:0,y:12},.9);}
  },{".picture":"under",".copy":"leave"});
  return <section ref={root} className={`${s.world} ${grotesk.className}`}>
    <div className={s.stage} style={{"--slot":active} as React.CSSProperties}>
      <div className={s.picture} key={`p${active}`}>
        {item.photo?<Shot id={item.photo} position={item.position} eager sizes="(max-width: 800px) 100vw, 58vw"/>:<div className={s.noPhoto} aria-hidden="true">2016</div>}
      </div>
      <h1 className={s.title}>{say("Find your frequency")}</h1>
      <div className={s.wave}>
        <svg viewBox="0 0 1200 240" preserveAspectRatio="none" aria-hidden="true"><polyline ref={still} fill="none" stroke="#fff" strokeWidth="3.4" vectorEffect="non-scaling-stroke"/></svg>
        <nav data-rise="each" aria-label="Competition categories">{categories.map(({name},i)=><button key={name} aria-pressed={active===i} onClick={()=>setActive(i)}><span>{name}</span></button>)}</nav>
      </div>
      <article data-rise className={s.copy} key={`c${active}`} aria-live="polite"><h2>{item.title}</h2><p>{item.text}</p></article>
      <p className={s.aside}>{say("More than 20 competitions were reported at Sunrise in 2023.")} <Link href="/events">{say("See the 2027 events")}</Link></p>
    </div>
    <Credits photos={categories.flatMap(c=>c.photo?[c.photo]:[])} facts={["early","sunrise","arts"]}/>
  </section>;
}
