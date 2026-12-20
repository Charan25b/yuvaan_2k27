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

const ease=(value:number)=>{
  const t=Math.max(0,Math.min(1,value));
  return t*t*(3-2*t);
};
const mix=(from:number,to:number,amount:number)=>from+(to-from)*amount;
const prismDuration=4200;

function PrismWorld() {
  const [opened,setOpened]=useState<number|null>(null);
  const [weights,setWeights]=useState<number[]>(()=>spectrum.map(()=>1));
  const weightsRef=useRef(weights);
  const mobile=useSyncExternalStore(subscribeMobile,mobileSnapshot,serverSnapshot);
  const [elapsed,setElapsed]=useState(0);
  const skipReveal=useRef(false);

  useEffect(()=>{
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start=performance.now();
    let frame=0;
    const tick=(now:number)=>{
      const time=reduced||skipReveal.current?prismDuration:Math.min(prismDuration,now-start);
      setElapsed(time);
      if(time<prismDuration)frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[]);

  useEffect(()=>{
    const start=performance.now();
    const from=weightsRef.current.slice();
    const to=spectrum.map((_,i)=>opened===null?1:(i===opened?(mobile?3.8:2.8):.72));
    const duration=matchMedia("(prefers-reduced-motion: reduce)").matches?1:380;
    let frame=0;
    const tick=(now:number)=>{
      const progress=Math.min(1,(now-start)/duration);
      const next=from.map((value,i)=>mix(value,to[i],ease(progress)));
      weightsRef.current=next;
      setWeights(next);
      if(progress<1)frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[opened,mobile]);

  const width=mobile?440:1200, height=mobile?600:660;
  const apexX=mobile?107:470, apexY=mobile?208:170;
  const leftX=mobile?26:285, rightX=mobile?188:655, baseY=mobile?352:490;
  const entryY=mobile?282:324, exitY=mobile?286:330;
  const sourceX=mobile?14:76, sourceY=entryY+(mobile?30:69);
  const entryEdgeX=(y:number)=>mix(apexX,leftX,(y-apexY)/(baseY-apexY));
  const entryX=entryEdgeX(entryY);
  // Every spectral boundary starts along the actual sloping glass edge.
  const boundaryY=(index:number)=>exitY+(index-spectrum.length/2)*(mobile?1.1:1.6);
  const exitEdgeX=(y:number)=>mix(apexX,rightX,(y-apexY)/(baseY-apexY));
  const exitX=exitEdgeX(exitY);
  const far=mobile?416:1124;
  const through=ease((elapsed-1080)/740);
  const rayProgress=ease((elapsed-1820)/1750);
  const spread=ease((elapsed-1820)/(prismDuration-1820));
  const top=mix(exitY+(mobile?8:14),mobile?120:145,spread);
  const bottom=mix(exitY+(mobile?30:46),mobile?500:555,spread);
  const totalWeight=weights.reduce((sum,weight)=>sum+weight,0);
  const bounds=[top];
  weights.forEach(weight=>bounds.push(bounds[bounds.length-1]+weight/totalWeight*(bottom-top)));

  const select=(index:number)=>{
    skipReveal.current=true;
    setElapsed(prismDuration);
    setOpened(previous=>previous===index?null:index);
  };

  return <section className={styles.prismWorld} aria-label="The origins of Yuvaan">
    <svg className={styles.prismSvg} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet" role="group" aria-label="Select a colour to reveal the Yuvaan message">
      <defs>
        <linearGradient id="prism-glass" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#18262d"/><stop offset=".52" stopColor="#05090c"/><stop offset="1" stopColor="#273239"/></linearGradient>
        <radialGradient id="prism-source"><stop stopColor="#fff9e8"/><stop offset=".3" stopColor="#fff7c9" stopOpacity=".7"/><stop offset="1" stopColor="#fff6d6" stopOpacity="0"/></radialGradient>
        {spectrum.map((item,i)=><linearGradient key={i} id={`prism-refraction-${i}`} gradientUnits="userSpaceOnUse" x1={entryX} y1={entryY} x2={exitX} y2={exitY}>
          <stop stopColor="#fffaf0"/>
          <stop offset=".28" stopColor="#fffaf0"/>
          <stop offset="1" stopColor={item.color}/>
        </linearGradient>)}
      </defs>
      <circle cx={sourceX} cy={sourceY} r={mobile?6:10} fill="url(#prism-source)" opacity={ease(elapsed/350)}/>
      <path d={`M${sourceX} ${sourceY} L${entryX} ${entryY}`} stroke="#fffaec" strokeWidth={mobile?1.8:2.2} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1-ease((elapsed-180)/900)}/>
      <path d={`M${apexX} ${apexY} L${rightX} ${baseY} L${leftX} ${baseY}Z`} fill="url(#prism-glass)" fillOpacity=".20" stroke="#dadfe0" strokeWidth={mobile?1.7:2} strokeLinejoin="round" opacity={ease((elapsed-580)/650)}/>
      {through>0&&spectrum.map((_,i)=>{
        const entryTopY=entryY+(i-spectrum.length/2)*(mobile?.28:.36);
        const entryBottomY=entryY+(i+1-spectrum.length/2)*(mobile?.28:.36);
        const entryTopX=entryEdgeX(entryTopY),entryBottomX=entryEdgeX(entryBottomY);
        const exitTopY=boundaryY(i),exitBottomY=boundaryY(i+1);
        const points=[
          [entryTopX,entryTopY],
          [mix(entryTopX,exitEdgeX(exitTopY),through),mix(entryTopY,exitTopY,through)],
          [mix(entryBottomX,exitEdgeX(exitBottomY),through),mix(entryBottomY,exitBottomY,through)],
          [entryBottomX,entryBottomY],
        ].map(point=>point.join(",")).join(" ");
        const gradient=`url(#prism-refraction-${i})`;
        return <polygon key={i} points={points} fill={gradient} stroke={gradient} strokeWidth=".35"/>;
      })}
      {spectrum.map((item,i)=>{
        const startTopY=boundaryY(i), startBottomY=boundaryY(i+1);
        const startTopX=exitEdgeX(startTopY), startBottomX=exitEdgeX(startBottomY);
        const endTopY=bounds[i], endBottomY=bounds[i+1];
        const progress=rayProgress;
        const active=opened===i;
        if(progress===0)return null;

        // Interpolate each boundary along its own ray. Adjacent colors share
        // exactly the same geometry, even while the spectrum opens out.
        const topAt=(x:number)=>mix(startTopY,endTopY,(x-startTopX)/(far-startTopX));
        const bottomAt=(x:number)=>mix(startBottomY,endBottomY,(x-startBottomX)/(far-startBottomX));
        const letterX=far-(mobile?21:30);
        const letterY=(topAt(letterX)+bottomAt(letterX))/2;
        const letterSize=Math.min(mobile?37:54,(bottomAt(letterX)-topAt(letterX))*.72);
        const textRight=far-(mobile?48:72);
        const textLeft=far-(mobile?160:285);
        const textX=(textLeft+textRight)/2;
        const safeTop=Math.max(topAt(textLeft),topAt(textRight));
        const safeBottom=Math.min(bottomAt(textLeft),bottomAt(textRight));
        const lines=split(item.text,mobile?16:24);
        const lineHeight=mobile?16:23;
        const textY=(safeTop+safeBottom)/2-(lines.length-1)*lineHeight/2;
        const showText=active&&weights[i]>2.25&&safeBottom-safeTop>=lines.length*lineHeight;
        const points=[
          [startTopX,startTopY],
          [mix(startTopX,far,progress),mix(startTopY,endTopY,progress)],
          [mix(startBottomX,far,progress),mix(startBottomY,endBottomY,progress)],
          [startBottomX,startBottomY],
        ].map(point=>point.join(",")).join(" ");

        return <g key={item.letter+i} className={styles.spectralBand} role="button" tabIndex={0} aria-label={`${item.letter}: ${item.text}`} aria-pressed={active}
          onClick={()=>select(i)} onKeyDown={event=>{if(event.key===" "||event.key==="Enter"){event.preventDefault();select(i);}}}>
          <polygon points={points} fill={item.color} stroke={item.color} strokeWidth=".65" opacity={opened===null||active?1:.62}/>
          {rayProgress>.995&&spread>.65&&<text x={letterX} y={letterY} opacity={ease((spread-.65)/.35)} fill="#171712" textAnchor="middle" dominantBaseline="central" fontSize={letterSize} fontWeight="800" className={styles.bandLetter}>{item.letter}</text>}
          {showText&&<text className={styles.bandText} x={textX} y={textY} fill="#161612" textAnchor="middle" dominantBaseline="central" fontSize={mobile?14:19} fontWeight="700">{lines.map((line,j)=><tspan key={j} x={textX} dy={j===0?0:lineHeight}>{line}</tspan>)}</text>}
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
function CurrentsWorld({album}:{album:Album}) {
  const [choice,setChoice]=useState(0);
  return <section className={styles.currentsWorld} data-artist={album.id}><div className={styles.waveField} aria-hidden="true">{Array.from({length:20},(_,i)=><i key={i} style={{"--i":i} as CSSProperties}/>)}</div>
    <div className={styles.currentsContent}><div className={styles.currentsCopy}><span className={styles.smallCaps}>{album.artist} / {album.title}</span><h1>Find your<br/><em>frequency.</em></h1><h2>{currents[choice].title}</h2><p>{currents[choice].body}</p><Link href="/events" className={styles.worldLink}>Explore events ↗</Link></div>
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
const stations=[
 {freq:"88.4",name:"Radio Classics",artists:"Kishore Kumar · Lata Mangeshkar · Mohammed Rafi",title:"Melodies across generations",body:"The songs we grow up hearing become part of our shared culture. Yuvaan celebrates that connection across generations."},
 {freq:"92.7",name:"Bollywood FM",artists:"A. R. Rahman · Arijit Singh · Amit Trivedi",title:"A story in every song",body:"Cinema gives music, dance and storytelling a common stage. Bring that same energy to the festival."},
 {freq:"96.3",name:"Indie India",artists:"The Local Train · Indian Ocean · Prateek Kuhad · When Chai Met Toast",title:"Original voices",body:"Independent music reminds us that creativity begins with a thought, a friend and the courage to share something new."},
 {freq:"101.1",name:"Desi Underground",artists:"Seedhe Maut · DIVINE · KR$NA",title:"Make yourself heard",body:"Across languages and communities, hip-hop makes room for new perspectives and stories of our own."},
 {freq:"105.8",name:"Northeast FM",artists:"Zubeen Garg · Papon · Bhupen Hazarika · Soulmate",title:"Sounds of home",body:"From Assam to the wider Northeast, distinctive musical traditions and contemporary artists inspire our festival's cultural identity."},
];
function RadioWorld(){
 const [station,setStation]=useState(0);
 const current=stations[station];
 return <section className={styles.radioWorld}><div className={styles.radioBody}><div className={styles.radioSpeaker}/><div className={styles.radioControls}><div className={styles.frequency}><span>FM</span><strong>{current.freq}</strong><span>MHz</span></div><div className={styles.radioDial}><input aria-label="Tune radio station" type="range" min={0} max={4} step={1} value={station} onChange={e=>setStation(Number(e.target.value))}/><div>{stations.map((s,i)=><button key={s.freq} onClick={()=>setStation(i)} aria-pressed={i===station}>{s.freq}</button>)}</div></div><span className={styles.smallCaps}>YUVAAN FM · Fictional stations</span></div></div><div className={styles.radioCopy} key={station}><span className={styles.smallCaps}>{current.name}</span><h1>{current.title}</h1><p>{current.body}</p><small>{current.artists}</small></div></section>;
}
const channels=[
 {name:"Cinema",title:"Stories on screen",body:"Bollywood and regional cinema bring together music, performance, fashion and visual storytelling."},
 {name:"Rhythm",title:"Culture in motion",body:"Dance and musical traditions connect us through rhythm, movement and celebration."},
 {name:"Northeast",title:"Rooted in Assam",body:"The languages, sounds and traditions of Northeast India give our cultural festival its sense of place."},
 {name:"Yuvaan TV",title:"Made by students",body:"Yuvaan is a shared effort: a space to experiment, organise, perform, compete and experience campus culture together."},
 {name:"Live",title:"The next chapter",body:"Discover what the next edition has in store, from the events to the performances."},
];
function RootsWorld(){
 const [channel,setChannel]=useState(0);const c=channels[channel];
 return <section className={styles.tvWorld}><div className={styles.crt}><div className={styles.crtScreen}><div className={styles.crtImage} key={channel} data-channel={channel}><span className={styles.smallCaps}>CH 0{channel+1} / {c.name}</span><h1>{c.title}</h1><p>{c.body}</p>{channel===4&&<Link href="/events" className={styles.worldLink}>Explore events ↗</Link>}</div></div><div className={styles.crtButtons}><span>YUVAAN TV</span>{channels.map((ch,i)=><button key={ch.name} aria-pressed={i===channel} onClick={()=>setChannel(i)}><b>{String(i+1).padStart(2,"0")}</b> {ch.name}</button>)}<div className={styles.crtSpeaker}/></div></div></section>;
}
const pads=[{name:"Sound",title:"Build a new rhythm",body:"Technology helps us experiment with sound, performance and new ideas."},{name:"Light",title:"Make ideas visible",body:"Art and design transform a performance into an experience."},{name:"Motion",title:"Make it move",body:"Combine imagination and technical skill to create something unexpected."},{name:"Together",title:"Create beyond boundaries",body:"Collaboration brings different skills together on a single stage."}];
function DigitalWorld(){
 const [pad,setPad]=useState(0);
 return <section className={styles.digitalWorld}><div className={styles.digitalCopy}><span className={styles.smallCaps}>Daft Punk / Discovery</span><h1>Digital<br/>dreams.</h1><h2>{pads[pad].title}</h2><p>{pads[pad].body}</p></div><div className={styles.sequencer}><div className={styles.equalizer}>{Array.from({length:20},(_,i)=><i key={i} style={{"--i":i,"--h":`${25+(i*37+pad*17)%70}%`} as CSSProperties}/>)}</div><div className={styles.padGrid}>{pads.map((p,i)=><button key={p.name} aria-pressed={i===pad} onClick={()=>setPad(i)}>{p.name}</button>)}</div></div></section>;
}
const generationContent={
 "olivia-rodrigo":{title:"Be unapologetically you.",sub:"Expression without a filter",items:[["Write it","Not every idea needs to be polished. Start with a thought, a lyric, a sketch or a performance."],["Own it","Yuvaan is a place to put your individuality on stage."],["Share it","The best part of creative expression is finding someone who understands it."]]},
 "tv-girl":{title:"The moments in between.",sub:"Memories make a festival",items:[["First listens","A new song, a new friend, a new interest — the little things bring us together."],["Shared stories","Culture grows when we trade perspectives and make memories with each other."],["Keep it","The moments that stay with us are not always the ones on the main stage."]]},
 "kanye":{title:"Make your own path.",sub:"Ambition meets imagination",items:[["Dream","Start with an idea that feels bigger than the classroom."],["Build","Turn that idea into something you can show, perform or share."],["Go further","Use competition and collaboration to challenge your own limits."]]},
};
function GenerationWorld({album}:{album:Album}){
 const [selected,setSelected]=useState(0);
 const content=generationContent[album.id as keyof typeof generationContent]??generationContent["olivia-rodrigo"];
 return <section className={styles.generationWorld} data-artist={album.id}><div className={styles.generationTitle}><span className={styles.smallCaps}>{album.artist} / {album.title}</span><h1>{content.title}</h1><p>{content.sub}</p></div><div className={styles.scrapbook}>{content.items.map(([name,body],i)=><button key={name} aria-pressed={selected===i} onClick={()=>setSelected(i)} style={{"--i":i} as CSSProperties}><span className={styles.paperTape}/><strong>{name}</strong>{selected===i?<p>{body}</p>:<span>Open ↗</span>}</button>)}</div></section>;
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
    case "currents":return <CurrentsWorld album={album}/>;
    case "night":return <NightWorld album={album}/>;
    case "roots":return <RootsWorld/>;
    case "radio":return <RadioWorld/>;
    case "digital":return <DigitalWorld/>;
    case "generation":return <GenerationWorld album={album}/>;
    case "concert":return <ConcertWorld/>;
  }
}
