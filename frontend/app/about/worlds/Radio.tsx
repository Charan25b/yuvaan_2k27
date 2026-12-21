"use client";
import {useState} from "react";
import {Evidence,sources} from "./evidence";
import s from "./worlds.module.css";
import {ArchivePhoto} from "./archive";
const stations=[
 ["88.4","Radio Classics","Kishore Kumar · Lata Mangeshkar · Mohammed Rafi","Indian musical heritage","The voices of classic film music connect generations of listeners."],
 ["92.7","Bollywood FM","A. R. Rahman · Arijit Singh · Amit Trivedi","Cinema, melody & dance","Music and choreography contribute to the storytelling of Indian cinema."],
 ["96.3","Indie India","The Local Train · Indian Ocean · Prateek Kuhad · When Chai Met Toast","Independent voices","Independent artists explore a wide range of sounds, languages and approaches to songwriting."],
 ["101.1","Desi Underground","Seedhe Maut · DIVINE · KR$NA","Hip-hop & spoken word","Rap brings rhythmic storytelling into languages and experiences across India."],
 ["105.8","Northeast FM","Zubeen Garg · Papon · Bhupen Hazarika · Soulmate","Sounds of the Northeast","Sunrise 2023 celebrated the Northeast's cultural diversity, including performances by artists from Sualkuchi. Dhol and pepa also accompany Assam’s Bihu traditions."],
];
export default function Radio(){
 const [station,setStation]=useState(0);const item=stations[station];
 return <section className={s.radio}><div className={s.radioDevice}><div className={s.radioTop}>YUVAAN FM <span>CURATED CHANNELS</span></div><div className={s.radioScale}><div className={s.tunerTicks}/><div className={s.radioNeedle} style={{left:`${8+station*21}%`}}/><div>{stations.map(([freq],i)=><button key={freq} aria-pressed={i===station} onClick={()=>setStation(i)}>{freq}</button>)}</div></div><div className={s.radioLower}><div className={s.radioGrille}/><div className={s.tuneControls}><button className={s.tuningKnob} style={{transform:`rotate(${-120+station*60}deg)`}} onClick={()=>setStation((station+1)%stations.length)} aria-label="Tune to next station"><i/></button><input aria-label="Tune frequency" type="range" min={0} max={4} value={station} onChange={e=>setStation(+e.target.value)} /><span>{item[0]} MHz</span></div></div><small>Fictional frequencies · musical references</small></div><article className={s.stationCopy} key={station}><span>{item[1]}</span><h1>{item[3]}</h1><p>{item[4]}</p><p className={s.artistList}>{item[2]}</p>{station===4&&<><ArchivePhoto id="regionalDance" className={s.stationPhoto}/><Evidence href={sources.sunrise}/><Evidence href={sources.assam}>Assam cultural reference</Evidence></>}<small>Artist names identify musical influences and station themes.</small><details><summary>Campus music / 2023</summary><p>IIITG’s Music Club organised Sounds of Bharat, a multilingual music programme, on 27 February 2023.</p><Evidence href={sources.campusMusic}/></details></article></section>
}
