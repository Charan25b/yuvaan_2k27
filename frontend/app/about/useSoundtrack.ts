import {useCallback,useEffect,useRef,useState} from "react";
import gsap from "gsap";
import type {Song} from "./songs";

const FADE=1.1;
type Voice={id:number;audio:HTMLAudioElement;level:number;looping:boolean};
type Status="playing"|"blocked"|"off"|"error";

async function freshPreview(id:number){
  for(const country of ["in","us"]){
    const response=await fetch(`https://itunes.apple.com/lookup?id=${id}&country=${country}`);
    const data=await response.json() as {results?:{previewUrl?:string}[]};
    if(data.results?.[0]?.previewUrl)return data.results[0].previewUrl;
  }
  throw new Error("Preview unavailable");
}

export function useSoundtrack(song:Song,suspended=false){
  const [status,setStatus]=useState<Status>("playing");
  const [volume,setVolumeState]=useState(.5);
  const master=useRef(.5);
  const wanted=useRef(true);
  const voice=useRef<Voice|null>(null);
  const pool=useRef<Voice[]>([]);
  const latest=useRef({song,suspended});

  const apply=useCallback((item:Voice)=>{item.audio.volume=Math.min(1,Math.max(0,item.level*master.current));},[]);
  const fadeOut=useCallback((item:Voice)=>{
    gsap.killTweensOf(item);
    gsap.to(item,{level:0,duration:FADE*.8,ease:"sine.inOut",onUpdate:()=>apply(item),onComplete:()=>item.audio.pause()});
  },[apply]);
  const fadeIn=useCallback((item:Voice)=>{
    gsap.killTweensOf(item);
    gsap.to(item,{level:1,duration:FADE,ease:"sine.inOut",onUpdate:()=>apply(item)});
  },[apply]);

  const voices=useCallback(()=>{
    if(!pool.current.length)pool.current=[0,1].map(()=>{
      const audio=new Audio(),item:Voice={id:0,audio,level:0,looping:false};
      audio.preload="auto";
      audio.addEventListener("timeupdate",()=>{
        const left=audio.duration-audio.currentTime;
        if(item.looping||!(left<FADE)||voice.current!==item)return;
        item.looping=true;gsap.killTweensOf(item);
        gsap.to(item,{level:0,duration:Math.max(.1,left-.05),ease:"sine.in",onUpdate:()=>apply(item)});
      });
      audio.addEventListener("ended",()=>{
        item.looping=false;
        if(voice.current!==item||!wanted.current)return;
        audio.currentTime=0;void audio.play().then(()=>fadeIn(item)).catch(()=>{});
      });
      return item;
    });
    return pool.current;
  },[apply,fadeIn]);

  const play=useCallback(async()=>{
    const {song:next,suspended:paused}=latest.current;
    if(!wanted.current||paused||document.hidden)return;
    let item=voice.current;
    if(!item||item.id!==next.id){
      if(item)fadeOut(item);
      item=voices().find(other=>other!==item)!;
      gsap.killTweensOf(item);
      item.id=next.id;item.level=0;item.looping=false;item.audio.src=next.preview;apply(item);
      voice.current=item;
    }
    const current=item;
    const attempt=async()=>{await current.audio.play();if(voice.current!==current)return;if(!wanted.current||latest.current.suspended){current.audio.pause();return;}setStatus("playing");fadeIn(current);};
    try{await attempt();}
    catch(problem){
      if(voice.current!==current)return;
      const name=problem instanceof DOMException?problem.name:"";
      if(name==="NotAllowedError"){setStatus("blocked");return;}
      if(name==="AbortError")return;
      try{current.audio.src=await freshPreview(current.id);if(voice.current===current)await attempt();}
      catch(again){
        if(voice.current!==current)return;
        if(again instanceof DOMException&&again.name==="NotAllowedError")setStatus("blocked");
        else{current.id=0;setStatus("error");}
      }
    }
  },[apply,fadeIn,fadeOut,voices]);

  const hush=useCallback(()=>{
    const item=voice.current;if(!item)return;
    gsap.killTweensOf(item);
    gsap.to(item,{level:0,duration:.45,ease:"sine.out",onUpdate:()=>apply(item),onComplete:()=>item.audio.pause()});
  },[apply]);

  const toggle=useCallback(()=>{
    if(status==="playing"){wanted.current=false;setStatus("off");hush();}
    else{wanted.current=true;void play();}
  },[hush,play,status]);
  const setVolume=useCallback((value:number)=>{master.current=value;setVolumeState(value);pool.current.forEach(apply);},[apply]);

  useEffect(()=>{
    latest.current={song,suspended};
    if(suspended){hush();return;}
    const soon=window.setTimeout(()=>void play(),0);
    return ()=>window.clearTimeout(soon);
  },[song,suspended,hush,play]);

  useEffect(()=>{
    if(status!=="blocked")return;
    const start=(event:Event)=>{if(event.target instanceof Element&&event.target.closest("[data-sound-toggle]"))return;
      const spare=pool.current.find(item=>item!==voice.current);
      if(spare&&!spare.audio.src){spare.audio.src="/about/audio/transport-record.wav";spare.audio.volume=0;spare.audio.muted=true;void spare.audio.play().then(()=>spare.audio.pause()).catch(()=>{}).finally(()=>{spare.audio.muted=false;});}
      void play();
    };
    window.addEventListener("click",start,true);window.addEventListener("keydown",start,true);
    return ()=>{window.removeEventListener("click",start,true);window.removeEventListener("keydown",start,true);};
  },[status,play]);

  useEffect(()=>{
    const visibility=()=>{if(document.hidden)voice.current?.audio.pause();else void play();};
    document.addEventListener("visibilitychange",visibility);
    const all=pool;
    return ()=>{
      document.removeEventListener("visibilitychange",visibility);
      all.current.forEach(item=>{gsap.killTweensOf(item);item.audio.pause();item.audio.removeAttribute("src");item.audio.load();});
      all.current=[];voice.current=null;
    };
  },[play]);

  const progress=useCallback(()=>{
    const audio=voice.current?.audio;
    return {played:audio?.duration?audio.currentTime/audio.duration:0,moving:Boolean(audio&&!audio.paused)};
  },[]);
  return {status,volume,setVolume,toggle,progress};
}
