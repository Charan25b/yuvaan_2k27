"use client";
import {lazy,Suspense} from "react";
import {CopyScope} from "@/components/content/ContentProvider";
import type {Album} from "./collection";
import styles from "./studio.module.css";
const loaders={
 "pink-floyd":()=>import("./worlds/Prism"),
 "linkin-park":()=>import("./worlds/Hybrid"),
 "nirvana":()=>import("./worlds/Nirvana"),
 "arctic-monkeys":()=>import("./worlds/AM"),
 "tame-impala":()=>import("./worlds/Currents"),
 kanye:()=>import("./worlds/Graduation"),
 "daft-punk":()=>import("./worlds/Discovery"),
 "chase-atlantic":()=>import("./worlds/Chase"),
 weeknd:()=>import("./worlds/Balloons"),
 "olivia-rodrigo":()=>import("./worlds/Guts"),
 "tv-girl":()=>import("./worlds/TVGirl"),
 "indian-radio":()=>import("./worlds/Radio"),
 roots:()=>import("./worlds/CRT"),
 encore:()=>import("./worlds/Encore"),
};
const Notebook=lazy(()=>import("./worlds/Notebook"));
const worlds=Object.fromEntries(Object.entries(loaders).map(([id,load])=>[id,lazy(load)])) as Record<keyof typeof loaders,React.LazyExoticComponent<()=>React.JSX.Element>>;
export function preloadWorld(id:string){
  const load=loaders[id as keyof typeof loaders];
  if(load)void load();
}
export default function Worlds({album,onClose}:{album:Album;onClose:()=>void}){
 const World=worlds[album.id as keyof typeof worlds];
 return <CopyScope value={album.id}><Suspense fallback={<div role="status" className={styles.opening}>Opening {album.title}…</div>}>{album.id==="culture"?<Notebook close={onClose}/>:World&&<World/>}</Suspense></CopyScope>;
}
