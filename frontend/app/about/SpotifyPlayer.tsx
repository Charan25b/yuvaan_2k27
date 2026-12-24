"use client";
import {useEffect,useRef,useState} from "react";
import type {Listening} from "./spotify";
import styles from "./studio.module.css";

type Controller={play:()=>void;pause:()=>void;loadUri:(uri:string)=>void;destroy:()=>void;addListener:(name:string,fn:(event:{data:{isPaused:boolean}})=>void)=>void};
type SpotifyApi={createController:(element:HTMLElement,options:{uri:string;width:string;height:number;theme:string},ready:(controller:Controller)=>void)=>void};
declare global{interface Window{onSpotifyIframeApiReady?:(api:SpotifyApi)=>void}}

let apiRequest:Promise<SpotifyApi>|null=null;
function loadApi(){
  apiRequest??=new Promise<SpotifyApi>((resolve,reject)=>{
    window.onSpotifyIframeApiReady=resolve;
    const script=document.createElement("script");
    script.src="https://open.spotify.com/embed/iframe-api/v1";
    script.async=true;
    script.onerror=()=>{apiRequest=null;script.remove();reject(new Error("Spotify unavailable"));};
    document.body.append(script);
  });
  return apiRequest;
}
const toUri=(path:string)=>`spotify:${path.replace("/",":")}`;

export default function SpotifyPlayer({listening,onClose}:{listening:Listening;onClose:()=>void}){
  const mount=useRef<HTMLDivElement>(null);
  const controller=useRef<Controller|null>(null);
  const [status,setStatus]=useState<"loading"|"ready"|"error">("loading");
  const uri=toUri(listening.uri);

  useEffect(()=>{
    if(!mount.current)return;
    let cancelled=false;
    const host=mount.current;
    const slot=document.createElement("div");
    host.replaceChildren(slot);
    const timeout=window.setTimeout(()=>{if(!cancelled)setStatus(old=>old==="ready"?old:"error");},12000);
    loadApi().then(api=>{
      if(cancelled)return;
      api.createController(slot,{uri,width:"100%",height:80,theme:"dark"},instance=>{
        if(cancelled){instance.destroy();return;}
        controller.current=instance;
        instance.addListener("ready",()=>{if(!cancelled){setStatus("ready");instance.play();}});
      });
    }).catch(()=>{if(!cancelled)setStatus("error");});
    return ()=>{
      cancelled=true;
      clearTimeout(timeout);
      try{controller.current?.destroy();}catch{}
      controller.current=null;
      host.replaceChildren();
    };
  },[uri]);

  const link=`https://open.spotify.com/${listening.uri}`;
  return <aside className={styles.spotify} aria-label={`${listening.title} on Spotify`}>
    <div className={styles.spotifyFrame} ref={mount}/>
    {status!=="ready"&&<p className={styles.spotifyStatus} role="status">{status==="loading"?"Connecting to Spotify…":<a href={link} target="_blank" rel="noreferrer">Open {listening.title} in Spotify ↗</a>}</p>}
    <button className={styles.spotifyClose} onClick={onClose} aria-label="Stop and close player">×</button>
  </aside>;
}
