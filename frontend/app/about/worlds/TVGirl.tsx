"use client";
import {useCopy,useSay} from "@/components/content/ContentProvider";
import {useRef,useState} from "react";
import {cursive} from "./fonts";
import {Shot,usePhotos,type ArchiveId} from "./archive";
import {Credits,Piece,Sheet} from "./kit";
import {useStage} from "../motion";
import s from "./tvgirl.module.css";

type Print={id:ArchiveId;kind:"polaroid"|"strip"|"print";tone?:"pink"|"navy"};
const spreadsCopy:{flag:string;title:string;prints:Print[];strip?:ArchiveId[];words:string}[]=[
  {flag:"Before",title:"Before the gates",words:"A flag goes up, somebody checks a mic, and the seats are still half empty.",prints:[{id:"flag",kind:"print"},{id:"soundcheck",kind:"polaroid",tone:"pink"},{id:"waiting",kind:"polaroid",tone:"navy"},{id:"day1Banner",kind:"print",tone:"navy"}]},
  {flag:"Daytime",title:"All afternoon",words:"Cricket on the ground, quizzes in the hall, long conversations on red plastic chairs.",prints:[{id:"day2Friends",kind:"print"},{id:"seats",kind:"polaroid",tone:"pink"},{id:"cricket",kind:"polaroid",tone:"navy"}],strip:["field","headsDown","popItUp"]},
  {flag:"Genesis",title:"3–4 March 2017",words:"IIITG’s first yearbook, Genesis, was released at Yuvaan. Six years on, a different crowd took over the same stage for a photo.",prints:[{id:"yearbook",kind:"print",tone:"pink"},{id:"group",kind:"print",tone:"navy"},{id:"earlyStage",kind:"polaroid"}]},
  {flag:"After dark",title:"After dark",words:"Hands up, phones up, nobody checking the time.",prints:[{id:"day2Crowd",kind:"print"},{id:"day2Candid",kind:"polaroid",tone:"pink"},{id:"crowdLights",kind:"polaroid",tone:"navy"}],strip:["day2DanceLeap","mandala","duo"]},
  {flag:"Last night",title:"One more photo",words:"Certificates, plaques, and everyone squeezing into the frame before the lights go off.",prints:[{id:"closing",kind:"print",tone:"navy"},{id:"day2GroupAwards",kind:"polaroid"},{id:"certificates",kind:"print",tone:"pink"},{id:"plaques",kind:"polaroid",tone:"navy"}]},
];
export default function TVGirl(){
  const spreads=useCopy(spreadsCopy);
  const archive=usePhotos();
  const say=useSay();
  const [page,setPage]=useState(0);
  const [lifted,setLifted]=useState<ArchiveId|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const spread=spreads[page];
  const lift=(id:ArchiveId)=>{setLifted(id);dialog.current?.showModal();};
  const root=useStage(s,page,({first,dir,from,wipe,lines})=>{
    const at=first?.25:0;
    wipe(".leaf",at,{from:dir>0?"right":"left",duration:.95,ease:"power3.inOut"});
    lines(".words h1",at+.45,{duration:1});lines(".words p",at+.6);
    from(".print,.polaroid",{y:-90,rotation:16*dir,scale:1.14,autoAlpha:0,duration:.9,stagger:.11},at+.3);
    from(".tape",{scaleX:0,duration:.35,stagger:.1,ease:"power3.inOut"},at+.9);
    from(".booth",{yPercent:60,rotation:-8,autoAlpha:0,duration:.9},at+.6);
    from(".rose",{rotation:-14,scale:.8,transformOrigin:"50% 100%",autoAlpha:0,duration:1.4},at+.35);
    if(first)from(".flags button",{xPercent:-80,autoAlpha:0,stagger:.06},.8);
  },{".leaf":"under"});
  return <section ref={root} className={s.world}>
    <div className={s.table} aria-hidden="true"/>
    <div className={s.stage}>
      <div className={s.album}>
        <div className={s.leaf} key={page} data-page={page}>
          <Piece src="plate-rose" className={s.rose}/><i className={s.dots} aria-hidden="true"/>
          <header className={s.words}><h1>{spread.title}</h1><p>{spread.words}</p></header>
          {spread.prints.map((print,i)=><button key={print.id} className={s[print.kind]} data-slot={i} data-tone={print.tone??"none"} onClick={()=>lift(print.id)} aria-label={`Lift photo: ${archive[print.id].caption}`}>
            <span className={s.ink}><Shot id={print.id} caption={false} sizes="(max-width: 800px) 70vw, 32vw"/></span><em className={cursive.className}>{archive[print.id].when}</em>
            {print.kind==="print"&&<Piece src={i%2?"tape-lilac":"tape-cream"} className={s.tape}/>}
          </button>)}
          {spread.strip&&<div className={s.booth}>{spread.strip.map(id=><button key={id} onClick={()=>lift(id)} aria-label={`Lift photo: ${archive[id].caption}`}><Shot id={id} caption={false} sizes="180px"/></button>)}</div>}
        </div>
        <nav className={s.flags} aria-label="Album pages">{spreads.map((x,i)=><button key={x.flag} aria-pressed={i===page} onClick={()=>setPage(i)}>{x.flag}</button>)}</nav>
      </div>
      <div className={s.turn}><button onClick={()=>setPage(page-1)} disabled={!page} aria-label="Previous page">←</button><span>{say("Tap a photo to see it in full colour")}</span><button onClick={()=>setPage(page+1)} disabled={page===spreads.length-1} aria-label="Next page">→</button></div>
    </div>
    <Sheet dialog={dialog} label="Photograph" className={s.lifted} onClose={()=>setLifted(null)}>{lifted&&<Shot id={lifted} sizes="92vw" eager/>}</Sheet>
    <Credits tone="light" photos={spreads.flatMap(x=>[...x.prints.map(p=>p.id),...(x.strip??[])])} facts={["yearbook","photos"]} notes={[<>Pressed rose: P. J. Redouté, <a href="https://commons.wikimedia.org/wiki/File:Choix_des_plus_belles_fleurs_(Plate_122)_(7851507286).jpg" target="_blank" rel="noreferrer">Choix des plus belles fleurs</a>, 1827, public domain.</>,"Paper and tape: ambientCG scans, CC0. The pink and navy inks are a display treatment. Every photo opens in its original colour."]}/>
  </section>;
}
