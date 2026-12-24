"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { collection, deviceNames, type Album, type Format } from "./collection";
import { useSoundtrack } from "./useSoundtrack";
import Worlds,{preloadWorld} from "./Worlds";
import styles from "./studio.module.css";
import {isLoaded,playbackMs,RETURN_MS,REVEAL_MS} from "./playback";
import {StudioLoader} from "./StudioLoader";
import SpotifyPlayer from "./SpotifyPlayer";
import {albumListening} from "./spotify";
import {albumSongs,songPage,studioSong} from "./songs";
import {ListeningContext,type Station} from "./listening";
import {calm,gsap,useGSAP,useTouchFeedback} from "./motion";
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
  const [entered,setEntered]=useState(false);
  const [sceneFailed,setFallback]=useState(false);
  const webGL=useSyncExternalStore(subscribeWebGL,readWebGLSupport,serverWebGL);
  const fallback=sceneFailed||webGL===false;
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const transportAudio=useRef<HTMLAudioElement|null>(null);
  const revealTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const worldRef=useRef<HTMLDivElement>(null);
  const collectionButton=useRef<HTMLButtonElement>(null);
  const [station,setStation]=useState<Station|null>(null);
  const studio=useRef<HTMLDivElement>(null);
  useTouchFeedback(studio);
  const [spotifyOpen,setSpotifyOpen]=useState(false);
  const inWorld=phase==="world"&&album!==null;
  const listening=inWorld?albumListening[album.id]??station?.listening??null:null;
  const song=album&&(inWorld||phase==="approach")?albumSongs[album.id]??(inWorld?station?.song:null)??studioSong:studioSong;
  const audio=useSoundtrack(song,(phase==="approach"&&album!==null&&isLoaded(album.format))||(Boolean(listening)&&spotifyOpen));
  const sounding=audio.status==="playing";
  const clear=()=>{transportAudio.current?.pause();transportAudio.current=null;if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}if(revealTimer.current!==null){clearTimeout(revealTimer.current);revealTimer.current=null;}};
  const onEntered=useCallback(()=>setEntered(true),[]);
  const onReady=useCallback(()=>setReady(true),[]);
  const onUnavailable=useCallback(()=>setFallback(true),[]);

  const navigate=useCallback((item:Album)=>{
    clear();
    setCollectionOpen(false);
    setDevice(null);
    setAlbum(item);
    setSpotifyOpen(false);
    setRevealing(false);
    preloadWorld(item.id);
    setVisited(old=>old.includes(item.id)?old:[...old,item.id]);
    window.history.pushState(null,"",`#${item.id}`);
    if(reduced||fallback){setPhase("world");return;}
    if(item.format==="notebook"){setPhase("approach");timer.current=setTimeout(()=>{setPhase("world");timer.current=null;},850);return;}
    setPhase("approach");
    if(sounding){
      const effect=new Audio(`/about/audio/transport-${item.format}.wav`);
      effect.volume=audio.volume*.7;transportAudio.current=effect;
      void effect.play().catch(()=>{});
    }
    revealTimer.current=setTimeout(()=>setRevealing(true),playbackMs(item.format)-REVEAL_MS);
    timer.current=setTimeout(()=>{setPhase("world");timer.current=null;},playbackMs(item.format));
  },[reduced,fallback,sounding,audio.volume]);

  const toStudio=useCallback(()=>{
    clear();
    setRevealing(Boolean(worldRef.current));
    window.history.pushState(null,"",window.location.pathname+window.location.search);
    setSpotifyOpen(false);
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
      setSpotifyOpen(false);
      setAlbum(item??null);setPhase(item?"world":"room");
      if(item)setEntered(true);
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

  useGSAP(()=>{
    if(!collectionOpen||calm())return;
    const drawer=studio.current?.querySelector("#studio-collection");if(!drawer)return;
    const below=matchMedia("(max-width:700px)").matches?1:-1;
    gsap.timeline()
      .fromTo(drawer,{clipPath:below>0?"inset(100% 0% 0% 0% round 8px)":"inset(0% 0% 100% 0% round 8px)"},{clipPath:"inset(0% 0% 0% 0% round 8px)",duration:.6,clearProps:"clipPath"})
      .from(drawer.querySelectorAll("button"),{y:14*below,autoAlpha:0,duration:.5,stagger:.022,clearProps:"all"},.08);
  },{scope:studio,dependencies:[collectionOpen,device],revertOnUpdate:true});
  useGSAP(()=>{
    if(phase!=="approach"||calm())return;
    gsap.from("[data-caption]>*",{yPercent:110,autoAlpha:0,duration:.8,stagger:.08,delay:.25});
    gsap.from("[data-skip]",{autoAlpha:0,duration:.5,delay:.6});
  },{scope:studio,dependencies:[phase],revertOnUpdate:true});
  useGSAP(()=>{
    if(!calm())gsap.from("[data-song]>*",{y:12,autoAlpha:0,duration:.6,stagger:.05,clearProps:"all"});
  },{scope:studio,dependencies:[song.id],revertOnUpdate:true});

  return <div ref={studio} className={styles.studio} data-native-cursor data-phase={phase} data-immersive={phase!=="room"&&phase!=="return"} data-ready={ready} data-fallback={fallback}>
    <div className={styles.roomLayer} aria-hidden={phase==="world"&&album?.format!=="notebook"}>
      <div className={styles.roomFallback}/>
      {webGL===true&&!fallback&&<SceneBoundary onError={onUnavailable}><Room paused={phase==="world"&&ready} returning={phase==="return"} target={phase!=="room"?album:null} interactive={entered&&phase==="room"&&!collectionOpen} reduced={reduced} onSelect={navigate} onDevice={onDevice} onReady={onReady} onUnavailable={onUnavailable} /></SceneBoundary>}
      {fallback&&phase==="room"&&<div className={styles.fallbackMessage}>Explore every record and device through the collection.</div>}
      </div>
    {!entered&&phase==="room"&&<StudioLoader ready={ready||fallback} onDone={onEntered}/>}
    {phase==="room"&&<h1 className={styles.srOnly}>About Yuvaan</h1>}
    {phase==="approach"&&album&&!revealing&&<><div className={styles.playbackCaption} data-caption><strong>{album.title}</strong><span>{album.artist}</span></div><button className={styles.skipButton} data-skip onClick={skip}>Skip playback →</button></>}
    {album&&(phase==="world"||((phase==="return"||phase==="approach")&&revealing))&&<div ref={worldRef} className={styles.worldLayer} data-world={album.id} data-returning={phase==="return"} inert={phase!=="world"} tabIndex={-1}><ListeningContext value={setStation}><Worlds key={album.id} album={album} onClose={toStudio}/></ListeningContext></div>}
    {(phase==="world"||phase==="approach")&&<button className={styles.backButton} onClick={toStudio}>← Back to studio</button>}

    {phase==="room"&&entered&&<div className={styles.collectionControls}>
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

    {listening&&spotifyOpen?<SpotifyPlayer key={listening.uri} listening={listening} onClose={()=>setSpotifyOpen(false)}/>
    :(entered||phase!=="room")&&<aside className={styles.player} aria-label="Music">
      <button className={styles.playButton} data-sound-toggle onClick={()=>{if(sounding){transportAudio.current?.pause();transportAudio.current=null;}audio.toggle();}} aria-label={sounding?`Pause ${song.title}`:`Play ${song.title}`} aria-pressed={sounding}><i className={sounding?styles.pauseIcon:styles.playIcon}/></button>
      <div className={styles.trackInfo} data-song><a href={songPage(song)} target="_blank" rel="noreferrer" aria-label={`${song.title} by ${song.artist} on Apple Music`}>{song.title}</a><span role="status">{audio.status==="error"?"Couldn’t load, try again":audio.status==="blocked"?"Tap anywhere to play":song.artist}</span></div>
      <label className={styles.volume}><span className={styles.srOnly}>Volume</span><input type="range" value={audio.volume} min={0} max={1} step={.05} onChange={e=>audio.setVolume(Number(e.target.value))}/></label>
      {listening&&<button className={styles.fullSong} onClick={()=>setSpotifyOpen(true)} aria-label={`Open ${listening.title} by ${listening.artist} on Spotify`}>Spotify</button>}
    </aside>}
  </div>;
}
