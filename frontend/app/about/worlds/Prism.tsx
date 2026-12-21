"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { spectrum } from "../collection";
import styles from "../studio.module.css";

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

export default function PrismWorld() {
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
    const to=spectrum.map((_,i)=>opened===null?1:(i===opened?(mobile?5.0:4.1):.65));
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

  if(mobile){
    const entryProgress=ease((elapsed-180)/900);
    const refraction=ease((elapsed-1080)/740);
    const open=ease((elapsed-1820)/2380);
    const endY=560;
    const exitXs=spectrum.map((_,i)=>194+i*1.8).concat(204.8);
    const xBounds=[16];
    weights.forEach(weight=>xBounds.push(xBounds[xBounds.length-1]+weight/totalWeight*398));
    return <section className={styles.prismWorld} aria-label="Yuvaan's editorial values">
      <svg className={styles.prismMobileSvg} viewBox="0 0 430 590" role="group" aria-label="Select a ray to reveal the Yuvaan message">
        <path d="M32 76 L164 124" stroke="#fff9e8" strokeWidth="2" pathLength={1} strokeDasharray="1" strokeDashoffset={1-entryProgress}/>
        <path d="M208 45 L301 205 L115 205Z" fill="#0c1011" stroke="#dce1e2" strokeWidth="1.8" opacity={ease((elapsed-580)/650)}/>
        <path d="M164 124 L199 205" stroke="white" strokeWidth="2" pathLength={1} strokeDasharray="1" strokeDashoffset={1-refraction}/>
        {spectrum.map((item,i)=>{
          const progress=ease((elapsed-1820-i*120)/1150);
          const left=mix(exitXs[i],xBounds[i],open),right=mix(exitXs[i+1],xBounds[i+1],open);
          const points=`${exitXs[i]},205 ${mix(exitXs[i],left,progress)},${mix(205,endY,progress)} ${mix(exitXs[i+1],right,progress)},${mix(205,endY,progress)} ${exitXs[i+1]},205`;
          const atY=(y:number)=>(y-205)/(endY-205);
          const centerAt=(y:number)=>mix((exitXs[i]+exitXs[i+1])/2,(left+right)/2,atY(y));
          const width=right-left;
          const active=opened===i;
          const lines=split(item.text,19);
          if(!progress)return null;
          return <g key={i} role="button" tabIndex={0} className={styles.spectralBand} aria-label={`${item.letter}: ${item.text}`} aria-pressed={active} onClick={()=>select(i)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();select(i);}}}>
            <clipPath id={`mobile-band-${i}`}><polygon points={points}/></clipPath>
            <polygon points={points} fill={item.color} stroke={item.color} strokeWidth=".6" opacity={opened===null||active?1:.78}/>
            {progress>.99&&open>.85&&<text x={centerAt(endY-18)} y={endY-18} fill="#111" fontWeight="800" textAnchor="middle" fontSize={Math.min(40,width*.60)}>{item.letter}</text>}
            {active&&weights[i]>2.4&&<text x={centerAt(endY-50-(lines.length-1)*16)} y={endY-50-(lines.length-1)*16} textAnchor="middle" fontSize="15" fontWeight="700" fill="#151515" clipPath={`url(#mobile-band-${i})`}>{lines.map((line,j)=><tspan key={j} x={centerAt(endY-50-(lines.length-1-j)*16)} dy={j===0?0:16}>{line}</tspan>)}</text>}
          </g>
        })}
      </svg>
      <div className={styles.prismHint}><span>YUVAAN · IIIT GUWAHATI</span><p>{opened===null?"Select a ray to explore.":"Editorial values · select another ray."}</p></div>
      {elapsed<prismDuration&&<button className={styles.prismSkip} onClick={()=>{skipReveal.current=true;setElapsed(prismDuration);}}>Skip introduction</button>}
    </section>;
  }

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
        const progress=ease((elapsed-1820-i*120)/1150);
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
        const textLeft=far-(mobile?160:235);
        const textX=(textLeft+textRight)/2;
        const safeTop=Math.max(topAt(textLeft),topAt(textRight));
        const safeBottom=Math.min(bottomAt(textLeft),bottomAt(textRight));
        const lines=split(item.text,mobile?16:19);
        const lineHeight=mobile?16:20;
        const textY=(safeTop+safeBottom)/2-(lines.length-1)*lineHeight/2;
        const showText=active&&weights[i]>2.25;
        const points=[
          [startTopX,startTopY],
          [mix(startTopX,far,progress),mix(startTopY,endTopY,progress)],
          [mix(startBottomX,far,progress),mix(startBottomY,endBottomY,progress)],
          [startBottomX,startBottomY],
        ].map(point=>point.join(",")).join(" ");

        return <g key={item.letter+i} className={styles.spectralBand} role="button" tabIndex={0} aria-label={`${item.letter}: ${item.text}`} aria-pressed={active}
          onClick={()=>select(i)} onKeyDown={event=>{if(event.key===" "||event.key==="Enter"){event.preventDefault();select(i);}}}>
          <clipPath id={`band-clip-${i}`}><polygon points={points}/></clipPath>
          <polygon points={points} fill={item.color} stroke={item.color} strokeWidth=".65" opacity={opened===null||active?1:.62}/>
          {rayProgress>.995&&spread>.65&&<text x={letterX} y={letterY} opacity={ease((spread-.65)/.35)} fill="#171712" textAnchor="middle" dominantBaseline="central" fontSize={letterSize} fontWeight="800" className={styles.bandLetter}>{item.letter}</text>}
          {showText&&<text className={styles.bandText} clipPath={`url(#band-clip-${i})`} x={textX} y={textY} fill="#161612" textAnchor="middle" dominantBaseline="central" fontSize={mobile?14:17} fontWeight="700">{lines.map((line,j)=><tspan key={j} x={textX} dy={j===0?0:lineHeight}>{line}</tspan>)}</text>}
        </g>;
      })}
    </svg>
    <div className={styles.prismHint}><span>YUVAAN · IIIT GUWAHATI</span><p>{opened===null?"Select a colour to discover what makes us Yuvaan.":"Editorial values · select another ray."}</p></div>
    {elapsed<prismDuration&&<button className={styles.prismSkip} onClick={()=>{skipReveal.current=true;setElapsed(prismDuration);}}>Skip introduction</button>}
  </section>;
}

