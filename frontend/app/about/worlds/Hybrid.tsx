"use client";
import {useCopy,useSay} from "@/components/content/ContentProvider";
import {useState} from "react";
import {scrawl,stencil,typewriter} from "./fonts";
import {Shot,usePhotos,type ArchiveId} from "./archive";
import {Credits,Piece} from "./kit";
import {useStage} from "../motion";
import s from "./hybrid.module.css";

const sheetsCopy:{tab:string;title:string;text:string;photo:ArchiveId;note:string}[]=[
  {tab:"Wings",title:"From the wings",text:"Two days in March 2023: competitions through the afternoon, workshops in the lecture halls, a stage running into the night at Tech City, Bongora. This is the side of it the audience never faced.",photo:"archive23Backstage",note:"stage left"},
  {tab:"Clubs",title:"The clubs ran it",text:"The Literary Club put together IIITG’s first Model United Nations. Fine Arts took face painting on the 4th and a comic and manga contest on the 5th. Student clubs, their own programmes, one festival.",photo:"archive23MunGroup",note:"first ever MUN"},
  {tab:"Sound",title:"Before the first set",text:"Every act needs a console, a line check and someone standing by it. The desk on the Sunrise stage, photographed on 4 March 2023.",photo:"archive23StageConsole",note:"levels!!"},
  {tab:"Media",title:"Somebody has to film it",text:"A phone on a gimbal, framed on the Sunrise stage. G Plus and Prag News covered the festival too, according to the institute’s annual report.",photo:"archive23Recording",note:"still rolling"},
  {tab:"Partners",title:"Names on the backdrop",text:"Oil India, State Bank of India and Assam Petrochemicals supported the 2023 festival. The Central Bureau of Communication brought cultural artists from Sualkuchi.",photo:"archive23StageBanner",note:"thank you"},
];
function Wing({className}:{className:string}){
  return <svg className={className} viewBox="0 0 420 240" aria-hidden="true"><g fill="none" stroke="#17130f" strokeLinecap="round">
    <path strokeWidth="5" d="M8 212C70 90 190 10 330 14c70 2 92 34 60 74C340 148 190 200 8 212Z"/>
    <path strokeWidth="2.6" d="M8 212C120 140 220 70 372 40M8 212C130 170 250 130 396 80M8 212C80 130 160 60 270 22M92 128l58 34M138 88l70 52M188 54l76 58M240 32l72 58M296 18l62 50M150 162l-10 30M208 140l-4 40M264 112l4 42M312 90l14 34"/>
  </g></svg>;
}
export default function Hybrid(){
  const say=useSay();
  const sheets=useCopy(sheetsCopy);
  const archive=usePhotos();
  const [active,setActive]=useState(0);
  const item=sheets[active];
  const root=useStage(s,active,({tl,first,dir,q,from,wipe,lines,chars})=>{
    const at=first?.35:0;
    from(".print",{x:120*dir,y:-60,rotation:9*dir,scale:1.16,autoAlpha:0,duration:.42,ease:"power3.in"},at);
    tl.fromTo(q(".print"),{scale:.985},{scale:1,duration:.4,ease:"power2.out",clearProps:"transform"},at+.42);
    from(".tapeA,.tapeB",{scaleX:0,transformOrigin:"0% 50%",duration:.45,stagger:.12,ease:"power3.inOut"},at+.5);
    wipe(".sheet",at+.3,{from:"top",duration:.7,ease:"power4.inOut"});
    lines(".sheet h2",at+.55,{duration:.6});lines(".sheet p",at+.6,{duration:.6});
    chars(".scribble",at+.7,{yPercent:0,autoAlpha:0,duration:.05,stagger:.03,ease:"none"});
    if(first){
      from(".title span",{yPercent:60,rotation:-8,autoAlpha:0,scale:1.4,duration:.55,stagger:.1,ease:"power4.in"},0);
      from(".wingA,.wingB",{scale:.7,autoAlpha:0,duration:1.4,stagger:.12},.1);
      from(".smear,.smearRed",{scaleX:0,transformOrigin:"0% 50%",duration:.9,ease:"power3.inOut"},.1);
      from(".scraps button",{y:90,rotation:14,autoAlpha:0,stagger:.06},.6);
    }
  },{".focus":"fling"});
  return <section ref={root} className={`${s.world} ${typewriter.className}`}>
    <div className={s.wall} aria-hidden="true"><Wing className={s.wingA}/><Wing className={s.wingB}/><Piece src="smear-black" className={s.smear}/><Piece src="smear-red" className={s.smearRed}/><i className={s.toner}/></div>
    <div className={s.stage}>
      <h1 className={`${s.title} ${stencil.className}`}>{say("Behind the scenes").split(" ").map(word=><span key={word}>{word}</span>)}</h1>
      <article className={s.focus} key={active} aria-live="polite">
        <div className={s.print}><Shot id={item.photo} caption={false} eager sizes="(max-width: 800px) 92vw, 46vw"/><Piece src="tape-black" className={s.tapeA}/><Piece src="tape-red" className={s.tapeB}/></div>
        <p className={`${s.scribble} ${scrawl.className}`} aria-hidden="true">{item.note}</p>
        <div className={s.sheet}><h2 className={stencil.className}>{item.title}</h2><p>{item.text}</p><small>Photo: {archive[item.photo].when}</small></div>
      </article>
      <nav data-rise="each" className={s.scraps} aria-label="Production wall">{sheets.map((sheet,i)=><button key={sheet.tab} data-i={i} aria-pressed={active===i} onClick={()=>setActive(i)}><Shot id={sheet.photo} caption={false} sizes="220px"/><span className={stencil.className}>{sheet.tab}</span></button>)}</nav>
    </div>
    <Credits tone="light" photos={sheets.map(x=>x.photo)} facts={["sunrise","arts"]} notes={["Cracked concrete wall: Poly Haven, CC0. Torn paper and tape built from ambientCG paper scans, CC0. Wing stencil: original drawing."]}/>
  </section>;
}
