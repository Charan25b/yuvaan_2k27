"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import { FESTIVAL_DATES, FESTIVAL_CAMPUS } from "@/lib/data/festivalData";
import { spectrum, type Album } from "./collection";
import styles from "./studio.module.css";

function subscribeMobile(fn:()=>void) {
  const query=matchMedia("(max-width: 700px)");query.addEventListener("change",fn);return ()=>query.removeEventListener("change",fn);
}
const mobileSnapshot=()=>matchMedia("(max-width: 700px)").matches;
const serverSnapshot=()=>false;
const split=(s:string,n:number)=>s.split(" ").reduce<string[]>((a,w)=>{const last=a[a.length-1];if(last&&last.length+w.length+1<=n)a[a.length-1]=last+" "+w;else a.push(w);return a;},[]);

function PrismWorld() {
  const [opened,setOpened]=useState<number|null>(null);
  const [weights,setWeights]=useState<number[]>(()=>spectrum.map(()=>1));
  const weightsRef=useRef(weights);
  const mobile=useSyncExternalStore(subscribeMobile,mobileSnapshot,serverSnapshot);
  const w=mobile?440:1200, h=mobile?760:660;
  const sourceX=mobile?0:20, apexX=mobile?80:420, apexY=mobile?170:62, leftX=mobile?10:210,rightX=mobile?150:660,baseY=mobile?568:600,entryX=mobile?42:333,entryY=mobile?363:338,exitX=mobile?115:545,exitY=mobile?373:336;
  const far=w-18, top=mobile?72:58, bottom=h-46;
  const total=bottom-top;
  useEffect(()=>{
    const start=performance.now();
    const from=weightsRef.current.slice();
    const to=spectrum.map((_,i)=>opened===null?1:(i===opened?(mobile?3.25:2.65):.72));
    const duration=matchMedia("(prefers-reduced-motion: reduce)").matches?1:380;
    let frame=0;
    const tick=(now:number)=>{
      const p=Math.min(1,(now-start)/duration),eased=p*p*(3-2*p);
      const next=from.map((v,i)=>v+(to[i]-v)*eased);
      weightsRef.current=next;setWeights(next);
      if(p<1)frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[opened,mobile]);
  const totalWeight=weights.reduce((a,b)=>a+b,0);
  const bounds=[top];weights.forEach(x=>bounds.push(bounds[bounds.length-1]+x/totalWeight*total));
  return <section className={styles.prismWorld} aria-label="The origins of Yuvaan">
    <svg className={styles.prismSvg} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid meet" role="group" aria-label="Select a colour to reveal the Yuvaan message">
      <defs><linearGradient id="prism-glass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#18262d"/><stop offset=".52" stopColor="#05090c"/><stop offset="1" stopColor="#273239"/></linearGradient><radialGradient id="sun"><stop stopColor="#fff9e8"/><stop offset=".3" stopColor="#fff7c9" stopOpacity=".7"/><stop offset="1" stopColor="#fff6d6" stopOpacity="0"/></radialGradient></defs>
      <g className={styles.lightSource}><circle cx={sourceX+10} cy={entryY-24} r={mobile?18:38} fill="url(#sun)"/><path d={`M${sourceX} ${entryY-24} L${entryX} ${entryY}`} stroke="#fffaec" strokeWidth={mobile?2.2:3.2}/></g>
      <path className={styles.prismGlass} d={`M${apexX} ${apexY} L${rightX} ${baseY} L${leftX} ${baseY}Z`} fill="url(#prism-glass)" fillOpacity=".82" stroke="#becdd0" strokeWidth="1.5"/>
      <path className={styles.insideLight} d={`M${entryX} ${entryY}L${exitX} ${exitY}`} stroke="#fff8e8" opacity=".8" strokeWidth="2.5"/>
      {spectrum.map((item,i)=>{
        const y1=bounds[i],y2=bounds[i+1],middle=(y1+y2)/2,active=opened===i;
        const letterX=mobile?far-14:far-24;
        const letterSize=active?(mobile?36:56):(mobile?37:58);
        const letterFraction=(letterX-letterSize*.40-exitX)/(far-exitX);
        const letterY=exitY+(middle-exitY)*letterFraction+letterSize*.32;
        const lines=split(item.text,mobile?16:23);
        const textRight=far-(mobile?57:91);
        const textLeft=textRight-(mobile?125:245);
        const fraction=Math.max(.05,Math.min(1,(textLeft-exitX)/(far-exitX)));
        const safeTop=Math.max(y1,exitY+(y1-exitY)*fraction);
        const safeBottom=Math.min(y2,exitY+(y2-exitY)*fraction);
        const textMiddle=(safeTop+safeBottom)/2;
        const lineHeight=mobile?18:23;
        return <g key={i} className={styles.spectralBand} style={{"--i":i,"--origin-x":`${exitX/w*100}%`,"--origin-y":`${exitY/h*100}%`} as CSSProperties} role="button" tabIndex={0} aria-label={`${item.letter}: ${item.text}`} aria-pressed={active}
          onClick={()=>setOpened(active?null:i)} onKeyDown={e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();setOpened(active?null:i);}}}>
          <polygon points={`${exitX},${exitY+i*1.75} ${far},${y1} ${far},${y2} ${exitX},${exitY+(i+1)*1.75}`} fill={item.color} opacity={opened===null||active?1:.62} style={{transition:"opacity .4s"}}/>
          <text x={letterX} y={letterY} fill="#171712" textAnchor="end" fontSize={letterSize} fontWeight="800" className={styles.bandLetter}>{item.letter}</text>
          {active&&weights[i]>2.25&&<text className={styles.bandText} x={textRight} y={textMiddle-(lines.length-1)*lineHeight/2+5} fill="#161612" textAnchor="end" fontSize={mobile?15:20} fontWeight="700">{lines.map((line,j)=><tspan key={j} x={textRight} dy={j===0?0:lineHeight}>{line}</tspan>)}</text>}
        </g>;
      })}
    </svg>
    <div className={styles.prismHint}><span>YUVAAN · IIIT GUWAHATI</span><p>{opened===null?"Select a colour to discover what makes us Yuvaan.":"Six colours. One festival. Select another ray."}</p></div>
  </section>;
}

const notebookPages = [
  {heading:"Before the stage, there was a story.",body:"Music, cinema, art and dance give us a way to express who we are and find people who share our curiosity."},
  {heading:"A place for every voice.",body:"Yuvaan, the annual cultural and technical festival of IIIT Guwahati, is a meeting place for different interests, new ideas and student expression."},
  {heading:"Culture in motion.",body:"We bring the things we love into the spaces we share — on stage, in competition and in everything that happens in between."},
];
function CultureWorld() {
  const [page,setPage]=useState(0);
  return <section className={styles.notebookWorld}><div className={styles.notebook}>
    <div className={styles.pageSpine}/><div className={styles.notebookInner}><span className={styles.smallCaps}>From the studio notebook</span><h1>{notebookPages[page].heading}</h1><p>{notebookPages[page].body}</p>
      <div className={styles.pageControls}><button disabled={page===0} onClick={()=>setPage(page-1)}>← Previous</button><span>{page+1} / {notebookPages.length}</span><button disabled={page===notebookPages.length-1} onClick={()=>setPage(page+1)}>Turn page →</button></div>
    </div></div></section>;
}

const rockPosters = [
  {title:"BE LOUD.",sub:"Find your voice",body:"Yuvaan gives students a stage to express themselves, whether through music, dance, theatre or a talent they have never shared before."},
  {title:"BREAK THE NOISE.",sub:"Challenge yourself",body:"Competitions turn creative ideas into performances, friendships and unforgettable moments. Experiment, take risks and bring something of your own."},
  {title:"MAKE IT YOURS.",sub:"Create together",body:"Across the campus, artists and organisers bring their different perspectives together to turn a shared vision into the festival."},
];

function RockWorld({album}:{album:Album}) {
  const [poster,setPoster]=useState<number|null>(null);
  return <section className={styles.rockWorld}><div className={styles.tapeRibbon}/><div className={styles.rockHeading}><span className={styles.smallCaps}>{album.artist} / {album.title}</span><h1>Expression was never<br/><em>meant to be quiet.</em></h1></div>
    <div className={styles.posterWall}>{rockPosters.map((p,i)=><button key={p.title} className={styles.rockPoster} style={{"--i":i} as CSSProperties} aria-pressed={poster===i} onClick={()=>setPoster(poster===i?null:i)}><span className={styles.posterTape}/><strong>{p.title}</strong>{poster===i?<p>{p.body}</p>:<><span>{p.sub}</span><span className={styles.peel}>Peel here ↗</span></>}</button>)}</div>
  </section>;
}

const currents = [
  {name:"The mic",title:"Music & performance",body:"Singing, rap and live expression take the stage."},
  {name:"The floor",title:"Dance & fashion",body:"Movement, style and personality come together."},
  {name:"The arena",title:"Games & competition",body:"Bring your competitive side to playful and creative challenges."},
  {name:"The crowd",title:"Community",body:"Meet people from different interests and share the experience."},
];
function CurrentsWorld() {
  const [choice,setChoice]=useState(0);
  return <section className={styles.currentsWorld}><div className={styles.waveField} aria-hidden="true">{Array.from({length:20},(_,i)=><i key={i} style={{"--i":i} as CSSProperties}/>)}</div>
    <div className={styles.currentsContent}><div className={styles.currentsCopy}><span className={styles.smallCaps}>Tame Impala / Currents</span><h1>Find your<br/><em>frequency.</em></h1><h2>{currents[choice].title}</h2><p>{currents[choice].body}</p><Link href="/events" className={styles.worldLink}>Explore events ↗</Link></div>
    <div className={styles.orbSystem}><div className={styles.chromeOrb}/>{currents.map((item,i)=><button className={styles.orbitButton} style={{"--i":i} as CSSProperties} key={item.name} aria-pressed={choice===i} onClick={()=>setChoice(i)}>{item.name}</button>)}</div></div>
  </section>;
}

const nightSigns=[
  {name:"Live",title:"The stage comes alive",body:"Music, performances and energy bring the campus together after dark."},
  {name:"Express",title:"Own the spotlight",body:"From a solo voice to a group performance, celebrate the thrill of sharing your creativity."},
  {name:"Together",title:"Make it a night to remember",body:"The moments between events are as much a part of Yuvaan as the performances themselves."},
];
function NightWorld({album}:{album:Album}) {
  const [sign,setSign]=useState(0);
  return <section className={styles.nightWorld}>
    <div className={styles.citySky} aria-hidden="true">{Array.from({length:20},(_,i)=><i key={i} style={{"--i":i,"--h":`${23+(i*17)%44}%`} as CSSProperties}/>)}</div>
    <div className={styles.cityStreet} aria-hidden="true"/>
    <div className={styles.nightHeading}><span className={styles.smallCaps}>{album.artist} / {album.title}</span><h1>After dark.</h1><h2>{nightSigns[sign].title}</h2><p>{nightSigns[sign].body}</p></div>
    <div className={styles.signs}>{nightSigns.map((item,i)=><button key={item.name} aria-pressed={sign===i} onClick={()=>setSign(i)}>{item.name}</button>)}</div>
  </section>;
}
const roots=[{name:"Assam",body:"The sounds, rhythms and traditions of Assam are part of the place we call home. Yuvaan is a space to appreciate the creativity of Northeast India."},{name:"Indian cinema",body:"Indian cinema and its music give generations shared stories, melodies and ways to celebrate. Bollywood and regional traditions coexist with contemporary expression."},{name:"Indie & folk",body:"From local artists to independent music and folk traditions, our cultural identity is not one sound. It is many."}];
function RootsWorld() {
  const [reel,setReel]=useState(0);
  return <section className={styles.rootsWorld}><div className={styles.rootsCurtain}/><div className={styles.rootsContent}><div className={styles.projector}><div className={styles.reels}>{roots.map((r,i)=><button key={r.name} className={styles.reel} aria-pressed={i===reel} onClick={()=>setReel(i)}><span>{r.name}</span></button>)}</div><div className={styles.projectorBody}/></div><div className={styles.projection}><span className={styles.smallCaps}>Back to our roots</span><h1>{roots[reel].name}</h1><p>{roots[reel].body}</p><div className={styles.projectionMark}>Inspired by the world. Rooted here.</div></div></div></section>;
}
function ConcertWorld(){
  const [onStage,setOnStage]=useState(false);
  return <section className={`${styles.concertWorld} ${onStage?styles.onStage:""}`}><div className={styles.stageTruss}/><div className={styles.stageWall}/>{Array.from({length:6},(_,i)=><div className={styles.stageLight} key={i} style={{"--i":i} as CSSProperties}/>)}<div className={styles.concertCopy}><span className={styles.smallCaps}>The encore</span>{onStage?<><h1>Many voices.<br/><em>One stage.</em></h1><p>{FESTIVAL_DATES} · {FESTIVAL_CAMPUS}</p><div className={styles.concertLinks}><Link href="/events">Explore Events ↗</Link><Link href="/schedule">View Schedule</Link></div></>:<><h1>You’re backstage.</h1><p>Different tastes. Different worlds. One Yuvaan.</p><button onClick={()=>setOnStage(true)}>Step onto the stage →</button></>}</div><div className={styles.audience} aria-hidden="true">{Array.from({length:35},(_,i)=><i key={i} style={{"--i":i,"--h":`${32+(i*37)%75}px`} as CSSProperties}/>)}</div></section>;
}

export default function Worlds({album}:{album:Album}) {
  switch(album.world){
    case "culture":return <CultureWorld/>;
    case "prism":return <PrismWorld/>;
    case "rock":return <RockWorld album={album}/>;
    case "currents":return <CurrentsWorld/>;
    case "night":return <NightWorld album={album}/>;
    case "roots":return <RootsWorld/>;
    case "concert":return <ConcertWorld/>;
  }
}
