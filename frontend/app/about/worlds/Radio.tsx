"use client";
import {useCopy,useSay} from "@/components/content/ContentProvider";
import {useContext,useEffect,useState} from "react";
import {ListeningContext} from "../listening";
import {stationSongs} from "../songs";
import {stationListening} from "../spotify";
import {poster} from "./fonts";
import {Shot,type ArchiveId} from "./archive";
import {Credits} from "./kit";
import {useStage} from "../motion";
import s from "./radio.module.css";

const stationsCopy:{freq:string;band:string;name:string;line:string;text:string;artists:string;photo?:ArchiveId}[]=[
  {freq:"88.4",band:"golden",name:"Golden hour",line:"Songs your parents know every word of",text:"Playback singers gave Hindi cinema its voice. Actors changed, the voices stayed for decades.",artists:"Kishore Kumar, Lata Mangeshkar, Mohammed Rafi"},
  {freq:"92.7",band:"filmi",name:"Filmi",line:"Three hours, six songs, one wedding",text:"Film music still moves more people onto a dance floor than anything else in the country. College stages included.",artists:"A. R. Rahman, Arijit Singh, Amit Trivedi"},
  {freq:"96.3",band:"indie",name:"Indie",line:"No film attached",text:"Bands and songwriters in Hindi, English, Malayalam and everything between, building a crowd one campus gig at a time.",artists:"Prateek Kuhad, The Local Train, Indian Ocean, When Chai Met Toast"},
  {freq:"101.1",band:"desi",name:"Desi hip-hop",line:"Bars in the language you argue in",text:"Mumbai and Delhi wrote their own rules for rap. Then every other city did.",artists:"Seedhe Maut, DIVINE, KR$NA"},
  {freq:"105.8",band:"northeast",name:"Northeast",line:"Closer to home",text:"Dhol and pepa carry Assam’s Bihu. At Sunrise 2023, cultural artists from Sualkuchi performed on the Yuvaan stage.",artists:"Zubeen Garg, Bhupen Hazarika, Papon, Soulmate",photo:"regionalDance"},
];
export default function Radio(){
  const say=useSay();
  const stations=useCopy(stationsCopy);
  const [station,setStation]=useState(4);
  const offer=useContext(ListeningContext);
  const item=stations[station];
  useEffect(()=>{offer({listening:stationListening[station],song:stationSongs[station]});return ()=>offer(null);},[offer,station]);
  const root=useStage(s,station,({first,dir,from,chars,lines})=>{
    const at=first?.3:0;
    chars(".programme h1",at,{duration:.95});
    lines(".programme h2",at+.22);lines(".programme>p",at+.32);
    from(".photo",{x:70*dir,rotation:4*dir,autoAlpha:0,duration:1},at+.35);
    from(".paper",{autoAlpha:0,scale:1.06,duration:.8},0);
    from(".print i",{scaleY:.3,transformOrigin:"50% 0%",duration:.5,stagger:{each:.008,from:station*10}},at);
    if(first){from(".radio",{y:150,autoAlpha:0,duration:1.2},.15);from(".antenna",{scaleY:0,duration:.9,ease:"power3.inOut"},.8);from(".stops button",{y:16,autoAlpha:0,stagger:.05},.7);}
  },{".programme":"leave",".paper":"under"});
  return <section ref={root} className={s.world} data-band={item.band}>
    <div className={s.paper} key={item.band} aria-hidden="true"/>
    <div className={s.stage}>
      <article className={s.programme} key={station} aria-live="polite">
        <h1 className={poster.className}>{item.name}</h1><h2>{item.line}</h2><p>{item.text}</p><p className={s.artists}>{item.artists}</p>
        {item.photo&&<Shot id={item.photo} className={s.photo}/>}
      </article>
      <div className={s.radio}>
        <div className={s.handle} aria-hidden="true"/><div className={s.antenna} aria-hidden="true"/>
        <div className={s.face}>
          <div className={s.scale}>
            <div className={s.print} aria-hidden="true">{Array.from({length:41},(_,i)=><i key={i} data-major={i%5===0}/>)}</div>
            <div className={s.stops}>{stations.map((x,i)=><button key={x.freq} aria-pressed={i===station} onClick={()=>setStation(i)} aria-label={`${x.freq}, ${x.name}`}>{x.freq}</button>)}</div>
            <div className={s.needle} style={{left:`${10+station*20}%`}} aria-hidden="true"/>
          </div>
          <div className={s.cloth} aria-hidden="true"/>
          <div className={s.tuning}><button className={s.knob} style={{rotate:`${-110+station*55}deg`}} onClick={()=>setStation((station+1)%5)} aria-label="Tune to the next station"><i/></button><input type="range" min={0} max={4} value={station} onChange={e=>setStation(+e.target.value)} aria-label="Tuning" aria-valuetext={`${item.freq}, ${item.name}`}/></div>
        </div>
        <i className={s.feet} aria-hidden="true"/>
      </div>
      <p className={s.disclaimer}>{say("These frequencies are made up. The artists are here for their music, not as a Yuvaan line-up.")}</p>
    </div>
    <Credits tone={item.band==="desi"?"dark":"light"} photos={["regionalDance"]} facts={["sunrise","campusMusic","assam"]} notes={["Speaker cloth, wood and metal: Poly Haven and ambientCG, CC0. Gamosa-inspired pattern: original drawing.","Songs: 30-second previews from Apple Music. Full tracks open in Spotify’s player."]}/>
  </section>;
}
