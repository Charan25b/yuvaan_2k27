"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { collection, type Album, type Format } from "./collection";
import { useSoundtrack } from "./useSoundtrack";
import Worlds,{preloadWorld} from "./Worlds";
import styles from "./studio.module.css";
import {isLoaded,playbackMs,RETURN_MS,REVEAL_MS} from "./playback";
import {StudioLoader} from "./StudioLoader";
import SpotifyPlayer from "./SpotifyPlayer";
import {albumListening} from "./spotify";
import {albumSongs,studioSong} from "./songs";
import Ledge from "./Ledge";
import Deck from "./Deck";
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
  const [collectionOpen,setCollectionOpen]=useState(true);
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
  const returned=useRef(false);
  const collectionButton=useRef<HTMLButtonElement>(null);
  const [station,setStation]=useState<Station|null>(null);
  const studio=useRef<HTMLDivElement>(null);
  useTouchFeedback(studio);
  const [spotifyOpen,setSpotifyOpen]=useState(false);
  const inWorld=phase==="world"&&album!==null;
  const listening=inWorld?albumListening[album.id]??station?.listening??null:null;
  const song=album&&(inWorld||phase==="approach")?albumSongs[album.id]??(inWorld?station?.song:null)??studioSong:studioSong;
  const audio=useSoundtrack(song,(phase==="approach"&&album!==null&&isLoaded(album.format))||(Boolean(listening)&&spotifyOpen));
  const art=(inWorld||phase==="approach")&&album?.artwork?album.artwork:`/about/artwork/songs/${song.id}.webp`;
  const sounding=audio.status==="playing";
  const clear=()=>{transportAudio.current?.pause();transportAudio.current=null;if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}if(revealTimer.current!==null){clearTimeout(revealTimer.current);revealTimer.current=null;}};
  const onEntered=useCallback(()=>setEntered(true),[]);
  const onReady=useCallback(()=>setReady(true),[]);
  const onUnavailable=useCallback(()=>setFallback(true),[]);

  const navigate=useCallback((item:Album)=>{
    clear();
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
    if(phase==="world"){returned.current=true;worldRef.current?.focus();}
    if(phase==="room"&&returned.current)collectionButton.current?.focus({preventScroll:true});
  },[phase]);

  useEffect(()=>{
    const listener=(event:KeyboardEvent)=>{
      if(event.key!=="Escape")return;
      if(collectionOpen){setCollectionOpen(false);collectionButton.current?.focus();return;}
      if(phase==="world"||phase==="approach")toStudio();
    };
    window.addEventListener("keydown",listener);return ()=>window.removeEventListener("keydown",listener);
  },[collectionOpen,phase,toStudio]);

  useGSAP(()=>{
    if(phase!=="approach"||calm())return;
    gsap.from("[data-caption]>*",{yPercent:110,autoAlpha:0,duration:.8,stagger:.08,delay:.25});
    gsap.from("[data-skip]",{autoAlpha:0,duration:.5,delay:.6});
  },{scope:studio,dependencies:[phase],revertOnUpdate:true});

  return <div ref={studio} className={styles.studio} data-native-cursor data-phase={phase} data-immersive={phase!=="room"&&phase!=="return"} data-ready={ready} data-fallback={fallback}>
    <div className={styles.roomLayer} aria-hidden={phase==="world"&&album?.format!=="notebook"}>
      <div className={styles.roomFallback}/>
      {webGL===true&&!fallback&&<SceneBoundary onError={onUnavailable}><Room paused={phase==="world"&&ready} returning={phase==="return"} target={phase!=="room"?album:null} interactive={entered&&phase==="room"} reduced={reduced} onSelect={navigate} onDevice={onDevice} onReady={onReady} onUnavailable={onUnavailable} /></SceneBoundary>}
      {fallback&&phase==="room"&&<div className={styles.fallbackMessage}>The 3D room can’t run here. Pick anything from the collection to open it.</div>}
      </div>
    {!entered&&phase==="room"&&<StudioLoader ready={ready||fallback} onDone={onEntered}/>}
    {phase==="room"&&<h1 className={styles.srOnly}>About Yuvaan</h1>}
    {phase==="approach"&&album&&!revealing&&<><div className={styles.playbackCaption} data-caption><strong>{album.title}</strong><span>{album.artist}</span></div><button className={styles.skipButton} data-skip onClick={skip}>Skip playback →</button></>}
    {album&&(phase==="world"||((phase==="return"||phase==="approach")&&revealing))&&<div ref={worldRef} className={styles.worldLayer} data-world={album.id} data-returning={phase==="return"} inert={phase!=="world"} tabIndex={-1}><ListeningContext value={setStation}><Worlds key={album.id} album={album} onClose={toStudio}/></ListeningContext></div>}
    {(phase==="world"||phase==="approach")&&<button className={styles.backButton} onClick={toStudio}>← Back to studio</button>}

    {phase==="room"&&entered&&<Ledge open={collectionOpen} setOpen={setCollectionOpen} device={device} setDevice={setDevice} visited={visited} onSelect={navigate} toggleRef={collectionButton}/>}

    {listening&&spotifyOpen?<SpotifyPlayer key={listening.uri} listening={listening} onClose={()=>setSpotifyOpen(false)}/>
    :(entered||phase!=="room")&&<Deck song={song} art={art} audio={audio} listening={listening} onSpotify={()=>setSpotifyOpen(true)} onToggle={()=>{if(sounding){transportAudio.current?.pause();transportAudio.current=null;}audio.toggle();}}/>}
  </div>;
}
