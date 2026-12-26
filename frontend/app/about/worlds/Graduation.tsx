"use client";
import {useCopy,usePage,useSay} from "@/components/content/ContentProvider";
import {useRef,useState,useEffect} from "react";
import Image from "next/image";
import {pop} from "./fonts";
import {Shot,type ArchiveId} from "./archive";
import {Credits} from "./kit";
import {useStage} from "../motion";
import s from "./graduation.module.css";

const yearsCopy:{year:string;title:string;text:string;photos?:ArchiveId[]}[]=[
  {year:"2016",title:"First on record",text:"12–14 February. Singing, group dance, painting, stories and quizzes, set down in the institute’s annual report.",photos:["earlyStage"]},
  {year:"2017",title:"Genesis",text:"3–4 March. IIITG releases its first yearbook, Genesis, on the Yuvaan stage.",photos:["yearbook"]},
  {year:"2018",title:"Three days in March",text:"16–18 March. The dates are in the annual report. No photographs have turned up."},
  {year:"2019",title:"Back again",text:"8–10 March. The last documented edition before the break."},
  {year:"2020–22",title:"The gap",text:"The 2020 and 2021 editions are understood to have been postponed during the pandemic. Records for 2022 have not surfaced."},
  {year:"2023",title:"Sunrise",text:"4–5 March. The fifth edition: ten-plus events, twenty-plus competitions and over sixty participants from other institutions.",photos:["group","regionalDance"]},
  {year:"2024",title:"Enchanted Carnival Escapade",text:"The sixth edition ran three days and closed with Elina Chauhan, according to the organisers’ recap."},
  {year:"2025",title:"Two days, on camera",text:"Photographed on 1 and 2 March: bands, dance crews, a quiz, cricket and a DJ set.",photos:["day1Banner","crowdLights"]},
  {year:"2026",title:"Paused",text:"The main festival did not take place."},
  {year:"2027",title:"The return",text:"A Comic-Con themed Yuvaan is planned."},
];
export default function Graduation(){
  const say=useSay();
  const years=useCopy(yearsCopy);
  const site=usePage("site");
  const [index,setIndex]=useState(0);
  const start=useRef<number|null>(null);
  const go=(i:number)=>setIndex(Math.max(0,Math.min(years.length-1,i)));
  const root=useStage(s,index,({first,dir,from,chars,lines})=>{
    const at=first?.45:.28;
    chars(".stop[data-current=\"true\"] .text strong",at,{duration:.8});
    lines(".stop[data-current=\"true\"] .text h2",at+.12);lines(".stop[data-current=\"true\"] .text p",at+.22);
    from(".stop[data-current=\"true\"] .billboard",{yPercent:70,rotation:9*dir,scale:.7,transformOrigin:"50% 100%",autoAlpha:0,duration:1,stagger:.12},at+.1);
    if(first){from(".sky",{autoAlpha:0,duration:1.4},0);from(".title",{y:-30,autoAlpha:0},.4);from(".years button",{y:36,autoAlpha:0,stagger:.035},.7);}
  });
  const nav=useRef<HTMLDivElement>(null);
  useEffect(()=>{const row=nav.current,tab=row?.children[index];if(row&&tab instanceof HTMLElement)row.scrollTo({left:tab.offsetLeft-(row.clientWidth-tab.offsetWidth)/2,behavior:"smooth"});},[index]);
  return <section ref={root} className={s.world} style={{"--i":index} as React.CSSProperties}
    onKeyDown={e=>{if(e.key==="ArrowRight")go(index+1);if(e.key==="ArrowLeft")go(index-1);}}
    onPointerDown={e=>{start.current=e.pointerType==="touch"?e.clientX:null;}}
    onPointerUp={e=>{if(start.current!==null){const d=e.clientX-start.current;if(Math.abs(d)>54)go(index+(d<0?1:-1));}start.current=null;}}>
    <div className={s.sky} aria-hidden="true"/>
    <h1 className={s.title}>{say("Yuvaan, year by year")}</h1>
    <div className={s.track}>
      {years.map((item,i)=><article key={item.year} className={s.stop} data-current={i===index} data-gap={item.year==="2020–22"} aria-hidden={i!==index} inert={i!==index}>
        <div className={s.island}>{item.photos?item.photos.map((id,k)=><div key={id} className={s.billboard} data-k={k} data-only={item.photos?.length===1}><Shot id={id} sizes="(max-width: 800px) 80vw, 40vw"/></div>)
          :<div className={s.billboard} data-k="0" data-only="true"><figure className={s.blank}>{item.year==="2027"?<Image src="/about/kit/chrome-yuvaan.webp" alt="" width={1200} height={400} sizes="40vw"/>:<span>{say("No photograph found")}</span>}<figcaption><b>{item.year}</b></figcaption></figure></div>}</div>
        <div className={s.text}><strong className={pop.className}>{item.year}</strong><h2 className={pop.className}>{item.title}</h2><p>{item.year==="2027"&&`${site.dates}, ${site.campus}. `}{item.text}</p></div>
      </article>)}
    </div>
    <nav className={s.years} aria-label="Years"><button onClick={()=>go(index-1)} disabled={!index} aria-label="Previous year">←</button><div ref={nav}>{years.map(({year},i)=><button key={year} aria-pressed={index===i} onClick={()=>setIndex(i)}>{year}</button>)}</div><button onClick={()=>go(index+1)} disabled={index===years.length-1} aria-label="Next year">→</button></nav>
    <Credits photos={years.flatMap(y=>y.photos??[])} facts={["early","yearbook","y2018","y2019","sunrise","recap24"]} notes={["Sky: Belfast Sunset by Poly Haven, CC0."]}/>
  </section>;
}
