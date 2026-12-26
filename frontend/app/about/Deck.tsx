"use client";
import {useEffect,useRef} from "react";
import Image from "next/image";
import {songPage,type Song} from "./songs";
import type {Listening} from "./spotify";
import type {useSoundtrack} from "./useSoundtrack";
import {gsap,useGSAP,calm} from "./motion";
import s from "./deck.module.css";

export default function Deck({song,art,audio,listening,onToggle,onSpotify}:{song:Song;art:string;audio:ReturnType<typeof useSoundtrack>;listening:Listening|null;onToggle:()=>void;onSpotify:()=>void}){
  const root=useRef<HTMLElement>(null),line=useRef<HTMLElement>(null),disc=useRef<HTMLElement>(null);
  const sounding=audio.status==="playing";
  const {progress}=audio;
  useEffect(()=>{
    const still=calm();let turn=0;
    const tick=(_:number,delta:number)=>{
      const {played,moving}=progress();
      if(line.current)line.current.style.transform=`scaleX(${played})`;
      if(moving&&!still&&disc.current){turn=(turn+delta*.2)%360;disc.current.style.rotate=`${turn}deg`;}
    };
    gsap.ticker.add(tick);return ()=>gsap.ticker.remove(tick);
  },[progress]);
  useGSAP(()=>{
    if(calm())return;
    gsap.from("[data-disc]",{x:-34,duration:.9,delay:.1,clearProps:"transform"});
    gsap.from("[data-words]>*",{y:12,autoAlpha:0,duration:.6,stagger:.05,clearProps:"all"});
  },{scope:root,dependencies:[song.id],revertOnUpdate:true});
  return <aside ref={root} className={s.deck} aria-label="Music">
    <div className={s.sleeve} aria-hidden="true"><span className={s.slide} data-disc><i ref={disc} className={s.disc}/></span><Image key={art} src={art} alt="" width={128} height={128} sizes="64px"/></div>
    <div className={s.words} data-words>
      <a href={songPage(song)} target="_blank" rel="noreferrer" aria-label={`${song.title} by ${song.artist} on Apple Music`}>{song.title}</a>
      <span role="status">{audio.status==="error"?"Couldn’t load, try again":audio.status==="blocked"?"Tap anywhere to play":song.artist}</span>
      {listening&&<button className={s.full} onClick={onSpotify} aria-label={`Play ${listening.title} by ${listening.artist} on Spotify`}>Full song on Spotify</button>}
    </div>
    <label className={s.volume}><span className={s.hidden}>Volume</span><input type="range" value={audio.volume} min={0} max={1} step={.05} onChange={event=>audio.setVolume(Number(event.target.value))}/></label>
    <button className={s.key} data-sound-toggle onClick={onToggle} aria-label={sounding?`Pause ${song.title}`:`Play ${song.title}`} aria-pressed={sounding}><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d={sounding?"M6 4h4v16H6zM14 4h4v16h-4z":"M7 3.5v17l13-8.5z"}/></svg></button>
    <i className={s.track} aria-hidden="true"><i ref={line}/></i>
  </aside>;
}
