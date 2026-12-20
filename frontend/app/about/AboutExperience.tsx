"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { collection, deviceNames, type Album, type Format } from "./collection";
import { useSoundtrack } from "./useSoundtrack";
import Worlds from "./Worlds";
import styles from "./studio.module.css";

const Room=dynamic(()=>import("./Room3D"),{ssr:false,loading:()=>null});
const motionSubscribe=(fn:()=>void)=>{const query=matchMedia("(prefers-reduced-motion: reduce)");query.addEventListener("change",fn);return ()=>query.removeEventListener("change",fn);};
const motionSnapshot=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const serverSnapshot=()=>false;
type Phase="room"|"approach"|"world"|"return";

class SceneBoundary extends Component<{children:ReactNode;onError:()=>void},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){this.props.onError();}
  render(){return this.state.failed?null:this.props.children;}
}

export default function AboutExperience() {
  const reduced=useSyncExternalStore(motionSubscribe,motionSnapshot,serverSnapshot);
  const [phase,setPhase]=useState<Phase>("room");
  const [album,setAlbum]=useState<Album|null>(null);
  const [visited,setVisited]=useState<string[]>([]);
  const [collectionOpen,setCollectionOpen]=useState(false);
  const [device,setDevice]=useState<Format|null>(null);
  const [stored,setStored]=useState(false);
  const [ready,setReady]=useState(false);
  const [fallback,setFallback]=useState(false);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const worldRef=useRef<HTMLDivElement>(null);
  const collectionButton=useRef<HTMLButtonElement>(null);
  const audio=useSoundtrack(phase==="world"&&album?album.track:0);
  const clear=()=>{if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}};
  const onReady=useCallback(()=>setReady(true),[]);
  const onUnavailable=useCallback(()=>setFallback(true),[]);

  const navigate=useCallback((item:Album)=>{
    clear();
    setCollectionOpen(false);
    setDevice(null);
    setAlbum(item);
    setVisited(old=>old.includes(item.id)?old:[...old,item.id]);
    window.history.pushState(null,"",`#${item.id}`);
    if(reduced||fallback){setPhase("world");return;}
    setPhase("approach");
    timer.current=setTimeout(()=>{setPhase("world");timer.current=null;},1400);
  },[reduced,fallback]);

  const toStudio=useCallback(()=>{
    clear();
    window.history.pushState(null,"",window.location.pathname+window.location.search);
    if(reduced||fallback){setAlbum(null);setPhase("room");return;}
    setPhase("return");
    timer.current=setTimeout(()=>{setAlbum(null);setPhase("room");timer.current=null;},1100);
  },[reduced,fallback]);

  const onDevice=useCallback((format:Format)=>{
    const items=collection.filter(a=>a.format===format);
    if(items.length===1){navigate(items[0]);return;}
    setDevice(format);setCollectionOpen(true);
  },[navigate]);
  useEffect(()=>{
    const task=window.setTimeout(()=>{try{const saved=JSON.parse(localStorage.getItem("yuvaan-studio-visits")??"[]");if(Array.isArray(saved))setVisited(old=>Array.from(new Set([...old,...saved.filter((x:unknown)=>typeof x==="string"&&collection.some(a=>a.id===x))])));}catch{}
    setStored(true);},0);return ()=>clearTimeout(task);
  },[]);
  useEffect(()=>{if(stored)try{localStorage.setItem("yuvaan-studio-visits",JSON.stringify(visited));}catch{}},[stored,visited]);
  useEffect(()=>{
    const readLocation=()=>{
      clear();
      const item=collection.find(x=>x.id===window.location.hash.slice(1));
      setAlbum(item??null);setPhase(item?"world":"room");
      if(item)setVisited(old=>old.includes(item.id)?old:[...old,item.id]);
    };
    readLocation();
    window.addEventListener("popstate",readLocation);
    window.addEventListener("hashchange",readLocation);
    return ()=>{clear();window.removeEventListener("popstate",readLocation);window.removeEventListener("hashchange",readLocation);};
  },[]);

  useEffect(()=>{
    if(ready||fallback)return;
    const timeout=setTimeout(()=>setFallback(true),12000);
    return ()=>clearTimeout(timeout);
  },[ready,fallback]);

  useEffect(()=>{
    if(phase==="world")worldRef.current?.focus();
    if(phase==="room"&&visited.length>0)collectionButton.current?.focus({preventScroll:true});
  },[phase,visited.length]);

  useEffect(()=>{
    const listener=(event:KeyboardEvent)=>{
      if(event.key!=="Escape")return;
      if(collectionOpen){setCollectionOpen(false);collectionButton.current?.focus();return;}
      if(phase==="world"||phase==="approach")toStudio();
    };
    window.addEventListener("keydown",listener);return ()=>window.removeEventListener("keydown",listener);
  },[collectionOpen,phase,toStudio]);

  return <div className={styles.studio} data-native-cursor data-phase={phase} data-ready={ready} data-fallback={fallback}>
    <div className={styles.roomLayer} aria-hidden={phase==="world"}>
      <div className={styles.roomFallback}/>
      {!fallback&&<SceneBoundary onError={onUnavailable}><Room paused={phase==="world"&&ready} target={phase==="approach"||phase==="world"?album:null} interactive={phase==="room"&&!collectionOpen} reduced={reduced} onSelect={navigate} onDevice={onDevice} onReady={onReady} onUnavailable={onUnavailable} /></SceneBoundary>}
      {fallback&&phase==="room"&&collection.filter((item,i)=>collection.findIndex(a=>a.fallback.join()===item.fallback.join())===i).map(item=><button key={item.id} className={styles.hotspot} data-format={item.format} style={{left:`${item.fallback[0]}%`,top:`${item.fallback[1]}%`,backgroundImage:item.format==="record"&&item.artwork?`url("${item.artwork}")`:undefined}} onClick={()=>["mp3","phone"].includes(item.format)?onDevice(item.format):navigate(item)} aria-label={`Open ${item.title}`}>{item.format!=="record"&&<span className={styles.hotspotDot}/>}<span className={styles.hotspotTip}>{item.title}</span></button>)}
      {!ready&&!fallback&&<div className={styles.loading}>Preparing the studio…</div>}
    </div>
    {phase==="room"&&<h1 className={styles.srOnly}>About Yuvaan</h1>}
    {phase==="approach"&&album&&<div className={styles.approachLabel}><div className={styles.mediaTransition} data-format={album.format}><i/><b/></div><strong>{album.title}</strong><span>{album.artist}</span></div>}
    {phase==="world"&&album&&<div ref={worldRef} className={styles.worldLayer} tabIndex={-1}><Worlds key={album.id} album={album}/></div>}
    {(phase==="approach"||phase==="return")&&<div className={`${styles.curtain} ${phase==="return"?styles.curtainReturn:""}`} aria-hidden="true"/>}
    {phase==="world"&&<button className={styles.backButton} onClick={toStudio}>← Back to studio</button>}

    {phase==="room"&&<div className={styles.collectionControls}>
      <button ref={collectionButton} className={styles.collectionButton} onClick={()=>{setDevice(null);setCollectionOpen(!collectionOpen);}} aria-expanded={collectionOpen} aria-controls="studio-collection"><span className={styles.discIcon}/> <span>Collection</span> <span className={styles.collectionCount}>{visited.length}/{collection.length}</span></button>
      {collectionOpen&&<div className={styles.collectionDrawer} id="studio-collection" aria-label="Studio collection">
        <div className={styles.collectionHeader}><strong>{device?deviceNames[device]:"Choose your sound"}</strong><button aria-label="Close collection" onClick={()=>{setCollectionOpen(false);collectionButton.current?.focus();}}>×</button></div>
        {device&&<div className={styles.devicePicker} data-format={device}><div className={styles.deviceVisual}/><p>{device==="record"?"Choose a vinyl to play":device==="cassette"?"Choose a cassette to insert":device==="cd"?"Choose a disc":device==="mp3"?"Choose an album on the player":"Choose a playlist track"}</p></div>}
        {collection.filter(a=>!device||a.format===device).map(item=><button key={item.id} className={styles.collectionItem} onClick={()=>navigate(item)}><span className={styles.albumSwatch} style={{backgroundColor:item.color,backgroundImage:item.artwork?`url("${item.artwork}")`:undefined}}/><span><strong>{item.title}</strong><small>{item.artist} · {item.chapter}</small></span><span className={styles.visited}>{visited.includes(item.id)?"✓":"↗"}</span></button>)}
      </div>}
    </div>}

    <aside className={styles.player} aria-label="Background soundtrack"><button className={styles.playButton} onClick={audio.toggle} aria-label={audio.enabled?"Pause soundtrack":"Enable soundtrack"} aria-pressed={audio.enabled}><i className={audio.enabled?styles.pauseIcon:styles.playIcon}/></button><div className={styles.trackInfo}><span>{audio.error?"Audio unavailable · retry":audio.enabled?"STUDIO INSTRUMENTAL":"ENABLE SOUND"}</span><strong>{phase==="world"&&album?album.chapter:"Studio ambience"}</strong></div><label className={styles.volume}><span className={styles.srOnly}>Volume</span><input type="range" value={audio.volume} min={0} max={1} step={.05} onChange={e=>audio.setVolume(Number(e.target.value))}/></label></aside>
  </div>;
}
