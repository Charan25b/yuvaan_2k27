"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { collection, type Album, type Point, type Format } from "./collection";
import { Amp, Box, Cable, Cylinder, Drumkit, Guitar, Keyboard, makeTexture, Monitor, Pedal, Stand, Table, useTextures, Paper, Plant, Headphones } from "./StudioProps";
import styles from "./studio.module.css";

type Props = { paused: boolean; target: Album | null; interactive: boolean; reduced: boolean; onSelect: (album: Album) => void; onDevice: (format: Format) => void; onReady: () => void; onUnavailable: () => void };

function Cover({ album, width, height }: {album:Album;width:number;height:number}) {
  const texture = useMemo(()=>makeTexture((c,w,h)=>{
    if(album.format==="notebook"){
      const leather=c.createLinearGradient(0,0,w,h);
      leather.addColorStop(0,"#b47d43");
      leather.addColorStop(.5,"#815027");
      leather.addColorStop(1,"#56351f");
      c.fillStyle=leather;
      c.fillRect(0,0,w,h);
      let seed=71;
      for(let i=0;i<4200;i++){
        seed=seed*16807%2147483647;
        const x=seed/2147483647*w;
        seed=seed*16807%2147483647;
        const y=seed/2147483647*h;
        c.fillStyle=i%2?"rgba(255,225,176,.10)":"rgba(37,17,9,.13)";
        c.fillRect(x,y,2,2);
      }
      c.fillStyle="#56351f";
      c.fillRect(0,0,34,h);
      c.strokeStyle="#e5c38b";
      c.lineWidth=4;
      c.strokeRect(48,28,w-76,h-56);
      c.lineWidth=1.5;
      c.strokeRect(58,38,w-96,h-76);
      c.fillStyle="#f7e5bd";
      c.textAlign="center";
      c.font="bold 82px Georgia";
      c.fillText("YUVAAN",w*.52,h*.46,w*.78);
      c.font="bold 33px Arial";
      c.fillText("STUDIO NOTEBOOK",w*.52,h*.59,w*.72);
      c.strokeStyle="#dfbf87";
      c.beginPath();
      c.moveTo(w*.36,h*.66);
      c.lineTo(w*.68,h*.66);
      c.stroke();
      return;
    }
    c.fillStyle=album.world==="night"?"#252033":album.world==="prism"?"#181c20":album.world==="currents"?"#4e4858":album.world==="rock"?"#4b4237":album.world==="roots"?"#7a4b33":"#434844";
    c.fillRect(0,0,w,h);
    let seed=album.id.length*71;
    const rand=()=> {seed=seed*16807%2147483647;return seed/2147483647;};
    for(let k=0;k<3500;k++){c.fillStyle=k%2?"rgba(255,255,255,.06)":"rgba(0,0,0,.09)";c.fillRect(rand()*w,rand()*h,3,2);}
    c.strokeStyle=album.color;c.lineWidth=2.5;
    for(let i=0;i<8;i++){
      c.beginPath();c.arc(w*.5,h*.39,15+i*13,0,Math.PI*2);c.stroke();
    }
    c.fillStyle="#f3efe6";c.font="bold 25px Arial";c.textAlign="left";c.fillText(album.artist.toUpperCase(),24,36,w-48);
    c.font="bold 34px Arial";
    const parts=album.title.split(" ");let line="",y=h*.82;
    for(const word of parts){if(c.measureText(line+" "+word).width>w-44&&line){c.fillText(line,22,y,w-44);line=word;y+=37;}else line=(line+" "+word).trim();}
    c.fillText(line,22,y,w-44);
    c.font="12px Arial"; c.fillStyle=album.color;c.fillText("YUVAAN / LISTENING COPY",22,h-13,w-44);
  }),[album]);
  useEffect(()=>{
    let cancelled=false;
    if(album.artwork){
      new THREE.TextureLoader().load(album.artwork,image=>{
        if(!cancelled){
          const canvas=texture.image;
          canvas.getContext("2d")?.drawImage(image.image,0,0,canvas.width,canvas.height);
          texture.needsUpdate=true;
        }
        image.dispose();
      });
    }
    return ()=>{cancelled=true;texture.dispose();};
  },[album.artwork,texture]);
  return <mesh position={[0,0,.052]}><planeGeometry args={[width,height]}/><meshStandardMaterial map={texture} roughness={.72} emissive="#ffffff" emissiveMap={texture} emissiveIntensity={.3}/></mesh>;
}

// A single hit area per object keeps the hover stable across its decorative meshes.
function usePortalInteraction(interactive:boolean, onSelect:()=>void) {
  const [hovered,setHovered]=useState(false);
  const canvas=useThree(state=>state.gl.domElement);
  const hover=interactive&&hovered;
  useEffect(()=>{
    if(!hover)return;
    canvas.style.setProperty("cursor","pointer");
    return ()=>{canvas.style.removeProperty("cursor");};
  },[canvas,hover]);
  const handleHover=(event:ThreeEvent<PointerEvent>)=>{
    if(!interactive)return;
    event.stopPropagation();
    setHovered(true);
  };
  return {
    hover,
    handlers:{
      onPointerOver:handleHover,
      onPointerMove:handleHover,
      onPointerOut:()=>setHovered(false),
      onClick:(event:ThreeEvent<MouseEvent>)=>{
        if(!interactive)return;
        event.stopPropagation();
        setHovered(false);
        onSelect();
      },
    },
  };
}

function ObjectGlow({texture,size,hover,position=[0,0,0]}:{texture:THREE.Texture;size:[number,number];hover:boolean;position?:Point}) {
  return <sprite position={position} scale={[size[0],size[1],1]}>
    <spriteMaterial map={texture} color="#ffd59a" transparent opacity={hover?.48:.27} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false}/>
  </sprite>;
}

function RecordDisplay({album,onSelect,interactive,reduced,glowTexture}: {
  album:Album;onSelect:(album:Album)=>void;interactive:boolean;reduced:boolean;glowTexture:THREE.Texture;
}) {
  const {hover,handlers}=usePortalInteraction(interactive,()=>onSelect(album));
  const record=useRef<THREE.Group>(null);
  const edge=useRef<THREE.MeshStandardMaterial>(null);
  const sleeveSize=1.08;

  useFrame((_,dt)=>{
    if(record.current){
      record.current.position.x=THREE.MathUtils.damp(record.current.position.x,hover&&!reduced?.54:.42,7,dt);
      if(hover&&!reduced)record.current.rotation.z+=dt*.32;
    }
    if(edge.current)edge.current.emissiveIntensity=THREE.MathUtils.damp(edge.current.emissiveIntensity,hover?1.15:.48,6,dt);
  });

  return <group position={album.position} rotation={[0,-Math.PI/2+.12,0]}>
    <ObjectGlow texture={glowTexture} size={[2.05,1.72]} position={[.18,0,-.07]} hover={hover}/>
    <mesh visible={false} position={[.23,0,.045]} {...handlers}>
      <boxGeometry args={[1.66,1.19,.20]}/>
      <meshBasicMaterial/>
    </mesh>
    {/* A stained-wood mount and brass lip support the sleeve and exposed vinyl. */}
    <Box pos={[.18,0,-.09]} size={[1.52,1.18,.075]} color="#332c28" roughness={.55}/>
    <Box pos={[.18,-.59,.01]} size={[1.53,.045,.23]} color="#6c523b" roughness={.48}/>
    <Box pos={[.18,-.565,.13]} size={[1.53,.022,.021]} color="#c6a573" metal={.55} glow/>

    <group ref={record} position={[.42,0,-.015]}>
      <mesh rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.495,.495,.028,64]}/><meshStandardMaterial color="#141518" roughness={.38} metalness={.26}/></mesh>
      {Array.from({length:19},(_,i)=><mesh key={i} position={[0,0,.016]}>
        <ringGeometry args={[.18+i*.016,.181+i*.016,64]}/>
        <meshBasicMaterial color={i%3===0?"#565752":"#292a2d"}/>
      </mesh>)}
      <Cylinder pos={[0,0,.016]} radius={.148} height={.008} color={album.color} rotation={[Math.PI/2,0,0]}/>
      <mesh position={[0,0,.024]}><ringGeometry args={[.103,.106,48]}/><meshBasicMaterial color="#433f39"/></mesh>
      <Cylinder pos={[0,0,.023]} radius={.014} height={.009} color="#101113" rotation={[Math.PI/2,0,0]}/>
    </group>

    <mesh position={[0,0,.012]} castShadow receiveShadow>
      <boxGeometry args={[sleeveSize+.026,sleeveSize+.026,.047]}/>
      <meshStandardMaterial ref={edge} color="#7a6d57" emissive="#e7c58e" emissiveIntensity={.48} roughness={.63}/>
    </mesh>
    <Box pos={[0,0,.027]} size={[sleeveSize,sleeveSize,.044]} color="#252422"/>
    <Cover album={album} width={sleeveSize*.975} height={sleeveSize*.975}/>
    {hover&&<Html wrapperClass={styles.tooltipWrapper} center position={[0,.75,.12]} zIndexRange={[15,0]} style={{pointerEvents:"none"}}><div className={styles.objectTooltip}><strong>{album.title}</strong><span>{album.artist} · {album.chapter}</span></div></Html>}
  </group>;
}

function PortalObject({album,onSelect,interactive,selected,glowTexture}: {album:Album;onSelect:(album:Album)=>void;interactive:boolean;selected:boolean;glowTexture:THREE.Texture}) {
  const {hover,handlers}=usePortalInteraction(interactive,()=>onSelect(album));
  const edge=useRef<THREE.MeshStandardMaterial>(null);
  const group=useRef<THREE.Group>(null);
  const isNotebook=album.format==="notebook", isTicket=album.format==="ticket", isCassette=album.format==="cassette";
  const size:Point=isTicket?[.48,.32,.036]:isNotebook?[.62,.62,.075]:isCassette?[.33,.22,.045]:[.31,.31,.035];
  const rotation:Point=isNotebook?[-.30,-.25,0]:[-1.48,0,(collection.indexOf(album)%3-1)*.12];
  useFrame((_,dt)=>{
    if(edge.current) edge.current.emissiveIntensity=THREE.MathUtils.damp(edge.current.emissiveIntensity,hover?1.2:.65,6,dt);
    if(group.current) {group.current.position.y=THREE.MathUtils.damp(group.current.position.y,selected?.08:hover?.025:0,7,dt);group.current.position.z=THREE.MathUtils.damp(group.current.position.z,selected?.08:0,5,dt);}
  });
  return <group position={album.position} rotation={rotation}>
    <ObjectGlow texture={glowTexture} size={[size[0]*(isNotebook?2.0:1.85),Math.max(.42,size[1]*(isNotebook?1.8:1.3))]} hover={hover}/>
    <mesh position={[0,0,.055]} visible={false} {...handlers}><boxGeometry args={[size[0]+.09,size[1]+.09,.15]}/><meshBasicMaterial/></mesh>
    <group ref={group}>
      <mesh castShadow receiveShadow><boxGeometry args={[size[0]+.025,size[1]+.025,size[2]]}/><meshStandardMaterial color="#c7ba9d" emissive="#f5dfad" emissiveIntensity={.45} roughness={.7} ref={edge}/></mesh>
      <Box pos={[0,0,.014]} size={size} color={isNotebook?"#715031":isCassette?"#353733":"#44413c"}/>
      {isNotebook&&<group>
        <Box pos={[.015,0,.002]} size={[size[0]-.055,size[1]-.035,.075]} color="#e6cda4"/>
        <Box pos={[-size[0]/2+.026,0,.01]} size={[.052,size[1],.09]} color="#583821"/>
        <Box pos={[size[0]/2-.042,0,.056]} size={[.045,size[1]*.97,.012]} color="#593820"/>
      </group>}
      <group position={isCassette?[0,.04,0]:[0,0,0]}><Cover album={album} width={isCassette?size[1]*.56:size[0]*.94} height={size[1]*(isCassette?.56:.94)}/></group>
      {isCassette&&<group position={[0,-.048,.058]}><Box size={[size[0]*.63,.055,.008]} color="#222321"/>{[-.068,.068].map(x=><group key={x}><Cylinder pos={[x,0,.012]} radius={.024} height={.012} color="#c9c3b1" rotation={[Math.PI/2,0,0]}/><Cylinder pos={[x,0,.019]} radius={.013} height={.006} color="#272a25" rotation={[Math.PI/2,0,0]}/></group>)}</group>}
      {hover&&interactive&&<Html wrapperClass={styles.tooltipWrapper} center position={[0,size[1]/2+.18,.15]} zIndexRange={[15,0]} style={{pointerEvents:"none"}}><div className={styles.objectTooltip}><strong>{album.title}</strong><span>{album.artist} · {album.chapter}</span></div></Html>}
    </group>
  </group>;
}

function Turntable({pos,interactive,onSelect,reduced,glowTexture}:{pos:Point;interactive:boolean;onSelect:()=>void;reduced:boolean;glowTexture:THREE.Texture}) {
  const record=useRef<THREE.Group>(null);
  const {hover,handlers}=usePortalInteraction(interactive,onSelect);
  useFrame((_,dt)=>{if(record.current&&!reduced)record.current.rotation.y+=dt*.6;});
  return <group position={pos}>
    <ObjectGlow texture={glowTexture} size={[1.6,.82]} hover={hover} position={[0,.12,0]}/>
    <mesh position={[0,.12,0]} visible={false} {...handlers}><boxGeometry args={[1.09,.32,.85]}/><meshBasicMaterial/></mesh>
    <Box size={[1.03,.16,.79]} color="#635c4e" roughness={.48}/><Box pos={[0,.004,.403]} size={[1.0,.014,.012]} color="#cbb88e" glow/><Box pos={[0,.087,0]} size={[1,.025,.75]} color="#c6bcaa" glow={hover}/>
    <group position={[-.13,.112,0]} ref={record}>
      <Cylinder radius={.33} height={.036} color="#151617"/>
      {Array.from({length:8},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[0,.023,0]}><ringGeometry args={[.15+i*.022,.152+i*.022,48]}/><meshBasicMaterial color="#393a37"/></mesh>)}
      <Cylinder radius={.105} height={.045} color="#b8a388"/><Cylinder radius={.015} height={.064} color="#bbbcb2" metal={.6}/>
      <Box pos={[.042,.026,.027]} size={[.03,.007,.018]} color="#85786a"/>
    </group>
    <Cylinder pos={[.35,.14,-.22]} radius={.06} height={.095} color="#444741" metal={.5}/><Stand a={[.35,.20,-.22]} b={[.25,.165,.13]} color="#c9c7ba" radius={.012}/><Stand a={[.25,.165,.13]} b={[.10,.14,.06]} color="#bdbeb5" radius={.012}/><Box pos={[.085,.13,.06]} size={[.07,.035,.05]} color="#252725"/>
    <Box pos={[.38,.1,.25]} size={[.13,.035,.10]} color="#dad0b5" glow/>
    {hover&&interactive&&<Html wrapperClass={styles.tooltipWrapper} center position={[0,.56,0]} style={{pointerEvents:"none"}}><div className={styles.objectTooltip}><strong>Turntable</strong></div></Html>}
  </group>;
}
function CassetteDeck({pos}:{pos:Point}) {
  return <group position={pos}><Box size={[.95,.32,.49]} color="#53554f"/><Box pos={[0,0,.25]} size={[.92,.30,.025]} color="#b8b2a3"/><Box pos={[-.17,.035,.27]} size={[.44,.16,.022]} color="#282a26"/><Box pos={[-.17,.035,.286]} size={[.37,.10,.01]} color="#858d84"/>
    {[-.28,-.07].map(x=><Cylinder key={x} pos={[x,.03,.3]} radius={.042} height={.01} rotation={[Math.PI/2,0,0]} color="#363a36"/>)}
    {[0,1,2,3,4].map(i=><Box key={i} pos={[-.34+i*.08,-.105,.285]} size={[.06,.04,.025]} color="#41433e"/>)}
    <Cylinder pos={[.34,.05,.285]} radius={.078} height={.045} rotation={[Math.PI/2,0,0]} color="#41433e"/><Box pos={[.25,-.075,.27]} size={[.23,.025,.02]} color="#d7b572" glow/>
  </group>;
}
const deviceHitSizes:Partial<Record<Format,Point>>={
  cassette:[1.01,.38,.55], cd:[.82,.22,.55],
  mp3:[.24,.16,.37], phone:[.3,.17,.5],
  radio:[.73,.52,.37], tv:[.98,.82,.76],
};
function DevicePortal({format,position,interactive,onDevice,children,glowTexture}:{format:Format;position:Point;interactive:boolean;onDevice:(format:Format)=>void;children:React.ReactNode;glowTexture:THREE.Texture}) {
  const {hover,handlers}=usePortalInteraction(interactive,()=>onDevice(format));
  const size=deviceHitSizes[format]??[.5,.5,.5];
  const label={record:"Turntable",cassette:"Cassette deck",cd:"CD player",mp3:"MP3 player",phone:"Pocket playlist",radio:"FM radio",tv:"Yuvaan TV",notebook:"Notebook",ticket:"Pass"}[format];
  return <group position={position}>
    <ObjectGlow texture={glowTexture} size={[size[0]*1.7,Math.max(.48,size[1]*1.6)]} hover={hover} position={[0,format==="mp3"||format==="phone"?.08:0,0]}/>
    <mesh visible={false} {...handlers}><boxGeometry args={size}/><meshBasicMaterial/></mesh>
    {children}
    <Box pos={[0,-.04,.19]} size={[format==="phone"||format==="mp3"?.13:.32,.013,.015]} color="#d9be87" glow/>
    {hover&&<Html wrapperClass={styles.tooltipWrapper} center position={[0,.42,.15]} style={{pointerEvents:"none"}}><div className={styles.objectTooltip}><strong>{label}</strong></div></Html>}
  </group>;
}
function DeviceModel({format}:{format:Format}){
  if(format==="mp3"||format==="phone"){
    const phone=format==="phone";
    const items=collection.filter(album=>album.format===format);
    return <group rotation={[-1.45,0,.09]}>
      <Box size={[phone?.25:.19,phone?.46:.33,.045]} color={phone?"#292b2d":"#d0d0c6"} metal={.6}/>
      <Box pos={[0,phone?0:.09,.028]} size={[phone?.222:.164,phone?.41:.12,.008]} color="#252d34" glow/>
      {items.map((album,i)=><group key={album.id} position={phone?[-.045,.092-i*.16,-.012]:[-.039+i*.078,.09,-.012]}>
        <Cover album={album} width={phone?.105:.07} height={phone?.105:.07}/>
        {phone&&<Box pos={[.1,0,.052]} size={[.07,.017,.007]} color="#94a198"/>}
      </group>)}
      {!phone&&<Cylinder pos={[0,-.075,.027]} radius={.064} height={.012} color="#9c9c95" rotation={[Math.PI/2,0,0]}/>}
    </group>;
  }
  if(format==="cd")return <group><Box size={[.76,.13,.49]} color="#b6b8b1" metal={.5}/><Box pos={[0,.012,.253]} size={[.7,.063,.018]} color="#3c3f3d"/><Box pos={[.17,.012,.268]} size={[.18,.033,.008]} color="#6d977c" glow/><Cylinder pos={[-.26,0,.27]} radius={.035} height={.025} rotation={[Math.PI/2,0,0]} color="#cfcdc2"/></group>;
  if(format==="radio")return <group><Box size={[.67,.47,.30]} color="#66513d"/><Box pos={[0,0,.16]} size={[.63,.43,.035]} color="#b3a68d"/><Box pos={[-.14,-.04,.184]} size={[.29,.26,.012]} color="#393a32"/>{Array.from({length:9},(_,i)=><Box key={i} pos={[-.14,-.14+i*.025,.194]} size={[.25,.008,.01]} color="#8c8776"/>)}<Box pos={[.15,.11,.185]} size={[.22,.08,.01]} color="#c5b785" glow/>{[.07,.23].map(x=><Cylinder key={x} pos={[x,-.06,.20]} radius={.05} height={.04} rotation={[Math.PI/2,0,0]} color="#3e3b32"/>)}<Stand a={[.24,.22,0]} b={[.39,.85,-.02]} color="#b1b2a9" radius={.009}/></group>;
  return <group><Box size={[.92,.76,.70]} color="#8b8e87" roughness={.5}/><Box pos={[0,0,.36]} size={[.88,.72,.07]} color="#444946"/><Box pos={[-.086,.025,.409]} size={[.61,.51,.045]} color="#343e3f" glow/><Box pos={[.35,.10,.405]} size={[.12,.25,.018]} color="#31342f"/>{[.06,-.05].map(y=><Cylinder key={y} pos={[.35,y,.43]} radius={.035} height={.02} rotation={[Math.PI/2,0,0]} color="#9e9e91"/>)}<Box pos={[.35,-.24,.416]} size={[.10,.021,.01]} color="#83a080" glow/></group>;
}
function ShelfRecords({pos,count=12}: {pos:Point;count?:number}) {
  const palette=["#67564e","#a69c86","#5a625b","#4b464b","#aa866a","#c2b39a","#57494f"];
  return <group position={pos}>{Array.from({length:count},(_,i)=><Box key={i} pos={[i*.072,.31,0]} size={[.055,.61+(i%3)*.014,.57]} rotation={[0,0,(i%4)*.022]} color={palette[i%palette.length]}/>)}</group>;
}
function WindowPanel() {
  return <group position={[-4.92,2.65,1.28]} rotation={[0,Math.PI/2,0]}>
    <Box size={[2.85,2.07,.08]} color="#454842"/>
    <Box pos={[0,0,.048]} size={[2.62,1.84,.025]} color="#d2d9d6" glow/>
    <Box pos={[0,0,.07]} size={[.07,1.9,.08]} color="#55574d"/><Box pos={[0,0,.07]} size={[2.67,.07,.08]} color="#55574d"/>
    <Box pos={[0,-1.06,.05]} size={[3.07,.16,.35]} color="#c3b9a7"/>
    {[-1.48,1.48].map(x=><group key={x}>{Array.from({length:5},(_,i)=><Box key={i} pos={[x+i*.065-(x>0?.26:0),-.02,.095]} size={[.09,2.20,.17]} color={i%2?"#8a8375":"#a29a89"}/>)}</group>)}
  </group>;
}

function Room({target,interactive,reduced,onSelect,onDevice,onReady}:Omit<Props,"onUnavailable">) {
  const textures=useTextures();
  const glowTexture=useMemo(()=>makeTexture((context,width,height)=>{
    const radius=width/2;
    const gradient=context.createRadialGradient(radius,radius,0,radius,radius,radius);
    gradient.addColorStop(0,"rgba(255,255,255,.75)");
    gradient.addColorStop(.45,"rgba(255,255,255,.48)");
    gradient.addColorStop(1,"rgba(255,255,255,0)");
    context.fillStyle=gradient;
    context.fillRect(0,0,width,height);
  },128,128),[]);
  useEffect(()=>()=>glowTexture.dispose(),[glowTexture]);
  const {camera,size}=useThree();
  const focus=useRef(new THREE.Vector3(0,1.6,-1.4));
  const pos=useMemo(()=>new THREE.Vector3(),[]);
  const look=useMemo(()=>new THREE.Vector3(),[]);
  const ready=useRef(false);
  const selected=target?.position;
  useFrame(({pointer},dt)=>{
    if(!ready.current){ready.current=true;onReady();}
    const aspect=size.width/size.height;
    const portrait=aspect<.8;
    const roomDistance=portrait?Math.max(10.5,5.6/aspect):Math.max(7,12/aspect);
    if(selected){
      if(target?.format==="record")pos.set(selected[0]-2.3,selected[1]+.12,selected[2]+.40);
      else if(target?.format==="notebook")pos.set(selected[0]-.40,selected[1]+.42,selected[2]+1.55);
      else pos.set(selected[0]*.83,selected[1]+.65,selected[2]+1.75);
      look.set(...selected);
    } else {
      pos.set(-2.6+(reduced?0:pointer.x*.18),2.7+(reduced?0:pointer.y*.09),roomDistance);
      look.set(portrait?3:.15+Math.max(0,1.55-aspect)*1.7,1.95,portrait?-.8:-1.4);
    }
    const weight=reduced?1:1-Math.exp(-dt*(selected?2.8:3.8));
    camera.position.lerp(pos,weight);
    focus.current.lerp(look,weight);
    camera.lookAt(focus.current);
  });
  return <>
    <color attach="background" args={["#292b28"]}/>
    <ambientLight intensity={.58} color="#e7e5d8"/>
    <hemisphereLight args={["#dce5e6","#665342",1.35]}/>
    <directionalLight position={[-4.5,4.3,1.8]} intensity={2.05} color="#fff3dc" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-normalBias={.025}/>
    <pointLight position={[2.6,3.3,-2.0]} intensity={15} distance={7} color="#f5d4aa"/>
    <pointLight position={[.48,1.48,1.1]} intensity={1.5} distance={1.8} color="#ffe0ad"/>
    <Box pos={[0,-.1,.3]} size={[10.0,.20,8.8]} texture={textures.wood} color="#b0a18a"/>
    {Array.from({length:23},(_,i)=><Box key={i} pos={[-4.79+i*.435,.002,.3]} size={[.012,.004,8.8]} color="#675d4f"/>)}
    <Box pos={[0,4.75,-.04]} size={[10.3,.12,8.2]} color="#918e80" />
    <Box pos={[0,2.3,-4.06]} size={[10.2,4.8,.17]} color="#afafa0" texture={textures.wall}/>
    <Box pos={[-5.06,2.3,.02]} size={[.18,4.8,8.25]} color="#c1bfb0" texture={textures.wall}/>
    <Box pos={[5.06,2.3,-.92]} size={[.18,4.8,6.35]} color="#c1bfb0" texture={textures.wall}/>
    <Box pos={[0,.13,-3.93]} size={[10,.24,.065]} color="#7c7769"/>
    <Box pos={[-4.92,.12,.02]} size={[.06,.24,8]} color="#7c7769"/>
    <WindowPanel/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.027,.64]} receiveShadow><planeGeometry args={[6.95,4.5]}/><meshStandardMaterial map={textures.rug} roughness={1}/></mesh>
    <Table pos={[.25,.12,-2.30]} size={[7.12,1.58]} texture={textures.wood}>
      <Box pos={[2.83,.75,.02]} size={[1.11,1.15,1.34]} texture={textures.wood} color="#9e815f"/>
      {[.46,.80,1.14].map(y=><group key={y}><Box pos={[2.83,y,.71]} size={[1.04,.30,.028]} color="#856d53" texture={textures.wood}/><Box pos={[2.83,y,.75]} size={[.28,.035,.04]} color="#302f2c"/></group>)}
    </Table>
    <Monitor pos={[-2.78,1.96,-2.84]}/><Monitor pos={[-.05,1.96,-3.32]}/>
    <Turntable glowTexture={glowTexture} pos={[-1.18,1.63,-2.79]} interactive={interactive} reduced={reduced} onSelect={()=>onDevice("record")}/>
    <DevicePortal glowTexture={glowTexture} format="cassette" position={[.45,1.76,-2.84]} interactive={interactive} onDevice={onDevice}><CassetteDeck pos={[0,0,0]}/></DevicePortal>
    <DevicePortal glowTexture={glowTexture} format="cd" position={[1.45,1.67,-2.63]} interactive={interactive} onDevice={onDevice}><DeviceModel format="cd"/></DevicePortal>
    <Keyboard pos={[3.35,1.68,-2.36]} width={1.0}/>
    <ShelfRecords pos={[-2.55,1.57,-2.65]} count={9}/>
    <Box pos={[2.55,1.758,-3.29]} size={[2.28,.13,.82]} color="#8c7459" texture={textures.wood}/><Box pos={[2.55,1.65,-3.3]} size={[2.14,.10,.65]} color="#65543f"/>
    {(["mp3","phone","radio","tv"] as const).map(format=><DevicePortal glowTexture={glowTexture} key={format} format={format} position={collection.find(a=>a.format===format)!.position} interactive={interactive} onDevice={onDevice}><DeviceModel format={format}/></DevicePortal>)}
    {collection.filter(a=>a.format==="record").map(album=><RecordDisplay key={album.id} album={album} interactive={interactive} reduced={reduced} glowTexture={glowTexture} onSelect={onSelect}/>)}
    {collection.filter(a=>!["record","mp3","phone","radio","tv"].includes(a.format)).map(album=><PortalObject glowTexture={glowTexture} key={album.id} album={album} interactive={interactive} selected={target?.id===album.id} onSelect={onSelect}/>)}
    <group position={[-2.15,1.6,-1.84]}><Cylinder radius={.105} height={.21} color="#d7c8a8"/><Cylinder pos={[0,.108,0]} radius={.084} height={.009} color="#604331"/><mesh position={[.10,0,0]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.061,.014,8,20]}/><meshStandardMaterial color="#d7c8a8"/></mesh></group>
    <group position={[-3.24,1.60,-1.73]} rotation={[0,.13,0]}><Box size={[.28,.035,.19]} color="#b1a48e"/><Box pos={[.02,.035,-.015]} size={[.24,.027,.17]} color="#59584d"/><Box pos={[.07,.055,.02]} size={[.18,.02,.02]} color="#242723"/></group>
    <group position={[.4,.025,-.93]}>{Array.from({length:5},(_,i)=><Box key={i} pos={[i*.02,.03+i*.027,0]} rotation={[0,-.4+i*.12,0]} size={[.32,.026,.29]} color={["#a39179","#575951","#887e6d","#a8a08e","#696c61"][i]}/>)}</group>
    <Paper pos={[-2.15,1.581,-1.73]} rotation={.34}/>
    <Paper pos={[-1.84,1.584,-1.65]} rotation={-.31} kind="sheet"/>
    <Paper pos={[.14,1.59,-1.77]} rotation={.22}/>
    <Box pos={[-.18,1.60,-1.45]} size={[.25,.023,.022]} rotation={[0,-.25,0]} color="#2a2b27"/>
    <Plant pos={[-4.65,.02,-2.95]}/><Plant pos={[4.56,.01,1.55]}/><Plant pos={[-4.68,1.65,-1.50]} small/>
    <Headphones pos={[.98,1.24,.12]} rotation={[0,.15,-.16]}/>
    <Headphones pos={[-2.71,1.55,-1.74]} rotation={[Math.PI/2,0,.3]}/>
    <group position={[1.55,.025,-1.6]} rotation={[0,.17,0]}><Box pos={[0,.21,0]} size={[.77,.42,.55]} color="#6e6251" texture={textures.wood}/><Box pos={[0,.43,0]} size={[.80,.035,.59]} color="#383b35"/><ShelfRecords pos={[-.32,.44,0]} count={9}/></group>
    <group position={[-1.28,.035,-1.50]} rotation={[0,-.34,0]}>{Array.from({length:7},(_,i)=><Box key={i} pos={[i*.012,.033+i*.041,0]} size={[.63,.038,.61]} color={["#554f4a","#c7bca8","#6c575c","#928471","#a99e8b","#5d5c55","#c5baa2"][i]} rotation={[0,i*.07,0]}/>)}</group>
    <Box pos={[.65,.08,-1.27]} size={[.66,.13,.36]} color="#3d403b" rotation={[0,-.18,0]}/>
    <Pedal pos={[2.15,.06,.40]} color="#9b7e59" rotation={.32}/>
    <Box pos={[-.73,.06,-.08]} size={[.27,.05,.15]} color="#4e5049" rotation={[0,.8,0]}/>
    <Drumkit pos={[-3.52,.025,.36]}/>
    <Amp pos={[-2.95,.02,-.81]} texture={textures.grille}/>
    <Guitar pos={[-2.42,.02,-.62]} bass color="#73553c" rotation={[-.11,0,.17]}/>
    <Amp pos={[3.82,.02,.23]} texture={textures.grille}/>
    <Guitar pos={[3.29,.02,.77]} color="#8d4340" rotation={[-.06,-.1,-.19]}/>
    <group position={[4.1,0,-.84]} rotation={[-.2,0,.1]}><Guitar pos={[0,0,0]} color="#b18353" rotation={[0,0,0]}/></group>
    <Table pos={[3.23,0,1.68]} size={[1.56,.59]} texture={textures.wood}><Keyboard pos={[0,1.53,0]} width={1.43}/></Table>
    <group position={[.60,0,.43]} rotation={[0,-.19,0]}><Box pos={[0,.56,0]} size={[.70,.14,.65]} color="#96865c"/><Box pos={[0,1.04,-.30]} size={[.69,.72,.09]} color="#a49b82"/>{[-1,1].flatMap(x=>[-1,1].map(z=><Stand key={`${x}${z}`} a={[x*.27,.02,z*.26]} b={[x*.27,.51,z*.26]} radius={.037} color="#7e6047"/>))}</group>
    <Pedal pos={[-1.48,.07,1.42]} color="#8e797b" rotation={-.23}/><Pedal pos={[-.98,.07,1.60]} color="#56665b" rotation={.16}/><Pedal pos={[-.52,.07,1.42]} color="#c2b38a" rotation={-.1}/>
    <Cable points={[[-2.45,.12,-.62],[-2.7,.04,.56],[-1.9,.04,1.17],[-1.48,.07,1.42],[-1.10,.04,1.96],[-.98,.07,1.6]]}/>
    <Cable points={[[-.98,.07,1.6],[-.65,.035,1.97],[-.21,.035,1.81],[-.52,.07,1.42],[.45,.045,.95],[1.8,.045,.73],[3.75,.13,.38]]}/>
    <Cable points={[[1.05,1.55,-2.88],[1.12,.72,-2.91],[1.1,.03,-2.6],[.5,.032,-1.3],[-.20,.032,-1.5],[-.53,.032,-1.1],[-.2,.032,-.8]]}/>
    <Cable points={[[2.97,1.55,-3],[2.81,.05,-3.13],[3.63,.033,-2.9],[3.55,.033,-1.7],[3.87,.1,.02]]}/>
    <group position={[4.45,0,-3.38]}><Box pos={[0,1.95,0]} size={[.95,3.9,.46]} color="#483f34" texture={textures.wood}/>{[.3,1.2,2.05,2.95,3.65].map(y=><Box key={y} pos={[0,y,.03]} size={[1,.085,.55]} texture={textures.wood} color="#b69973"/>)}<ShelfRecords pos={[-.38,1.25,.09]} count={11}/><ShelfRecords pos={[-.38,2.98,.09]} count={11}/>{[-.22,.19].map((x,i)=><group key={x} position={[x,2.25,.20]}><Cylinder radius={i?.17:.14} top={i?.15:.125} height={.34} color={i?"#aaa196":"#987148"}/><Cylinder pos={[0,.18,0]} radius={i?.14:.12} height={.025} color="#ebe0c5"/><Cylinder pos={[0,.199,0]} radius={i?.068:.052} height={.01} color="#312e29"/></group>)}</group>
    <group position={[-1.37,3.08,-3.87]}><Box size={[5.2,.09,.50]} texture={textures.wood} color="#9a8160"/><ShelfRecords pos={[-2.45,.045,.01]} count={14}/><ShelfRecords pos={[-.95,.045,.01]} count={14}/><ShelfRecords pos={[.55,.045,.01]} count={15}/></group>
    {[-1.50,.2,1.9].map((x,i)=><group key={x} position={[x,4.10,-3.89]}><Box size={[.87,1.02,.055]} color="#5f4e3b"/><Box pos={[0,0,.04]} size={[.78,.92,.018]} color={["#7e7770","#323939","#b5a48b"][i]}/><mesh position={[0,0,.055]}><ringGeometry args={[.18,.185,40]}/><meshBasicMaterial color="#d1bd99"/></mesh><Box pos={[0,-.28,.055]} size={[.5,.013,.01]} color="#d3bfa1"/></group>)}
    <group position={[-3.8,1.65,-2.55]}><Stand a={[0,0,0]} b={[0,.74,0]} radius={.017}/><Stand a={[0,.74,0]} b={[.28,1.05,.03]} radius={.016}/><Cylinder pos={[.28,1.05,.03]} radius={.075} height={.22} color="#d4c6ad" rotation={[0,0,-.62]} metal={.3}/><Box pos={[.28,1.18,.03]} size={[.27,.05,.27]} color="#b8aa86"/></group>
  </>;
}
export default function Room3D(props:Props) {
  return <Canvas frameloop={props.paused?"never":"always"} shadows camera={{position:[-2.6,2.7,7],fov:54,near:.1,far:65}} dpr={[1,1.5]} gl={{antialias:true,powerPreference:"high-performance"}} fallback={<div className={styles.roomFallback} />} onCreated={({gl})=>{const lost=(e:Event)=>{e.preventDefault();props.onUnavailable();};gl.domElement.addEventListener("webglcontextlost",lost,{once:true});}}>
    <Room {...props}/>
  </Canvas>;
}
