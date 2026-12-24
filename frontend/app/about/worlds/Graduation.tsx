"use client";
import {useCopy,usePage,useSay} from "@/components/content/ContentProvider";
import {useRef,useState,type ReactNode} from "react";
import {pop} from "./fonts";
import {Shot,type ArchiveId} from "./archive";
import {Credits} from "./kit";
import {useStage} from "../motion";
import s from "./graduation.module.css";

const INK="#3b1550";
const P=({d,f="none",w=3}:{d:string;f?:string;w?:number})=><path d={d} fill={f} stroke={INK} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round"/>;
const Star=({x,y,r=14,f="#ffe08a"}:{x:number;y:number;r?:number;f?:string})=><path transform={`translate(${x} ${y}) scale(${r/14})`} d="M0-14 4-4.5 14-4 6 2.5 9 13 0 7-9 13-6 2.5-14-4-4-4.5Z" fill={f} stroke={INK} strokeWidth="2.4" strokeLinejoin="round"/>;
const Tree=({x,y,h=1}:{x:number;y:number;h?:number})=><g transform={`translate(${x} ${y}) scale(${h})`}><P d="M0 0V-26"/><path d="M0-74c20 0 28 18 20 30 10 12-4 24-20 20-16 4-30-8-20-20-8-12 0-30 20-30Z" fill="#3f8f86" stroke={INK} strokeWidth="3"/><path d="M-8-60c4-6 10-7 14-5" fill="none" stroke="#a9dcc0" strokeWidth="4" strokeLinecap="round"/></g>;
const Person=({x,y,c="#f3c6b2"}:{x:number;y:number;c?:string})=><g transform={`translate(${x} ${y})`}><P d="M-6 0c0-16 12-16 12 0Z" f={c} w={2.4}/><circle cy="-17" r="5" fill={INK}/></g>;

function Island({tone,children,seed=0}:{tone:[string,string,string];children?:ReactNode;seed?:number}){
  const drop=seed%2?"M70 250C120 330 190 352 236 432 266 486 300 476 330 420 372 344 480 338 530 250Z":"M70 250C96 312 172 322 206 392 238 460 288 500 318 440 350 372 470 356 530 250Z";
  return <svg viewBox="0 0 600 500" className={s.islandArt} aria-hidden="true">
    <path d={drop} fill={tone[1]} stroke={INK} strokeWidth="4" strokeLinejoin="round"/>
    <clipPath id={`earth-${seed}`}><path d={drop}/></clipPath>
    <g clipPath={`url(#earth-${seed})`} fill="none" stroke={tone[2]} strokeWidth="13"><path d="M40 296c120 34 200-12 300 10s160-4 220-16M60 346c120 30 180-10 270 6s150 0 190-10M140 398c80 22 150-4 260 2M190 446c60 14 120 0 180 0"/></g>
    <path d="M52 250C52 214 150 200 300 200S548 214 548 250 450 288 300 288 52 286 52 250Z" fill={tone[0]} stroke={INK} strokeWidth="4"/>
    <path d="M96 246c40-22 110-30 180-30" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="7" strokeLinecap="round"/>
    {children}
  </svg>;
}
const art:Record<string,ReactNode>={
  "2016":<Island seed={1} tone={["#86c7a0","#d9718a","#f0a08e"]}><P d="M196 236V120h208v116Z" f="#7b3f8f"/><P d="M180 124 300 62l120 62Z" f="#f4694d"/><P d="M220 104 300 62l80 42" /><P d="M172 238h256v18H172Z" f="#f7cf74"/>{[214,246,354,386].map((x,i)=><g key={x}><circle cx={x} cy={142} r="13" fill={i%2?"#fff3e0":"#f4694d"} stroke={INK} strokeWidth="3"/><P d={`M${x} 155v14`} w={2}/></g>)}<Person x={270} y={236}/><Person x={300} y={236} c="#f7cf74"/><Person x={330} y={236}/><Tree x={118} y={246}/><Tree x={478} y={250} h={.8}/></Island>,
  "2017":<Island seed={2} tone={["#f0b36e","#9a4f9d","#c479ae"]}><P d="M300 236C250 196 170 196 130 214V96c40-18 120-18 170 22Z" f="#fff1dc"/><P d="M300 236c50-40 130-40 170-22V96c-40-18-120-18-170 22Z" f="#fbdcc4"/><P d="M154 122c40-10 86-4 122 18M154 148c40-10 86-4 122 18M154 174c40-10 86-4 122 18" w={2.4}/><P d="M330 138c30-20 74-28 114-20v56c-40-8-84 0-114 20Z" f="#f4694d"/><P d="M300 118V236"/><P d="M404 88v52l12-10 12 12V84Z" f="#ffe08a"/><Star x={96} y={150}/><Star x={510} y={120} r={18}/></Island>,
  "2018":<Island seed={3} tone={["#7fbfd0","#c95a7b","#ec93a0"]}><P d="M190 246C230 180 210 130 250 74"/><P d="m250 74-36-24 22-38 46 14 12 44Z" f="#ffe08a"/><P d="m214 50 80 20M236 12l14 62" w={2.4}/><P d="M390 246c-20-60 20-90 0-130"/><P d="m390 116-30-34 34-34 36 32Z" f="#f4694d"/><P d="M360 82h70M394 48l-4 68" w={2.4}/><Person x={190} y={250}/><Person x={390} y={250} c="#ffe08a"/><Tree x={300} y={244} h={1.1}/><Tree x={486} y={250} h={.7}/></Island>,
  "2019":<Island seed={4} tone={["#94c98a","#b2578f","#d98ab0"]}><P d="M120 244V120M480 244V110"/><P d="M120 124c90 60 270 60 360-10" />{[[170,152,"#f4694d"],[232,170,"#ffe08a"],[298,175,"#fff1dc"],[364,168,"#f4694d"],[426,146,"#ffe08a"]].map(([x,y,c])=><g key={x as number}><P d={`M${x} ${y}v10`} w={2}/><P d={`M${Number(x)-15} ${Number(y)+10}h30v24q-15 12-30 0Z`} f={c as string}/></g>)}{[230,262,294,326,358].map((x,i)=><Person key={x} x={x} y={248+(i%2)*6} c={i%2?"#ffe08a":"#f3c6b2"}/>)}</Island>,
  "2020–22":<svg viewBox="0 0 600 500" className={s.islandArt} aria-hidden="true"><g fill="#fff" fillOpacity=".12" stroke="#fff3e0" strokeWidth="3.5" strokeDasharray="3 13" strokeLinecap="round"><ellipse cx="190" cy="230" rx="110" ry="24"/><path d="M84 236c30 60 80 60 104 130 20-60 78-70 108-130"/><ellipse cx="420" cy="160" rx="84" ry="18"/><path d="M340 164c24 46 60 48 80 100 14-50 60-60 80-100"/><ellipse cx="410" cy="350" rx="92" ry="20"/><path d="M322 354c24 46 70 48 88 100 16-50 66-60 88-100"/></g></svg>,
  "2023":<Island seed={5} tone={["#f2a65a","#d6455a","#f2816b"]}><circle cx="300" cy="196" r="104" fill="#ffd45e" stroke={INK} strokeWidth="4"/>{Array.from({length:11},(_,i)=>{const a=Math.PI+i*Math.PI/10;return <P key={i} w={6} d={`M${300+122*Math.cos(a)} ${196+122*Math.sin(a)}L${300+(i%2?148:172)*Math.cos(a)} ${196+(i%2?148:172)*Math.sin(a)}`}/>;})}<path d="M52 250C52 214 150 200 300 200S548 214 548 250 450 288 300 288 52 286 52 250Z" fill="#f2a65a" stroke={INK} strokeWidth="4"/><P d="M80 232c40-30 70-6 98-22s50-14 80 4c34-22 80-20 110 0 40-16 100-14 150 18" f="#7b3f8f"/><Tree x={120} y={260} h={.8}/><Tree x={472} y={262} h={.9}/><Person x={286} y={262}/><Person x={312} y={264} c="#ffe08a"/></Island>,
  "2024":<Island seed={6} tone={["#8fc6b0","#8a4aa3","#b77fc6"]}><P d="M392 240 412 130 432 240M372 240h80"/>{Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return <g key={i}><P d={`M412 122L${412+74*Math.cos(a)} ${122+74*Math.sin(a)}`} w={2.6}/><circle cx={412+82*Math.cos(a)} cy={122+82*Math.sin(a)} r="12" fill={["#f4694d","#ffe08a","#fff1dc","#7fbfd0"][i%4]} stroke={INK} strokeWidth="3"/></g>;})}<circle cx="412" cy="122" r="74" fill="none" stroke={INK} strokeWidth="3.4"/><P d="M130 240V158h160v82Z" f="#fff1dc"/><P d="M116 160 210 84l94 76Z" f="#f4694d"/><P d="M162 122 178 240M210 84V240M258 122 242 240" /><P d="M210 84V56l28 10-28 10" f="#ffe08a"/><Person x={330} y={256}/></Island>,
  "2025":<Island seed={7} tone={["#7e6bb8","#c14f7f","#e58aa0"]}><P d="M150 240V84h300v156Z" f="#2a1140"/><P d="M150 84h300v16H150Z" f="#b9a5d6"/>{[186,244,300,356,414].map((x,i)=><g key={x}><path d={`M${x} 104 ${x-28+(i-2)*8} 226h56Z`} fill={["#f4694d","#ffe08a","#ff8fc0","#7fe0e0","#ffe08a"][i]} opacity=".62"/><circle cx={x} cy="104" r="8" fill="#fff1dc" stroke={INK} strokeWidth="3"/></g>)}<P d="M136 230h328v20H136Z" f="#f7cf74"/>{[240,272,304,336,364].map(x=><Person key={x} x={x} y={228} c="#1b0a29"/>)}{Array.from({length:12},(_,i)=><Person key={i} x={130+i*31} y={272+(i%3)*4} c={i%2?"#f3c6b2":"#ffe08a"}/>)}</Island>,
  "2026":<Island seed={8} tone={["#9c93b5","#6b4a86","#8a6ba5"]}><P d="M244 226V126h34v100ZM322 226V126h34v100Z" f="#fff1dc" w={4}/><Tree x={138} y={246} h={.7}/><Tree x={470} y={248} h={.7}/></Island>,
  "2027":<Island seed={9} tone={["#ffd45e","#e0393e","#f4694d"]}><P d="M300 12l26 46 52-26-6 54 66-6-40 50 58 26-60 26 28 46H176l30-46-62-26 58-26-40-50 66 6-6-54 52 26Z" f="#fff1dc" w={4}/><P d="M300 50l16 30 34-14-4 34 42 0-26 32 34 18-38 16 14 30H228l16-30-38-16 34-18-26-32h42l-4-34 34 14Z" f="#e0393e"/><P d="M274 218v-72h52v72Z" f="#2a1140"/><Star x={104} y={184} r={20}/><Star x={492} y={170} r={24}/><Person x={300} y={256}/><Person x={336} y={262} c="#ffe08a"/><Person x={262} y={262}/></Island>,
};
const yearsCopy:{year:string;title:string;text:string;photos?:ArchiveId[]}[]=[
  {year:"2016",title:"First on record",text:"12–14 February. Singing, group dance, painting, stories and quizzes, set down in the institute’s annual report.",photos:["earlyStage"]},
  {year:"2017",title:"Genesis",text:"3–4 March. IIITG releases its first yearbook, Genesis, on the Yuvaan stage.",photos:["yearbook"]},
  {year:"2018",title:"Three days in March",text:"16–18 March. The dates are on record. The photographs are still missing."},
  {year:"2019",title:"Back again",text:"8–10 March. The last documented edition before the break."},
  {year:"2020–22",title:"The gap",text:"The 2020 and 2021 editions are understood to have been postponed during the pandemic. Records for 2022 have not surfaced."},
  {year:"2023",title:"Sunrise",text:"4–5 March. The fifth edition: ten-plus events, twenty-plus competitions and over sixty participants from other institutions.",photos:["group","regionalDance"]},
  {year:"2024",title:"Enchanted Carnival Escapade",text:"The sixth edition ran three days and closed with Elina Chauhan, according to the organisers’ recap."},
  {year:"2025",title:"Two days, on camera",text:"Photographed on 1 and 2 March: bands, dance crews, a quiz, cricket and a DJ set.",photos:["day1Banner","crowdLights"]},
  {year:"2026",title:"Paused",text:"The main festival did not take place."},
  {year:"2027",title:"The return",text:"A Comic-Con themed Yuvaan is planned."},
];
const Cloud=({className}:{className:string})=><svg className={className} viewBox="0 0 520 170" aria-hidden="true"><path d="M20 150c-26-40 18-74 56-60C82 40 150 20 186 56c26-52 112-52 130 0 44-26 96 4 92 46 50-14 92 14 88 48Z" fill="#f7b3b0"/><path d="M60 150c-10-28 24-44 50-32 14-36 62-38 82-8 30-34 84-28 96 8 34-14 72 2 74 32Z" fill="#ffd9c0"/></svg>;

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
    from(".stop[data-current=\"true\"] .island>svg",{y:46,scale:.94,transformOrigin:"50% 100%",duration:1.1},at-.15);
    if(first){from(".sky",{yPercent:14,scale:1.12,duration:1.8},0);from(".title",{y:-30,autoAlpha:0},.4);from(".years button",{y:36,autoAlpha:0,stagger:.035},.7);}
  });
  return <section ref={root} className={s.world} style={{"--i":index} as React.CSSProperties}
    onKeyDown={e=>{if(e.key==="ArrowRight")go(index+1);if(e.key==="ArrowLeft")go(index-1);}}
    onPointerDown={e=>{start.current=e.pointerType==="touch"?e.clientX:null;}}
    onPointerUp={e=>{if(start.current!==null){const d=e.clientX-start.current;if(Math.abs(d)>54)go(index+(d<0?1:-1));}start.current=null;}}>
    <div className={s.sky} aria-hidden="true">
      <svg className={s.sun} viewBox="0 0 400 400"><circle cx="200" cy="200" r="190" fill="#ffb56b"/><circle cx="200" cy="200" r="150" fill="#ffd07a"/><circle cx="200" cy="200" r="106" fill="#ffe9a6"/></svg>
      <div className={s.far}>{[0,1,2].map(i=><svg key={i} viewBox="0 0 1600 340" preserveAspectRatio="none"><path d="M0 340V210l90-60 80 40 120-110 130 120 90-50 140 90 110-100 160 110 120-70 140 60 130-110 120 90 100-40 70 40v130Z" fill="#8d3f8c"/><path d="M0 340v-60l200-40 180 46 220-60 240 60 210-46 240 50 170-30 140 30v50Z" fill="#6c2c7c"/><g fill="#542067"><path d="M430 300v-86h44v-22h150v22h44v86ZM980 300v-60h28v-20h96v20h28v60Z"/><path d="M536 192v-26h26v26"/></g><g fill="#ffd07a">{Array.from({length:18},(_,k)=><rect key={k} x={446+(k%9)*24} y={228+Math.floor(k/9)*28} width="10" height="13"/>)}</g></svg>)}</div>
      <div className={s.clouds}>{Array.from({length:7},(_,i)=><Cloud key={i} className={s[`cloud${i%3}`]}/>)}</div>
    </div>
    <h1 className={s.title}>{say("Yuvaan, year by year")}</h1>
    <div className={s.track}>
      <svg className={s.flight} viewBox="0 0 10000 300" preserveAspectRatio="none" aria-hidden="true"><path d={`M0 170${Array.from({length:10},(_,i)=>`Q${i*1000+500} ${i%2?20:290} ${(i+1)*1000} 170`).join("")}`} fill="none" stroke="#fff3e0" strokeWidth="3" strokeDasharray="2 16" strokeLinecap="round" vectorEffect="non-scaling-stroke"/></svg>
      {years.map((item,i)=><article key={item.year} className={s.stop} data-current={i===index} data-gap={item.year==="2020–22"} aria-hidden={i!==index} inert={i!==index}>
        <div className={s.island}>{art[item.year]}{item.photos?.map((id,k)=><div key={id} className={s.billboard} data-k={k}><Shot id={id} sizes="(max-width: 800px) 60vw, 26vw"/></div>)}</div>
        <div className={s.text}><strong className={pop.className}>{item.year}</strong><h2 className={pop.className}>{item.title}</h2><p>{item.year==="2027"&&`${site.dates}, ${site.campus}. `}{item.text}</p></div>
      </article>)}
    </div>
    <nav className={s.years} aria-label="Years"><button onClick={()=>go(index-1)} disabled={!index} aria-label="Previous year">←</button><div>{years.map(({year},i)=><button key={year} aria-pressed={index===i} onClick={()=>setIndex(i)}>{year}</button>)}</div><button onClick={()=>go(index+1)} disabled={index===years.length-1} aria-label="Next year">→</button></nav>
    <Credits photos={years.flatMap(y=>y.photos??[])} facts={["early","yearbook","y2018","y2019","sunrise","recap24"]} notes={["Landscape and islands: original illustration."]}/>
  </section>;
}
