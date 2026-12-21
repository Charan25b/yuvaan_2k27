"use client";
import {useState} from "react";
import MetalOrb from "./MetalOrb";
import {ArchivePhoto} from "./archive";
import {Evidence,sources} from "./evidence";
import s from "./worlds.module.css";
const lenses=[["Fine arts","4 March 2023","The Fine Arts Club organised face painting during Sunrise.",sources.arts],["Sequential art","5 March 2023","The Fine Arts Club held a comic strip and manga-making competition.",sources.arts],["Photography","2023","Canon conducted a photography workshop at the festival.",sources.sunrise]];
export default function Currents(){
 const [active,setActive]=useState(0);
 const [center,setCenter]=useState([630,290]);
 return <section className={s.currents} onPointerMove={e=>{if(e.pointerType==="mouse"){const b=e.currentTarget.getBoundingClientRect();setCenter([600+(e.clientX/b.width-.5)*130,300+((e.clientY-b.top)/b.height-.5)*90]);}}}>
 <svg className={s.flow} viewBox="0 0 1200 680" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{Array.from({length:74},(_,i)=>{const y=i*13-120;const d=y-center[1];const bend=Math.sign(d||1)*105*Math.exp(-d*d/18000);return <path key={i} d={`M-20 ${y} C260 ${y+65}, 420 ${y+bend}, ${center[0]} ${y+bend} S1000 ${y-55},1240 ${y+50}`} fill="none" stroke={i%5===0?"#e3a4a7":"#ad9ecb"} strokeWidth={i%5===0?1.9:1.15}/>})}</svg><MetalOrb x={center[0]} y={center[1]}/><header><span>CURRENTS / FINE ARTS</span><h1>Creative<br/> currents</h1></header><nav className={s.lenses} aria-label="Creative activities">{lenses.map(([name],i)=><button key={name} aria-pressed={i===active} onClick={()=>setActive(i)}>{name}</button>)}</nav><article className={s.lensDetail}><span>{lenses[active][1]}</span><h2>{lenses[active][0]}</h2><p>{lenses[active][2]}</p><Evidence href={lenses[active][3]}/><ArchivePhoto id={active===0?"archive23Craft":active===1?"day1CreativeWork":"archive23Recording"} className={s.lensPhoto}/></article></section>
}
