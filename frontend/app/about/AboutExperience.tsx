"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { collection, deviceNames, type Album, type Format } from "./collection";
import { useSoundtrack } from "./useSoundtrack";
import Worlds,{preloadWorld} from "./Worlds";
import styles from "./studio.module.css";
import {PLAYBACK_MS,RETURN_MS} from "./playback";
import {readWebGLSupport,serverWebGL,subscribeWebGL} from "./webgl";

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
  const [revealing,setRevealing]=useState(false);
  const [album,setAlbum]=useState<Album|null>(null);
  const [visited,setVisited]=useState<string[]>([]);
  const [collectionOpen,setCollectionOpen]=useState(false);
  const [device,setDevice]=useState<Format|null>(null);
  const [stored,setStored]=useState(false);
  const [ready,setReady]=useState(false);
  const [sceneFailed,setFallback]=useState(false);
  const webGL=useSyncExternalStore(subscribeWebGL,readWebGLSupport,serverWebGL);
  const fallback=sceneFailed||webGL===false;
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const transportAudio=useRef<HTMLAudioElement|null>(null);
  const revealTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const worldRef=useRef<HTMLDivElement>(null);
  const collectionButton=useRef<HTMLButtonElement>(null);
  const audio=useSoundtrack(phase==="world"&&album?album.track:0);
  const clear=()=>{transportAudio.current?.pause();transportAudio.current=null;if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}if(revealTimer.current!==null){clearTimeout(revealTimer.current);revealTimer.current=null;}};
  const onReady=useCallback(()=>setReady(true),[]);
  const onUnavailable=useCallback(()=>setFallback(true),[]);

  const navigate=useCallback((item:Album)=>{
    clear();
    setCollectionOpen(false);
    setDevice(null);
    setAlbum(item);
    setRevealing(false);
    preloadWorld(item.id);
    setVisited(old=>old.includes(item.id)?old:[...old,item.id]);
    window.history.pushState(null,"",`#${item.id}`);
    if(reduced||fallback){setPhase("world");return;}
    if(item.format==="notebook"){setPhase("approach");timer.current=setTimeout(()=>{setPhase("world");timer.current=null;},850);return;}
    setPhase("approach");
    if(audio.enabled){
      const effect=new Audio(`/about/audio/transport-${item.format}.wav`);
      effect.volume=audio.volume*.45;transportAudio.current=effect;
      void effect.play().catch(()=>{});
    }
    revealTimer.current=setTimeout(()=>setRevealing(true),PLAYBACK_MS-650);
    timer.current=setTimeout(()=>{setPhase("world");timer.current=null;},PLAYBACK_MS);
  },[reduced,fallback,audio.enabled,audio.volume]);

  const toStudio=useCallback(()=>{
    clear();
    setRevealing(Boolean(worldRef.current));
    window.history.pushState(null,"",window.location.pathname+window.location.search);
    if(reduced||fallback||album?.format==="notebook"){setAlbum(null);setPhase("room");return;}
    setPhase("return");
    timer.current=setTimeout(()=>{setAlbum(null);setPhase("room");setRevealing(false);timer.current=null;},RETURN_MS);
  },[reduced,fallback,album?.format]);

  const skip=()=>{clear();setPhase("world");};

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
      setRevealing(false);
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
    <div className={styles.roomLayer} aria-hidden={phase==="world"&&album?.format!=="notebook"}>
      <div className={styles.roomFallback}/>
      {webGL===true&&!fallback&&<SceneBoundary onError={onUnavailable}><Room paused={phase==="world"&&ready} returning={phase==="return"} target={phase!=="room"?album:null} interactive={phase==="room"&&!collectionOpen} reduced={reduced} onSelect={navigate} onDevice={onDevice} onReady={onReady} onUnavailable={onUnavailable} /></SceneBoundary>}
      {fallback&&phase==="room"&&<div className={styles.fallbackMessage}>Explore every record and device through the collection.</div>}
      {!ready&&!fallback&&<div className={styles.loading}>Preparing the studio…</div>}
    </div>
    {phase==="room"&&<header className={styles.roomTitle}><h1>The Sound Room</h1><p>Choose a record, tape or device to explore Yuvaan.</p></header>}
    {phase==="approach"&&album&&<><div className={styles.playbackCaption}><strong>{album.title}</strong><span>{album.artist}</span></div><button className={styles.skipButton} onClick={skip}>Skip playback →</button></>}
    {album&&(phase==="world"||((phase==="return"||phase==="approach")&&revealing))&&<div ref={worldRef} className={styles.worldLayer} data-world={album.id} data-returning={phase==="return"} inert={phase!=="world"} tabIndex={-1}><Worlds key={album.id} album={album} onClose={toStudio}/></div>}
    {(phase==="world"||phase==="approach")&&<button className={styles.backButton} onClick={toStudio}>← Back to studio</button>}

    {phase==="room"&&<div className={styles.collectionControls}>
      <button ref={collectionButton} className={styles.collectionButton} onClick={()=>{setDevice(null);setCollectionOpen(!collectionOpen);}} aria-expanded={collectionOpen} aria-controls="studio-collection"><span className={styles.discIcon}/> <span>Collection</span> <span className={styles.collectionCount}>{visited.length}/{collection.length}</span></button>
      {collectionOpen&&<div className={styles.collectionDrawer} id="studio-collection" aria-label="Studio collection">
        <div className={styles.collectionHeader}><strong>{device?deviceNames[device]:"Choose your sound"}</strong><button aria-label="Close collection" onClick={()=>{setCollectionOpen(false);collectionButton.current?.focus();}}>×</button></div>
        {device&&<div className={styles.devicePicker} data-format={device}><div className={styles.deviceVisual}/><p>{device==="record"?"Choose a vinyl to play":device==="cassette"?"Choose a cassette to insert":device==="cd"?"Choose a disc":device==="mp3"?"Choose an album on the player":"Choose a playlist track"}</p></div>}
        {(device?[device]:["notebook","record","cassette","cd","mp3","phone","radio","tv","ticket"] as Format[]).map(format=><div key={format} className={styles.collectionGroup}>
          {!device&&<span>{deviceNames[format]??(format==="notebook"?"Notebook":"Concert pass")}</span>}
          {collection.filter(a=>a.format===format).map(item=><button key={item.id} className={styles.collectionItem} onClick={()=>navigate(item)}><span className={styles.albumSwatch} style={{backgroundColor:item.color,backgroundImage:item.artwork?`url("${item.artwork}")`:undefined}}/><span><strong>{item.title}</strong><small>{item.artist} · {item.chapter}</small></span><span className={styles.visited}>{visited.includes(item.id)?"✓":"↗"}</span></button>)}
        </div>)}

      </div>}
    </div>}

    <aside className={styles.player} aria-label="Background soundtrack"><button className={styles.playButton} onClick={()=>{if(audio.enabled){transportAudio.current?.pause();transportAudio.current=null;}audio.toggle();}} aria-label={audio.enabled?"Pause soundtrack":"Enable soundtrack"} aria-pressed={audio.enabled}><i className={audio.enabled?styles.pauseIcon:styles.playIcon}/></button><div className={styles.trackInfo}><span>{audio.error?"Audio unavailable · retry":audio.enabled?"ORIGINAL STUDIO LOOP":"ENABLE SOUND"}</span><strong>{phase==="world"&&album?album.chapter:"Studio ambience"}</strong></div><label className={styles.volume}><span className={styles.srOnly}>Volume</span><input type="range" value={audio.volume} min={0} max={1} step={.05} onChange={e=>audio.setVolume(Number(e.target.value))}/></label></aside>
  </div>;
}
