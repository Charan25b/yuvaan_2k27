"use client";
import {useCopy} from "@/components/content/ContentProvider";
import {useEffect,useRef,useState} from "react";
import {terminal} from "./fonts";
import {Shot,usePhotos,type ArchiveId} from "./archive";
import {Credits,Piece} from "./kit";
import {useStage} from "../motion";
import s from "./crt.module.css";

const channelsCopy:{name:string;text:string;reel:ArchiveId[]}[]=[
  {name:"Dance",text:"Solos and crews from the second night of Yuvaan 2025.",reel:["mandala","day2DanceLeap","danceSeated","danceArms","day2GroupDance"]},
  {name:"Live",text:"Bands, soloists and a keyboard, day one of Yuvaan 2025.",reel:["day1RedStage","day1Guitar","vocalist","day1Keys"]},
  {name:"Assam",text:"Sunrise 2023 celebrated the Northeast. The Central Bureau of Communication brought cultural artists from Sualkuchi, the silk-weaving town near Guwahati.",reel:["regionalDance","night"]},
  {name:"Rewind",text:"Four stages, nine years.",reel:["earlyStage","yearbook","archive23StageBanner","day1Banner"]},
  {name:"Teaser",text:"The official teaser for Yuvaan 2023, from the festival’s own YouTube channel.",reel:["archive23Recording"]},
];
const TEASER=channelsCopy.length-1;
const still=()=>typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
export default function CRT(){
  const channels=useCopy(channelsCopy);
  const archive=usePhotos();
  const [on,setOn]=useState(true);
  const [channel,setChannel]=useState(0);
  const [frame,setFrame]=useState(0);
  const [playing,setPlaying]=useState(()=>!still());
  const [teaser,setTeaser]=useState(false);
  const current=channels[channel];
  const photo=current.reel[frame%current.reel.length];
  const tune=(next:number)=>{setChannel((next+channels.length)%channels.length);setFrame(0);setTeaser(false);setOn(true);};
  useEffect(()=>{
    if(!on||!playing||current.reel.length<2)return;
    const timer=setInterval(()=>setFrame(f=>f+1),4200);
    return ()=>clearInterval(timer);
  },[on,playing,current]);
  const seen=useRef({on:true,channel:0});
  const root=useStage(s,`${on}|${channel}|${photo}`,({tl,first,q,from,lines})=>{
    const before=seen.current,tuned=first||before.on!==on||before.channel!==channel;
    seen.current={on,channel};
    if(!on){tl.fromTo(q(".spark"),{autoAlpha:.85,scaleX:1,scaleY:1},{scaleY:.008,duration:.26,ease:"power4.in"}).to(q(".spark"),{scaleX:0,duration:.3,ease:"power3.inOut"}).set(q(".spark"),{autoAlpha:0});return;}
    if(tuned){
      const at=first?.45:0;
      tl.fromTo(q(".picture"),{scaleX:.02,scaleY:.008},{scaleX:1,duration:.24,ease:"power3.out"},at).to(q(".picture"),{scaleY:1,duration:.5,ease:"expo.out",clearProps:"transform"},at+.2);
      from(".frame img",{yPercent:-14,duration:.7},at+.3);from(".osd",{autoAlpha:0,duration:.1},at+.55);
      lines(".info p:first-child",at+.1);
    }else from(".frame",{yPercent:-100,duration:.55,ease:"power4.inOut"});
    from(".caption",{autoAlpha:0,y:10,duration:.6},.15);
    if(first){from(".set",{y:70,autoAlpha:0,duration:1.1},0);from(".guide nav button",{x:44,autoAlpha:0,stagger:.06},.35);from(".remote button",{y:20,autoAlpha:0,stagger:.05},.7);}
  },{".frame":"under"});
  return <section ref={root} className={s.world}>
    <div className={s.wall} aria-hidden="true"><i className={s.glow} data-on={on}/><i className={s.shelf}/></div>
    <div className={s.stage}>
      <h1 className={s.srOnly}>Yuvaan TV</h1>
      <div className={s.set}>
        <Piece src="television" className={s.shell}/>
        <div className={s.glass} data-on={on}>
          {on&&<div className={s.picture} key={channel}>
            {channel===TEASER&&teaser?<iframe src="https://www.youtube-nocookie.com/embed/DMswLGK7JXE?autoplay=1&rel=0" title="Official teaser: Yuvaan 2023" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen/>
            :<><div className={s.frame} key={photo}><Shot id={photo} caption={false} eager sizes="(max-width: 800px) 90vw, 50vw"/></div>{channel===TEASER&&<button className={`${s.playTeaser} ${terminal.className}`} onClick={()=>setTeaser(true)}>▶ PLAY TEASER</button>}</>}
            <span className={`${s.osd} ${terminal.className}`} aria-hidden="true">CH {channel+1}</span>
          </div>}
          <i className={s.spark} aria-hidden="true"/>{!teaser&&<i className={s.lines} aria-hidden="true"/>}
        </div>
        <div className={s.buttons}><button onClick={()=>tune(channel-1)} aria-label="Previous channel"/><button onClick={()=>tune(channel+1)} aria-label="Next channel"/><button onClick={()=>setPlaying(!playing)} aria-label={playing?"Pause slideshow":"Play slideshow"}/><button className={s.power} data-on={on} onClick={()=>{setOn(!on);setTeaser(false);}} aria-label={on?"Turn television off":"Turn television on"}/></div>
      </div>
      <aside data-rise className={s.guide}>
        <nav aria-label="Channels">{channels.map((x,i)=><button key={x.name} aria-pressed={on&&i===channel} onClick={()=>tune(i)}><span className={terminal.className}>{i+1}</span>{x.name}</button>)}</nav>
        <div aria-live="polite" className={s.info}><p key={current.name}>{current.text}</p><p className={s.caption} key={on?photo:"off"}>{on?<><b>{archive[photo].when}</b> {archive[photo].caption}</>:"The set is off."}</p></div>
        <div className={s.remote}><button onClick={()=>setPlaying(!playing)}>{playing?"Pause":"Play"}</button><button onClick={()=>setFrame(f=>f+1)} disabled={current.reel.length<2}>Next picture</button><button onClick={()=>{setOn(!on);setTeaser(false);}}>{on?"Turn off":"Turn on"}</button></div>
      </aside>
    </div>
    <Credits photos={channels.flatMap(x=>x.reel)} facts={["sunrise","photos","early","yearbook"]} notes={["Television: render of Television 02 by Benny Weimer, Poly Haven, CC0.",<>Teaser: <a href="https://www.youtube.com/watch?v=DMswLGK7JXE" target="_blank" rel="noreferrer">Yuvaan IIIT Guwahati on YouTube</a>.</>]}/>
  </section>;
}
