"use client";
import {useState} from "react";
import {Evidence,sources} from "./evidence";
import s from "../studio.module.css";
const pages=[
  ["Music & culture","Music, art, dance and storytelling give us ways to express ourselves and encounter other perspectives."],
  ["Yuvaan","IIIT Guwahati’s annual cultural festival brings students together through performance, fine arts, literature, quizzes and more."],
  ["Explore the collection","Open a record, cassette or device to discover the festival’s documented history, creative activities and student community."],
];
export default function Notebook({close}:{close:()=>void}){
  const [page,setPage]=useState(0);
  return <div className={s.notebookOverlay}><section className={s.notebook} aria-label="Studio notebook"><div className={s.pageSpine}/><div className={s.notebookInner}><span className={s.smallCaps}>Studio notebook</span><h1>{pages[page][0]}</h1><p>{pages[page][1]}</p>{page===1&&<Evidence href={sources.campus}/>}<div className={s.pageControls}><button disabled={page===0} onClick={()=>setPage(page-1)}>← Previous</button><span>{page+1} / 3</span><button onClick={()=>page===2?close():setPage(page+1)}>{page===2?"Close notebook":"Turn page →"}</button></div></div></section></div>;
}
