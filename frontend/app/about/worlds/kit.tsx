"use client";
import {useEffect,useRef,type CSSProperties,type ReactNode} from "react";
import {photoCredit,usePhotos,type ArchiveId} from "./archive";
import {sources,sourceNames} from "./evidence";
import k from "./kit.module.css";

export function Credits({photos=[],facts=[],notes=[],tone="dark"}:{photos?:readonly ArchiveId[];facts?:readonly (keyof typeof sources)[];notes?:readonly ReactNode[];tone?:"dark"|"light"}){
  const dialog=useRef<HTMLDialogElement>(null);
  const shots=usePhotos();
  return <>
    <button type="button" className={k.creditsButton} data-tone={tone} onClick={()=>dialog.current?.showModal()}>Sources</button>
    <Sheet dialog={dialog} label="Sources and credits" className={k.credits}>
      <h2>Sources and credits</h2>
      {facts.length>0&&<><h3>Facts</h3><ul>{facts.map(id=><li key={id}><a href={sources[id]} target="_blank" rel="noreferrer">{sourceNames[id]}</a></li>)}</ul></>}
      {photos.length>0&&<><h3>Photographs</h3><ul>{Array.from(new Set(photos)).map(id=>{const item=photoCredit(shots[id]);return <li key={id}>{item.label}. {item.href?<a href={item.href} target="_blank" rel="noreferrer">{item.credit}</a>:item.credit}</li>;})}</ul></>}
      {notes.length>0&&<><h3>Artwork</h3><ul>{notes.map((note,i)=><li key={i}>{note}</li>)}</ul></>}
    </Sheet>
  </>;
}

export function Sheet({dialog,label,className,children,onClose}:{dialog:React.RefObject<HTMLDialogElement|null>;label:string;className?:string;children:ReactNode;onClose?:()=>void}){
  useEffect(()=>{
    const node=dialog.current;
    if(!node)return;
    const stop=(event:KeyboardEvent)=>{if(event.key==="Escape")event.stopPropagation();};
    node.addEventListener("keydown",stop);
    return ()=>node.removeEventListener("keydown",stop);
  },[dialog]);
  return <dialog ref={dialog} aria-label={label} className={`${k.sheet} ${className??""}`} onClose={onClose} onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close();}}>
    <div className={k.sheetBody}>{children}</div>
    <button type="button" className={k.sheetClose} onClick={()=>dialog.current?.close()} aria-label="Close">×</button>
  </dialog>;
}

export function Piece({src,className,style}:{src:string;className?:string;style?:CSSProperties}){
  // eslint-disable-next-line @next/next/no-img-element -- decorative alpha cutouts, already optimised
  return <img src={`/about/kit/${src}.webp`} alt="" aria-hidden="true" className={className} style={style} draggable={false} loading="lazy" decoding="async"/>;
}
