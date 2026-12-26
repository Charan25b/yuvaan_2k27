"use client";
import {useEffect,useRef,type CSSProperties,type RefObject} from "react";
import Image from "next/image";
import {collection,deviceNames,type Album,type Format} from "./collection";
import {Credits} from "./worlds/kit";
import {calm,gsap,useGSAP} from "./motion";
import s from "./ledge.module.css";

const order:Format[]=["notebook","record","cassette","cd","mp3","phone","radio","tv","ticket"];
const things:Partial<Record<Format,string>>={notebook:"/about/shelf/notebook.webp",radio:"/about/shelf/boombox.webp",tv:"/about/kit/television.webp"};
const shelved=order.flatMap(format=>collection.filter(item=>item.format===format));
const credit=(name:string,author:string,path:string)=><>{name} by <a href={`https://sketchfab.com/3d-models/${path}`} target="_blank" rel="noreferrer">{author}</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>, resized.</>;
const roomNotes=[
  credit("Drum kit","AlpacPoly","drum-kit-621662bcb60a442fa8eee08d3eba4fc4"),
  credit("Guitar amplifier","Víctor Hernández","guitar-amplifier-986c95d1d84e44929f6cebfc170fe71b"),
  credit("Marshall guitar amp","D3","marshall-guitar-amp-cd52e1b5299a40968f44c209899b4597"),
  credit("Old acoustic guitar","Raphael Escamilla","old-acoustic-guitar-a1ad2734fdf14d0b90e90aea8a6c1dad"),
  credit("Gretsch guitar","alekseyraysh","guitar-gretsch-602a07ce1db24ed5aa0d833c269cc917"),
  credit("Black guitar","KonstantinAg","black-guitar-befucci-4044fb4864184c0fa360bf327a84ee4d"),
  "Boombox, television, cassette player, chair, lamp, notebook, plants, wood, plaster and lighting: Poly Haven, CC0.",
  "Album covers belong to their labels.",
];

function Thing({item}:{item:Album}){
  const art=item.artwork?<Image src={item.artwork} alt="" width={176} height={176} sizes="96px" draggable={false}/>:null;
  const photo=things[item.format];
  if(photo)return <Image className={s.photo} src={photo} alt="" width={320} height={240} sizes="150px" draggable={false}/>;
  if(item.format==="ticket")return <span className={s.pass}><Image src="/about/archive/day2-concert.webp" alt="" width={176} height={100} sizes="96px" draggable={false}/><b>All access</b></span>;
  return <span className={s.media} style={{"--label":item.color} as CSSProperties}>{item.format==="record"&&<i className={s.vinyl}/>}<span className={s.case}>{art}</span></span>;
}

export default function Ledge({open,setOpen,device,setDevice,visited,onSelect,toggleRef}:{open:boolean;setOpen:(open:boolean)=>void;device:Format|null;setDevice:(format:Format|null)=>void;visited:string[];onSelect:(item:Album)=>void;toggleRef:RefObject<HTMLButtonElement|null>}){
  const root=useRef<HTMLElement>(null);
  const rail=useRef<HTMLUListElement>(null);
  const items=device?shelved.filter(item=>item.format===device):shelved;
  const slide=(way:number)=>rail.current?.scrollBy({left:way*rail.current.clientWidth*.75,behavior:calm()?"auto":"smooth"});
  const meter=useRef<HTMLDivElement>(null);
  useEffect(()=>{rail.current?.scrollTo({left:0});},[device]);
  useEffect(()=>{
    const list=rail.current,bar=meter.current;
    if(!open||!list||!bar)return;
    const update=()=>{
      const share=list.clientWidth/list.scrollWidth,room=list.scrollWidth-list.clientWidth;
      const shelf=bar.parentElement;
      bar.hidden=share>.99;
      if(shelf){shelf.dataset.back=String(list.scrollLeft>4);shelf.dataset.on=String(list.scrollLeft<room-4);}
      bar.style.setProperty("--share",share.toFixed(3));
      bar.style.setProperty("--at",(room>0?Math.min(1,Math.max(0,list.scrollLeft/room)):0).toFixed(3));
    };
    update();
    const watch=new ResizeObserver(update);
    let from:{x:number;left:number}|null=null,dragged=false;
    const wheel=(event:WheelEvent)=>{
      if(event.ctrlKey||Math.abs(event.deltaX)>Math.abs(event.deltaY)||list.scrollWidth<=list.clientWidth)return;
      event.preventDefault();
      list.scrollLeft+=event.deltaY*(event.deltaMode===1?32:1);
    };
    const grab=(event:PointerEvent)=>{dragged=false;if(event.pointerType==="mouse"&&event.button===0)from={x:event.clientX,left:list.scrollLeft};};
    const pull=(event:PointerEvent)=>{
      if(!from)return;
      const dx=event.clientX-from.x;
      if(Math.abs(dx)>6){dragged=true;list.dataset.dragging="true";}
      if(dragged)list.scrollLeft=from.left-dx;
    };
    const drop=()=>{from=null;delete list.dataset.dragging;};
    const click=(event:MouseEvent)=>{if(dragged&&event.detail){event.preventDefault();event.stopPropagation();}dragged=false;};
    watch.observe(list);list.addEventListener("scroll",update,{passive:true});
    list.addEventListener("wheel",wheel,{passive:false});list.addEventListener("pointerdown",grab);list.addEventListener("click",click,true);
    window.addEventListener("pointermove",pull);window.addEventListener("pointerup",drop);window.addEventListener("pointercancel",drop);
    return ()=>{
      watch.disconnect();list.removeEventListener("scroll",update);
      list.removeEventListener("wheel",wheel);list.removeEventListener("pointerdown",grab);list.removeEventListener("click",click,true);
      window.removeEventListener("pointermove",pull);window.removeEventListener("pointerup",drop);window.removeEventListener("pointercancel",drop);
    };
  },[open,device]);
  useGSAP(()=>{
    if(!open||calm())return;
    gsap.from("[data-plank]",{yPercent:120,duration:.7,clearProps:"transform"});
    gsap.from("[data-thing]",{y:60,rotation:i=>i%2?5:-5,autoAlpha:0,duration:.7,stagger:.035,delay:.12,ease:"back.out(1.5)",clearProps:"all"});
  },{scope:root,dependencies:[open,device],revertOnUpdate:true});
  return <section ref={root} className={s.ledge} data-open={open} aria-label="Collection">
    <header className={s.bar}>
      <button ref={toggleRef} className={s.toggle} onClick={()=>{setDevice(null);setOpen(!open);}} aria-expanded={open} aria-controls="studio-collection"><i aria-hidden="true"/>{device?deviceNames[device]:"Collection"}<span>{visited.length} of {collection.length} played</span></button>
      {device&&<button className={s.all} onClick={()=>setDevice(null)}>Show all</button>}
      <Credits notes={roomNotes}/>
    </header>
    {open&&<div className={s.shelf} id="studio-collection">
      <div className={s.plank} data-plank aria-hidden="true"/>
      <ul className={s.rail} ref={rail}>{items.map(item=><li key={item.id}><button className={s.item} data-format={item.format} data-played={visited.includes(item.id)} onClick={()=>onSelect(item)}>
        <span className={s.stand} data-thing><Thing item={item}/></span>
        <span className={s.tag}><strong>{item.title}</strong><small>{item.artwork?item.artist:item.chapter}</small>{visited.includes(item.id)&&<span className={s.hidden}>, played</span>}</span>
      </button></li>)}</ul>
      {([-1,1] as const).map(way=><button key={way} className={s.nudge} data-way={way<0?"back":"on"} onClick={()=>slide(way)} aria-label={way<0?"Scroll the collection back":"Scroll the collection forward"}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={way<0?"M15 4 7 12l8 8":"M9 4l8 8-8 8"} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/></svg></button>)}
      <div ref={meter} className={s.meter} aria-hidden="true"><i/></div>
    </div>}
  </section>;
}
