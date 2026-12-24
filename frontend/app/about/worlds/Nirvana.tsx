"use client";
import {useCopy,useSay} from "@/components/content/ContentProvider";
import {useState} from "react";
import {scrawl,typewriter} from "./fonts";
import {Shot,type ArchiveId} from "./archive";
import {Credits,Piece} from "./kit";
import {useStage} from "../motion";
import s from "./nirvana.module.css";

const setlistCopy:{song:string;title:string;text:string;photo:ArchiveId;second?:ArchiveId;position?:string}[]=[
  {song:"one voice",title:"One voice, one guitar",text:"Solo singing was a contest at the first documented Yuvaan, 12–14 February 2016. The format hasn’t changed: walk out, sit down, start.",photo:"day1Guitar",second:"day1Solo"},
  {song:"keys",title:"Just the keys",text:"One player and one keyboard in front of the whole screen, on day one of Yuvaan 2025.",photo:"day1Keys",second:"day1Guitar"},
  {song:"loud",title:"Everyone at once",text:"Chorus was on the 2016 list. In 2025 full bands played day one through red light and smoke.",photo:"vocalist",second:"day1Band"},
  {song:"in character",title:"In character",text:"Mono act, theatre for a cast of one, was contested in 2016. In 2025 masked performers took the same stage together.",photo:"day2Masks",second:"danceArms"},
  {song:"just talking",title:"Just a microphone",text:"Extempore in 2016 meant a topic and very little warning. A mic is still all some people need.",photo:"speaker",second:"host"},
];
export default function Nirvana(){
  const say=useSay();
  const setlist=useCopy(setlistCopy);
  const [active,setActive]=useState(0);
  const item=setlist[active];
  const root=useStage(s,active,({tl,first,dir,q,from,wipe,lines})=>{
    const at=first?.35:0;
    from(".front",{xPercent:26*dir,rotation:7*dir,autoAlpha:0,duration:.95},at);
    from(".behind",{xPercent:-22*dir,rotation:-9*dir,autoAlpha:0,duration:1.05},at+.08);
    wipe(".note",at+.2,{from:"top",duration:.8,ease:"power4.inOut"});
    lines(".note h2",at+.5);lines(".note p",at+.55);
    if(first){
      from(".title span,.title em",{yPercent:70,autoAlpha:0,stagger:.12},.1);
      from(".newsA,.newsB,.plateA,.plateB",{autoAlpha:0,scale:1.12,rotation:-5,duration:1.3,stagger:.07},0);
      from(".lily,.redLily",{yPercent:40,scale:.6,rotation:-24,transformOrigin:"50% 100%",autoAlpha:0,duration:1.5,stagger:.14},.45);
      from(".setlist",{y:80,rotation:5,autoAlpha:0},.55);from(".setlist button",{x:-18,autoAlpha:0,stagger:.05,duration:.5},.8);
    }else tl.fromTo(q(".lily,.redLily"),{rotation:`-=${6*dir}`},{rotation:`+=${6*dir}`,transformOrigin:"50% 100%",duration:1.3,stagger:.06,clearProps:"transform,transformOrigin"},0);
  },{".pictures":"fling",".note":"leave"});
  return <section ref={root} className={`${s.world} ${typewriter.className}`}>
    <div className={s.collage} aria-hidden="true">
      <Piece src="print-page" className={s.newsA}/><Piece src="print-page" className={s.newsB}/>
      <Piece src="plate-anemone" className={s.plateA}/><Piece src="plate-hibiscus" className={s.plateB}/>
      <i className={s.stain}/><i className={s.xerox}/>
    </div>
    <div className={s.stage}>
      <h1 className={s.title}><span>{say("student")}</span> <em className={scrawl.className}>{say("expression")}</em></h1>
      <div className={s.pictures} key={active}>
        {item.second&&<div className={s.behind}><Shot id={item.second} caption={false} sizes="30vw"/></div>}
        <div className={s.front}><Shot id={item.photo} position={item.position} eager sizes="(max-width: 800px) 94vw, 48vw"/></div>
      </div>
      <Piece src="flora-lily" className={s.lily}/><Piece src="flora-red-lily" className={s.redLily}/>
      <nav data-rise className={`${s.setlist} ${scrawl.className}`} aria-label="Setlist">
        <Piece src="tape-cream" className={s.tape}/>
        {setlist.map((entry,i)=><button key={entry.song} aria-pressed={active===i} onClick={()=>setActive(i)}>{entry.song}</button>)}
      </nav>
      <article data-rise className={s.note} key={`n${active}`} aria-live="polite"><h2>{item.title}</h2><p>{item.text}</p></article>
    </div>
    <Credits tone="light" photos={setlist.flatMap(x=>x.second?[x.photo,x.second]:[x.photo])} facts={["early"]} notes={[
      <>Lilies: <a href="https://commons.wikimedia.org/wiki/File:Curtis%27s_botanical_magazine_(No._858)_(8471016342).jpg" target="_blank" rel="noreferrer">Curtis’s Botanical Magazine no. 858</a> and no. 872, public domain.</>,
      <>Anemones and hibiscus: P. J. Redouté, <a href="https://commons.wikimedia.org/wiki/File:Choix_des_plus_belles_fleurs_(Plate_31)_(7851425290).jpg" target="_blank" rel="noreferrer">Choix des plus belles fleurs</a>, 1827, public domain.</>,
      <>Printed page: <a href="https://commons.wikimedia.org/wiki/File:Wild_flowers_and_where_they_grow_(1882)_(14596416699).jpg" target="_blank" rel="noreferrer">Wild flowers and where they grow</a>, 1882.</>,
    ]}/>
  </section>;
}
