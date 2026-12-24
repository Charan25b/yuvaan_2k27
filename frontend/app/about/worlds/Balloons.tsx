"use client";
import {useCopy,useSay} from "@/components/content/ContentProvider";
import {useState} from "react";
import {grotesk} from "./fonts";
import {Shot,type ArchiveId} from "./archive";
import {Credits,Piece} from "./kit";
import {usePointerDrift,useStage} from "../motion";
import s from "./balloons.module.css";

const billsCopy:{name:string;year:string;kind:string;text:string;photo?:ArchiveId;caption?:string}[]=[
  {name:"The Malkauns Band",year:"2023",kind:"Live",text:"Played Sunrise, the fifth edition. The institute’s annual report names them on the bill.",photo:"night",caption:"Live band on the Sunrise stage, 2023"},
  {name:"DJ Bickx",year:"2023",kind:"DJ set",text:"Also on the Sunrise line-up in the annual report. The picture is the crowd that year, not the booth.",photo:"archive23RedCrowd",caption:"Sunrise audience, 2023"},
  {name:"Artists of Sualkuchi",year:"2023",kind:"Dance",text:"Cultural performers from Assam’s silk town, brought to the festival by the Central Bureau of Communication.",photo:"regionalDance",caption:"Cultural dance at Sunrise, 2023"},
  {name:"Elina Chauhan",year:"2024",kind:"Closing night",text:"Closed three days of Enchanted Carnival Escapade, according to the organisers’ own recap. We’re still looking for a photograph."},
  {name:"DJ Panther",year:"2025",kind:"DJ set",text:"Second night of Yuvaan 2025. The name is up in lights behind the decks.",photo:"djPanther",caption:"DJ set beneath a DJ Panther sign, 2 March 2025"},
];
export default function Balloons(){
  const say=useSay();
  const bills=useCopy(billsCopy);
  const [active,setActive]=useState(0);
  const bill=bills[active];
  const root=useStage(s,active,({tl,first,dir,q,from,wipe,lines})=>{
    const at=first?.4:0;
    from(".print",{y:-160,rotation:10*dir,scale:1.1,autoAlpha:0,duration:.9},at);
    from(".print img",{scale:1.2,duration:1.5},at);
    wipe(".pass",at+.3,{from:"top",duration:.7,ease:"power4.inOut"});
    lines(".pass h2",at+.55);lines(".pass p",at+.62);
    tl.fromTo(q(".flash"),{opacity:.22},{opacity:0,duration:.6,ease:"power2.out"},at+.15);
    if(first){
      from(".balloons",{yPercent:46,autoAlpha:0,duration:1.6},0);from(".reflection",{autoAlpha:0,duration:1.6},.2);
      from(".title",{y:30,autoAlpha:0},.3);from(".bills button",{y:140,rotation:-12,autoAlpha:0,duration:1,stagger:.08},.5);
    }
  },{".focus":"fling"});
  usePointerDrift(root,(x,y)=>{root.current?.style.setProperty("--x",x.toFixed(4));root.current?.style.setProperty("--y",y.toFixed(4));});
  return <section ref={root} className={`${s.world} ${grotesk.className}`}>
    <div className={s.room} aria-hidden="true"><i className={s.wall}/><i className={s.floor}/><Piece src="balloons" className={s.reflection}/><Piece src="balloons" className={s.balloons}/></div>
    <div className={s.stage}>
      <h1 className={s.title}>{say("Who played")}</h1>
      <article className={s.focus} key={active} aria-live="polite">
        <div className={s.flash} aria-hidden="true"/>
        {bill.photo?<div className={s.print}><Shot id={bill.photo} caption={false} eager sizes="(max-width: 800px) 94vw, 44vw"/><small>{bill.caption}</small></div>
        :<div className={`${s.print} ${s.blank}`}><strong>{bill.name}</strong><span>{bill.kind}, {bill.year}</span></div>}
        <div className={s.pass}><Piece src="tape-black" className={s.tape}/><h2>{bill.name}</h2><p>{bill.text}</p></div>
      </article>
      <nav data-rise="each" className={s.bills} aria-label="Performers">{bills.map((x,i)=><button key={x.name} data-i={i} aria-pressed={active===i} onClick={()=>setActive(i)}><strong>{x.name}</strong><span>{x.kind}<b>{x.year}</b></span></button>)}</nav>
    </div>
    <Credits photos={bills.flatMap(x=>x.photo?[x.photo]:[])} facts={["sunrise","recap24"]} notes={["Balloons: original 3D render. Brick: Poly Haven, CC0. Photographs show the edition named; where a performer isn’t confirmed in the frame, the caption says what is."]}/>
  </section>;
}
