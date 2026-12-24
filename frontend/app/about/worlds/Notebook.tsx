"use client";
import Link from "next/link";
import {usePage,useSay} from "@/components/content/ContentProvider";
import {useState} from "react";
import {pen,typewriter} from "./fonts";
import {Shot,type ArchiveId} from "./archive";
import {Credits,Piece} from "./kit";
import {useStage} from "../motion";
import s from "./notebook.module.css";

const names=["What Yuvaan is","Where it began","Why bother","How it comes together","The years","Next"];
const photos:ArchiveId[]=["flag","earlyStage","seats","archive23Craft","day2GroupDance","archive23Backstage","archive23MunGroup","yearbook","group","day1Banner","day2Concert"];

function Spread({index,close}:{index:number;close:()=>void}){
  const hand=pen.className;
  const say=useSay();
  const site=usePage("site");
  switch(index){
    case 0:return <>
      <div className={s.left}><h1>{say("Yuvaan is IIIT Guwahati’s annual cultural festival.")}</h1><p>{say("For a few days early in the year, the campus at Bongora hands its stages, lecture halls and lawns to students. They sing, dance, act, paint, write, quiz, argue and compete.")}</p><p className={`${hand} ${s.margin}`}>{say("organised by students")}</p></div>
      <div className={s.right}><div className={s.fullPhoto}><Shot id="flag" eager/><Piece src="tape-cream" className={s.tape}/></div><ul className={`${hand} ${s.scatter}`}><li>{say("music")}</li><li>{say("dance")}</li><li>{say("drama")}</li><li>{say("literature")}</li><li>{say("fine arts")}</li><li>{say("quizzes")}</li><li>{say("gaming")}</li></ul></div>
    </>;
    case 1:return <>
      <div className={s.left}><div className={s.clipping}><Shot id="earlyStage" eager/><Piece src="tape-cream" className={s.tape}/></div><p className={`${hand} ${s.margin}`}>{say("earliest photo we have!")}</p></div>
      <div className={s.right}><h2 className={s.bigDate}>{say("12–14 Feb")}<br/>2016</h2><p>{say("The first Yuvaan programme on record. The institute’s annual report lists three days of it:")}</p><ul className={`${typewriter.className} ${s.programme}`}><li>{say("Singing and chorus")}</li><li>{say("Group dance")}</li><li>{say("Mono act and extempore")}</li><li>{say("Short story writing")}</li><li>{say("Painting and posters")}</li><li>{say("Quizzes")}</li><li>{say("LAN gaming")}</li></ul></div>
    </>;
    case 2:return <>
      <div className={s.left}><p className={s.essay}>{say("An engineering campus runs on deadlines. Yuvaan is the week the other half of everyone shows up: the roommate who turns out to sing, the lab partner who paints, the junior who has been writing stories the whole time.")}</p><p className={s.essay}>{say("There are no marks for it. You sign up, you get on stage, and people you’ve never met clap for you.")}</p></div>
      <div className={`${s.right} ${s.pair}`}><Shot id="archive23Craft"/><Shot id="day2GroupDance"/><p className={`${hand} ${s.margin}`}>{say("paper by day, stage by night")}</p></div>
    </>;
    case 3:return <>
      <div className={s.left}><h2>{say("How it comes together")}</h2><ol className={s.steps}><li><b>{say("Clubs")}</b>{" "}{say("set the programme. In 2023 the Literary Club ran the first IIITG MUN and the Fine Arts Club ran face painting and a comic contest.")}</li><li><b>{say("Stage")}</b>{" "}{say("means a backdrop, a console, lights and a running order.")}</li><li><b>{say("Media")}</b>{" "}{say("photographs all of it, which is why this notebook has pictures.")}</li><li><b>{say("Partners")}</b>{" "}{say("help pay for it.")}</li></ol></div>
      <div className={s.right}><div className={s.clipping}><Shot id="archive23Backstage"/><Piece src="tape-black" className={s.tape}/></div><p className={`${hand} ${s.margin}`}>{say("more on the wall. play the")}{" "}<Link href="/about#linkin-park">{say("Hybrid Theory tape")}</Link></p></div>
    </>;
    case 4:return <>
      <div className={s.left}><ul className={s.years}><li><b>2016</b><span>{say("First documented programme")}</span></li><li><b>2017</b><span>{say("Genesis, IIITG’s first yearbook, is released at Yuvaan")}</span></li><li><b>2018</b><span>{say("16–18 March")}</span></li><li><b>2019</b><span>{say("8–10 March")}</span></li><li><b>2023</b><span>{say("Sunrise, the fifth edition")}</span></li><li><b>2024</b><span>{say("Enchanted Carnival Escapade, the sixth")}</span></li><li><b>2025</b><span>{say("Photographed on 1 and 2 March")}</span></li><li data-off><b>2026</b><span>{say("No main festival")}</span></li></ul></div>
      <div className={`${s.right} ${s.stack}`}><Shot id="yearbook"/><Shot id="group"/><p className={`${hand} ${s.margin}`}>{say("2020–22: still looking for records")}</p></div>
    </>;
    default:return <>
      <div className={s.left}><p className={`${hand} ${s.huge}`}>2027.</p><p className={s.essay}>{say("After a year without a main festival, Yuvaan is planned to return with a Comic-Con theme.")}</p><p className={s.when}>{site.dates}<br/>{site.campus}</p></div>
      <div className={s.right}><ul className={s.links}><li><Link href="/events">{say("Events")}</Link></li><li><Link href="/schedule">{say("Schedule")}</Link></li><li><Link href="/contact">{say("Contact the team")}</Link></li></ul><p>{say("The rest of the story is in the room. Every record, tape and gadget opens a different part of it.")}</p><button className={s.closeBook} onClick={close}>{say("Close the notebook")}</button></div>
    </>;
  }
}
export default function Notebook({close}:{close:()=>void}){
  const say=useSay();
  const [[page,side,direction],setPage]=useState([0,0,1]);
  const compact=()=>typeof matchMedia!=="undefined"&&matchMedia("(max-width: 800px)").matches;
  const next=()=>setPage(([p,d])=>compact()&&d===0?[p,1,1]:[Math.min(5,p+1),0,1]);
  const back=()=>setPage(([p,d])=>compact()&&d===1?[p,0,-1]:[Math.max(0,p-1),compact()&&p>0?1:0,-1]);
  const root=useStage(s,page*2+side,({first,dir,from,lines,q,tl})=>{
    const at=first?.25:.3;
    if(first){
      from(".left h1,.left h2,.right h2,.left .essay,.steps li,.years li,.links li,.programme li",{x:16,autoAlpha:0,duration:.6,stagger:.035},.5);
      from(".fullPhoto,.clipping,.pair figure,.stack figure",{y:-34,rotation:6,scale:1.07,autoAlpha:0,duration:.8,stagger:.1},.6);
    }else from(".fullPhoto,.clipping,.pair figure,.stack figure",{rotation:4*dir,y:-8,duration:.9,stagger:.08,ease:"power3.out"},.35);
    from(".tape",{scaleX:0,duration:.35,ease:"power3.inOut"},at+.6);
    lines(".huge",at+.1);
    tl.fromTo(q(".margin"),{clipPath:"inset(-20% 100% -20% 0%)"},{clipPath:"inset(-20% -10% -20% 0%)",duration:.8,ease:"power1.inOut",clearProps:"clipPath"},at+.45);
    from(".scatter li",{scale:.6,autoAlpha:0,duration:.5,stagger:.05},at+.4);
    if(first){from(".book",{y:140,rotation:-7,scale:.94,autoAlpha:0,duration:1.1},0);from(".tabs button",{y:24,autoAlpha:0,stagger:.05},.6);}
  },{".pages":"under"});
  return <section ref={root} className={s.desk} aria-label="Studio notebook">
    <div className={s.stage}>
      <div className={s.book}>
        <div className={s.pages} key={`${page}-${side}`} data-spread={page} data-side={side} data-direction={direction}><Spread index={page} close={close}/></div>
        <div className={s.rings} aria-hidden="true">{Array.from({length:15},(_,i)=><i key={i}/>)}</div>
        <button className={s.cornerBack} onClick={back} disabled={page===0&&side===0} aria-label="Previous page">←</button>
        <button className={s.cornerNext} onClick={next} disabled={page===5&&side===1} data-last={page===5} aria-label="Next page">→</button>
      </div>
      <nav className={s.tabs} aria-label="Notebook sections">{names.map((name,i)=><button key={name} aria-pressed={page===i} onClick={()=>setPage([i,0,i>=page?1:-1])}>{say(name)}</button>)}</nav>
    </div>
    <Credits photos={photos} facts={["campus","early","yearbook","y2018","y2019","sunrise","arts","recap24"]} notes={["Wood and paper scans: Poly Haven and ambientCG, CC0."]}/>
  </section>;
}
