"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Html, RoundedBox, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { collection, type Album, type Point, type Format } from "./collection";
import { Amp, Box, Cable, Cylinder, Drumkit, Guitar, Keyboard, makeTexture, Monitor, Pedal, Stand, Table, useTextures, Paper, Plant, Headphones } from "./StudioProps";
import styles from "./studio.module.css";
import {CDTray, DialScale, MediaTransfer, PlayerScreen, RadioNeedle, Tonearm, TVPower, Wheel, type PlaybackClock} from "./Playback3D";
import {PLAYBACK_MS, RETURN_MS, devicePoints, playerPoint, smooth} from "./playback";

type Props = { paused: boolean; returning:boolean; target: Album | null; interactive: boolean; reduced: boolean; onSelect: (album: Album) => void; onDevice: (format: Format) => void; onReady: () => void; onUnavailable: () => void };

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
    if(album.format==="ticket"){
      c.fillStyle="#d8c5a4";c.fillRect(0,0,w,h);c.fillStyle="#292626";c.fillRect(0,0,w,h*.39);
      c.fillStyle="#f2ddba";c.textAlign="center";c.font="bold 62px Arial";c.fillText("YUVAAN",w/2,h*.22,w*.88);
      c.font="bold 28px Arial";c.fillText("2027",w/2,h*.33);
      c.fillStyle="#44342d";c.font="bold 36px Arial";c.fillText("ALL-ACCESS",w/2,h*.56,w*.88);
      c.font="20px Arial";c.fillText("THE ENCORE",w/2,h*.67);
      for(let i=0;i<29;i++){c.fillRect(50+i*14,h*.76,3+(i%3),h*.15);}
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

function RecordDisplay({album,onSelect,interactive,reduced,glowTexture,selected}: {
  album:Album;onSelect:(album:Album)=>void;interactive:boolean;reduced:boolean;glowTexture:THREE.Texture;selected:boolean;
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

    <group ref={record} position={[.42,0,-.015]} visible={!selected}>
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

function PortalObject({album,onSelect,interactive,selected,glowTexture,clock}: {album:Album;onSelect:(album:Album)=>void;interactive:boolean;selected:boolean;glowTexture:THREE.Texture;clock:PlaybackClock}) {
  const {hover,handlers}=usePortalInteraction(interactive,()=>onSelect(album));
  const edge=useRef<THREE.MeshStandardMaterial>(null);
  const group=useRef<THREE.Group>(null);
  const scan=useRef<THREE.Group>(null);
  const isNotebook=album.format==="notebook", isTicket=album.format==="ticket", isCassette=album.format==="cassette";
  const size:Point=isTicket?[.48,.32,.036]:isNotebook?[.62,.62,.075]:isCassette?[.33,.22,.045]:[.31,.31,.035];
  const rotation:Point=isTicket?[0,0,-.10]:isNotebook?[-1.5,0,-.25]:[-1.48,0,(collection.indexOf(album)%3-1)*.12];
  useFrame((_,dt)=>{
    if(edge.current) edge.current.emissiveIntensity=THREE.MathUtils.damp(edge.current.emissiveIntensity,hover?1.2:.65,6,dt);
    if(group.current) {
      const lift=isTicket&&selected?smooth((clock.current-.5)/.65):0;
      group.current.position.y=THREE.MathUtils.damp(group.current.position.y,selected?.08+lift*.09:hover?.025:0,7,dt);
      group.current.position.z=THREE.MathUtils.damp(group.current.position.z,selected?.08+lift*.24:0,5,dt);
      if(isTicket)group.current.rotation.y=selected?Math.sin(smooth((clock.current-.8)/.85)*Math.PI)*.35:0;
    }
    if(scan.current){scan.current.visible=isTicket&&selected&&clock.current>1.5&&clock.current<2.8;scan.current.position.y=-.14+.28*smooth((clock.current-1.5)/1.1);}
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
      {isTicket&&<group ref={scan}><Box pos={[0,0,.066]} size={[.45,.008,.004]} color="#7de0c4" glow/></group>}
      {isCassette&&<group position={[0,-.048,.058]}><Box size={[size[0]*.63,.055,.008]} color="#222321"/>{[-.068,.068].map(x=><group key={x}><Cylinder pos={[x,0,.012]} radius={.024} height={.012} color="#c9c3b1" rotation={[Math.PI/2,0,0]}/><Cylinder pos={[x,0,.019]} radius={.013} height={.006} color="#272a25" rotation={[Math.PI/2,0,0]}/></group>)}</group>}
      {hover&&interactive&&<Html wrapperClass={styles.tooltipWrapper} center position={[0,size[1]/2+.18,.15]} zIndexRange={[15,0]} style={{pointerEvents:"none"}}><div className={styles.objectTooltip}><strong>{album.title}</strong><span>{album.artist} · {album.chapter}</span></div></Html>}
    </group>
  </group>;
}

function Turntable({pos,interactive,onSelect,reduced,glowTexture,active,clock}:{pos:Point;interactive:boolean;onSelect:()=>void;reduced:boolean;glowTexture:THREE.Texture;active:boolean;clock:PlaybackClock}) {
  const record=useRef<THREE.Group>(null);
  const {hover,handlers}=usePortalInteraction(interactive,onSelect);
  useFrame((_,dt)=>{if(record.current&&!reduced&&active)record.current.rotation.y+=dt*3.49;});
  return <group position={pos}>
    <ObjectGlow texture={glowTexture} size={[1.6,.82]} hover={hover} position={[0,.12,0]}/>
    <mesh position={[0,.12,0]} visible={false} {...handlers}><boxGeometry args={[1.09,.32,.85]}/><meshBasicMaterial/></mesh>
    <RoundedBox args={[1.03,.16,.79]} radius={.022} smoothness={3}><meshStandardMaterial color="#61594c" roughness={.48}/></RoundedBox><Box pos={[0,.004,.403]} size={[1.0,.014,.012]} color="#cbb88e" glow/><Box pos={[0,.087,0]} size={[1,.025,.75]} color="#c6bcaa" glow={hover}/>
    <group position={[-.13,.112,0]} ref={record}>
      <Cylinder radius={.342} height={.036} color="#555651" metal={.8}/>
      <Cylinder radius={.33} height={.038} color="#222322"/>
      {Array.from({length:8},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[0,.023,0]}><ringGeometry args={[.15+i*.022,.152+i*.022,48]}/><meshBasicMaterial color="#393a37"/></mesh>)}
      <Cylinder radius={.015} height={.064} color="#bbbcb2" metal={.6}/>

    </group>
    <Cylinder pos={[.35,.14,-.22]} radius={.06} height={.095} color="#444741" metal={.5}/><Tonearm clock={clock} active={active}/>
    <Box pos={[.38,.1,.25]} size={[.13,.035,.10]} color="#dad0b5" glow/>
    {hover&&interactive&&<Html wrapperClass={styles.tooltipWrapper} center position={[0,.56,0]} style={{pointerEvents:"none"}}><div className={styles.objectTooltip}><strong>Turntable</strong></div></Html>}
  </group>;
}
function CassetteDeck({pos,active,clock}:{pos:Point;active:boolean;clock:PlaybackClock}) {
  const door=useRef<THREE.Group>(null);
  useFrame(()=>{if(door.current){const t=active?clock.current:0;door.current.rotation.x=.9*smooth((t-.55)/.45)*(1-smooth((t-1.78)/.35));}});
  return <group position={pos}><Box size={[.95,.32,.49]} color="#53554f"/><Box pos={[0,0,.25]} size={[.92,.30,.025]} color="#b8b2a3"/><Box pos={[-.17,.035,.27]} size={[.44,.23,.022]} color="#151715"/>
    <group ref={door} position={[-.17,-.09,.32]}><Box pos={[0,.015,0]} size={[.45,.035,.018]} color="#5b5a54"/><Box pos={[0,.225,0]} size={[.45,.03,.018]} color="#5b5a54"/>
      {[-.215,.215].map(x=><Box key={x} pos={[x,.12,0]} size={[.025,.22,.018]} color="#65635c"/>)}
      <mesh position={[0,.12,.012]}><planeGeometry args={[.40,.192]}/><meshStandardMaterial color="#d4d9d4" transparent opacity={.12} roughness={.13} depthWrite={false}/></mesh>
    </group>
    {[0,1,2,3,4].map(i=><Box key={i} pos={[-.34+i*.08,-.105,.285]} size={[.06,.04,.025]} color="#41433e"/>)}
    <Cylinder pos={[.34,.05,.285]} radius={.078} height={.045} rotation={[Math.PI/2,0,0]} color="#41433e"/><Box pos={[.25,-.075,.27]} size={[.23,.025,.02]} color="#d7b572" glow/>
  </group>;
}
const deviceHitSizes:Partial<Record<Format,Point>>={
  cassette:[1.01,.38,.55], cd:[.88,.29,.59],
  mp3:[.34,.23,.48], phone:[.37,.23,.56],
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

    {hover&&<Html wrapperClass={styles.tooltipWrapper} center position={[0,.42,.15]} style={{pointerEvents:"none"}}><div className={styles.objectTooltip}><strong>{label}</strong></div></Html>}
  </group>;
}
function DeviceModel({format,clock,target}:{format:Format;clock:PlaybackClock;target:Album|null}){
  if(format==="mp3"||format==="phone"){
    const phone=format==="phone";
    const active=target?.format===format;
    const items=collection.filter(album=>album.format===format);
    return <group rotation={[-1.45,0,.09]}>
      <RoundedBox args={[phone?.25:.19,phone?.46:.33,.045]} radius={phone?.021:.012} smoothness={3}><meshStandardMaterial color={phone?"#202326":"#aab0af"} metalness={.55} roughness={.27}/></RoundedBox>
      <RoundedBox position={[0,phone?0:.09,.025]} args={[phone?.233:.172,phone?.42:.139,.01]} radius={.005} smoothness={3}><meshStandardMaterial color="#161c21" roughness={.22}/></RoundedBox>
      <PlayerScreen albums={items} target={active?target:null} phone={phone} clock={clock}/>
      {phone?<><Box pos={[0,.207,.033]} size={[.055,.006,.002]} color="#222526"/><Cylinder pos={[.052,.207,.034]} radius={.005} height={.003} rotation={[Math.PI/2,0,0]} color="#33434c"/><Box pos={[-.126,.10,0]} size={[.008,.055,.012]} color="#50565a"/></>:<Wheel clock={clock} active={active}/>}
    </group>;
  }
  if(format==="cd")return <group>
    <Box pos={[0,-.042,0]} size={[.76,.075,.49]} color="#b6b8b1" metal={.5}/>
    {[-.30,.30].map(x=><Box key={x} pos={[x,.047,0]} size={[.16,.10,.49]} color="#9da09c" metal={.6}/>)}
    <Box pos={[0,.055,-.21]} size={[.45,.105,.08]} color="#878c89" metal={.6}/>
    <CDTray clock={clock} active={target?.format==="cd"}/>
    <mesh position={[0,.113,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[.43,.4]}/><meshStandardMaterial color="#a3b0ac" opacity={.17} transparent depthWrite={false} roughness={.18}/></mesh>
    <Box pos={[.28,.037,.251]} size={[.13,.06,.02]} color="#383f3c"/>
    <Box pos={[.28,.037,.265]} size={[.09,.025,.008]} color="#6d977c" glow/>
    <Cylinder pos={[-.30,.045,.265]} radius={.027} height={.025} rotation={[Math.PI/2,0,0]} color="#cfcdc2"/>
  </group>;
  if(format==="radio")return <group><RoundedBox args={[.67,.47,.30]} radius={.025} smoothness={3}><meshStandardMaterial color="#655442" roughness={.6}/></RoundedBox><Box pos={[0,0,.16]} size={[.63,.43,.035]} color="#b3a68d"/><Box pos={[-.14,-.04,.184]} size={[.29,.26,.012]} color="#393a32"/>{Array.from({length:9},(_,i)=><Box key={i} pos={[-.14,-.14+i*.025,.194]} size={[.25,.008,.01]} color="#8c8776"/>)}<DialScale/><Cylinder pos={[.07,-.06,.20]} radius={.05} height={.04} rotation={[Math.PI/2,0,0]} color="#3e3b32"/><RadioNeedle clock={clock} active={target?.format==="radio"}/><Stand a={[.24,.22,0]} b={[.39,.85,-.02]} color="#b1b2a9" radius={.009}/></group>;
  return <group><Suspense fallback={null}><LicensedProp asset="television_02" position={[0,-.36,0]} scale={1.75}/></Suspense><TVPower clock={clock} active={target?.format==="tv"} position={[0,.10,.223]}/></group>;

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

function LicensedProp({asset,position,rotation=[0,0,0],scale=1}:{asset:"cassette"|"television_02"|"mid_century_lounge_chair";position:Point;rotation?:Point;scale?:number}){
  const path=asset==="cassette"?"/about/materials/cassette/cassette_player_1k.gltf":`/about/materials/${asset}/${asset}_1k.gltf`;
  const {scene}=useGLTF(path);
  const model=useMemo(()=>{
    const clone=scene.clone(true);
    clone.traverse(obj=>{if(obj instanceof THREE.Mesh){obj.castShadow=true;obj.receiveShadow=true;}});
    return clone;
  },[scene]);
  return <primitive object={model} position={position} rotation={rotation} scale={scale}/>;
}

function Room({target,returning,interactive,reduced,onSelect,onDevice,onReady}:Omit<Props,"onUnavailable">) {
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
  const clock=useRef(0);
  const previous=useRef<string|null>(null);
  const previousReturn=useRef(false);
  const returnStart=useRef(0);
  const startTime=useRef(0);
  const idle=useMemo(()=>new THREE.Vector3(),[]);
  const idleLook=useMemo(()=>new THREE.Vector3(),[]);
  const first=useMemo(()=>new THREE.Vector3(),[]);
  const last=useMemo(()=>new THREE.Vector3(),[]);
  const firstLook=useMemo(()=>new THREE.Vector3(),[]);
  const lastLook=useMemo(()=>new THREE.Vector3(),[]);
  useFrame(({pointer},dt)=>{
    if(!ready.current){ready.current=true;onReady();}
    const aspect=size.width/size.height;
    const portrait=aspect<.8;
    const roomDistance=portrait?Math.max(10.5,5.6/aspect):Math.max(7,12/aspect);
    idle.set(-2.6+(reduced?0:pointer.x*.18),2.7+(reduced?0:pointer.y*.09),roomDistance);
    idleLook.set(portrait?2:.15+Math.max(0,1.55-aspect)*1.7,1.82,portrait?-.8:-1.4);
    if(target&&selected){
      if(previous.current!==target.id||previousReturn.current!==returning){
        previous.current=target.id;previousReturn.current=returning;startTime.current=performance.now();
        if(returning)returnStart.current=clock.current;
      }
      const elapsed=performance.now()-startTime.current;
      clock.current=returning?returnStart.current*(1-smooth(elapsed/RETURN_MS)):Math.min(PLAYBACK_MS/1000,elapsed/1000);
      const t=clock.current;
      const device=playerPoint(target);
      firstLook.set(...selected);
      if(target.format==="record")first.set(selected[0]-2.0,selected[1]+.16,selected[2]+.45);
      else first.set(selected[0]-.5,selected[1]+.60,selected[2]+1.20);
      lastLook.set(...device);
      if(target.format==="record"||target.format==="cd")last.set(device[0]-.34,device[1]+1.05,device[2]+1.10);
      else if(target.format==="mp3"||target.format==="phone")last.set(device[0]-.06,device[1]+.77,device[2]+.45);
      else if(target.format==="cassette")last.set(device[0]-.13,device[1]+.16,device[2]+1.0);
      else last.set(device[0]-.1,device[1]+.18,device[2]+1.3);
      const initial=smooth(t/.8);
      const movement=smooth((t-.8)/1.6);
      pos.copy(idle).lerp(first,initial).lerp(last,movement);
      look.copy(idleLook).lerp(firstLook,initial).lerp(lastLook,movement);
      if(t>2.4){const zoom=smooth((t-2.4)/1.25);pos.lerp(lastLook,.38*zoom);}
      camera.position.lerp(pos,reduced?1:1-Math.exp(-dt*11));
      focus.current.lerp(look,reduced?1:1-Math.exp(-dt*11));
    }else{
      previous.current=null;previousReturn.current=false;clock.current=0;
      camera.position.lerp(idle,reduced?1:1-Math.exp(-dt*3.8));
      focus.current.lerp(idleLook,reduced?1:1-Math.exp(-dt*3.8));
    }
    camera.lookAt(focus.current);
  });
  return <>
    <color attach="background" args={["#292b28"]}/>
    <Suspense fallback={null}><Environment files="/about/materials/studio_small_03_1k.hdr" environmentIntensity={.12}/></Suspense>
    <ambientLight intensity={.70} color="#e7e5d8"/>
    <hemisphereLight args={["#dce5e6","#665342",1.08]}/>
    <directionalLight position={[-4.5,4.3,1.8]} intensity={2.25} color="#fff3dc" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-normalBias={.025}/>
    <pointLight position={[2.6,3.3,-2.0]} intensity={9} distance={7} color="#f5d4aa"/>
    <pointLight position={[.48,1.48,1.1]} intensity={1.5} distance={1.8} color="#ffe0ad"/>
    <Box pos={[0,-.1,.3]} size={[10.0,.20,8.8]} texture={textures.floor} color="#b0a18a"/>

    <Box pos={[0,4.75,-.04]} size={[10.3,.12,8.2]} color="#918e80" />
    <Box pos={[0,2.3,-4.06]} size={[10.2,4.8,.17]} color="#afafa0" texture={textures.wall}/>
    <Box pos={[-5.06,2.3,.02]} size={[.18,4.8,8.25]} color="#c1bfb0" texture={textures.wall}/>
    <Box pos={[5.06,2.3,-.92]} size={[.18,4.8,6.35]} color="#c1bfb0" texture={textures.wall}/>
    <Box pos={[0,.13,-3.93]} size={[10,.24,.065]} color="#7c7769"/>
    <Box pos={[-4.92,.12,.02]} size={[.06,.24,8]} color="#7c7769"/>
    <WindowPanel/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.027,.64]} receiveShadow><planeGeometry args={[6.95,4.5]}/><meshStandardMaterial map={textures.rug} roughness={1}/></mesh>
    <Table pos={[-2.20,.12,-2.50]} size={[4.65,1.62]} texture={textures.wood}/>
    <Monitor pos={[-3.95,1.96,-2.91]}/><Monitor pos={[-.42,1.96,-2.91]}/>
    {[-2.88,-1.75].map(x=><group key={x} position={[x,2.06,-3.0]}><Box size={[1.06,.62,.075]} color="#202426"/><Box pos={[0,0,.044]} size={[.99,.54,.012]} color="#343e3e"/><Box pos={[0,-.49,0]} size={[.35,.065,.29]} color="#333633"/><Stand a={[0,-.4,0]} b={[0,-.2,0]} radius={.026}/>{Array.from({length:8},(_,i)=><Box key={i} pos={[-.43+i*.115,-.04,.053]} size={[.09,.065+(i%3)*.04,.006]} color="#7f9885" glow/>)}</group>)}
    <Keyboard pos={[-2.45,1.66,-2.23]} width={1.35}/>
    <group position={[-.80,1.61,-2.32]}><Box size={[.65,.13,.45]} color="#303432"/>{Array.from({length:8},(_,i)=><group key={i} position={[-.27+i*.075,.08,0]}><Cylinder radius={.019} height={.024} color="#929890"/><Box pos={[0,0,.12]} size={[.035,.015,.09]} color="#7f8178"/></group>)}</group>
    {/* Separate listening zones keep the studio desk clear. */}
    <Box pos={[4.02,.70,-1.25]} size={[1.32,1.38,1.12]} color="#8c7053" texture={textures.wood}/>
    <Box pos={[4.02,1.39,-1.25]} size={[1.39,.13,1.22]} color="#9c825f" texture={textures.wood}/>
    <Turntable glowTexture={glowTexture} pos={devicePoints.record!} interactive={interactive} reduced={reduced} onSelect={()=>onDevice("record")} active={target?.format==="record"} clock={clock}/>
    <Box pos={[.77,.42,-2.22]} size={[1.66,.80,.94]} color="#725b45" texture={textures.wood}/>
    <Box pos={[.77,.81,-2.22]} size={[1.72,.11,1.00]} color="#9c825f" texture={textures.wood}/>
    <DevicePortal glowTexture={glowTexture} format="cassette" position={devicePoints.cassette!} interactive={interactive} onDevice={onDevice}><CassetteDeck pos={[0,0,0]} active={target?.format==="cassette"} clock={clock}/></DevicePortal>
    <Suspense fallback={null}><LicensedProp asset="cassette" position={[.21,.89,-2.45]} rotation={[-Math.PI/2,0,.12]} scale={1.25}/></Suspense>
    <Box pos={[2.23,.57,-2.33]} size={[1.35,1.12,.89]} color="#71583e" texture={textures.wood}/>
    <Box pos={[2.23,1.11,-2.33]} size={[1.42,.11,.95]} color="#9b815f" texture={textures.wood}/>
    <DevicePortal glowTexture={glowTexture} format="cd" position={devicePoints.cd!} interactive={interactive} onDevice={onDevice}><DeviceModel format="cd" clock={clock} target={target}/></DevicePortal>
    <Box pos={[2.78,.78,-3.48]} size={[.94,1.54,.68]} color="#6c6556" texture={textures.wood}/>
    <Box pos={[3.65,1.51,-3.12]} size={[.86,.13,.72]} color="#937858" texture={textures.wood}/>
    {[-.32,.32].map(x=><Box key={x} pos={[3.65+x,.72,-3.12]} size={[.08,1.44,.08]} color="#554539"/>)}
    <Suspense fallback={null}><LicensedProp asset="mid_century_lounge_chair" position={[-2.65,.02,1.03]} rotation={[0,.5,0]} scale={.92}/></Suspense>
    <group position={[-1.06,0,.91]}><mesh position={[0,.73,0]} castShadow receiveShadow><cylinderGeometry args={[.56,.56,.07,64]}/><meshStandardMaterial color="#d2bda2" map={textures.wood} roughness={.64}/></mesh><Stand a={[-.28,.02,0]} b={[-.28,.69,0]} radius={.033}/><Stand a={[.28,.02,0]} b={[.28,.69,0]} radius={.033}/><Stand a={[0,.02,-.30]} b={[0,.69,-.30]} radius={.033}/></group>
    {(["mp3","phone","radio","tv"] as const).map(format=><DevicePortal glowTexture={glowTexture} key={format} format={format} position={collection.find(a=>a.format===format)!.position} interactive={interactive} onDevice={onDevice}><DeviceModel format={format} clock={clock} target={target}/></DevicePortal>)}
    {target&&["record","cassette","cd"].includes(target.format)&&<MediaTransfer key={target.id} album={target} clock={clock}/>}
    {collection.filter(a=>a.format==="record").map(album=><RecordDisplay key={album.id} album={album} interactive={interactive} reduced={reduced} glowTexture={glowTexture} selected={target?.id===album.id} onSelect={onSelect}/>)}
    <Stand a={[3.35,3.16,-3.94]} b={[3.35,3.16,-3.72]} radius={.025} color="#82756a"/><Cable points={[[3.35,3.16,-3.73],[3.26,3.09,-3.73],[3.34,3.03,-3.72],[3.42,3.10,-3.73],[3.35,3.16,-3.73]]} radius={.009} color="#57443b"/>
    {collection.filter(a=>!["record","mp3","phone","radio","tv"].includes(a.format)).map(album=><PortalObject glowTexture={glowTexture} key={album.id} album={album} interactive={interactive} selected={target?.id===album.id} clock={clock} onSelect={onSelect}/>)}
    <group position={[-2.15,1.6,-1.84]}><Cylinder radius={.105} height={.21} color="#d7c8a8"/><Cylinder pos={[0,.108,0]} radius={.084} height={.009} color="#604331"/><mesh position={[.10,0,0]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.061,.014,8,20]}/><meshStandardMaterial color="#d7c8a8"/></mesh></group>
    <group position={[-3.24,1.60,-1.73]} rotation={[0,.13,0]}><Box size={[.28,.035,.19]} color="#b1a48e"/><Box pos={[.02,.035,-.015]} size={[.24,.027,.17]} color="#59584d"/><Box pos={[.07,.055,.02]} size={[.18,.02,.02]} color="#242723"/></group>
    <group position={[.4,.025,-.93]}>{Array.from({length:5},(_,i)=><Box key={i} pos={[i*.02,.03+i*.027,0]} rotation={[0,-.4+i*.12,0]} size={[.32,.026,.29]} color={["#a39179","#575951","#887e6d","#a8a08e","#696c61"][i]}/>)}</group>
    <Paper pos={[-2.15,1.581,-1.73]} rotation={.34}/>
    <Paper pos={[-1.84,1.584,-1.65]} rotation={-.31} kind="sheet"/>


    <Plant pos={[-4.65,.02,-2.95]}/><Plant pos={[4.56,.01,1.55]}/><Plant pos={[-4.68,1.65,-1.50]} small/>
    <Headphones pos={[-1.10,.80,1.20]} rotation={[-Math.PI/2,0,.3]}/>
    <Headphones pos={[-2.71,1.55,-1.74]} rotation={[Math.PI/2,0,.3]}/>
    <group position={[1.55,.025,-1.6]} rotation={[0,.17,0]}><Box pos={[0,.21,0]} size={[.77,.42,.55]} color="#6e6251" texture={textures.wood}/><Box pos={[0,.43,0]} size={[.80,.035,.59]} color="#383b35"/><ShelfRecords pos={[-.32,.44,0]} count={9}/></group>
    <group position={[-1.28,.035,-1.50]} rotation={[0,-.34,0]}>{Array.from({length:7},(_,i)=><Box key={i} pos={[i*.012,.033+i*.041,0]} size={[.63,.038,.61]} color={["#554f4a","#c7bca8","#6c575c","#928471","#a99e8b","#5d5c55","#c5baa2"][i]} rotation={[0,i*.07,0]}/>)}</group>
    <Box pos={[.65,.08,-1.27]} size={[.66,.13,.36]} color="#3d403b" rotation={[0,-.18,0]}/>
    <Pedal pos={[2.15,.06,.40]} color="#9b7e59" rotation={.32}/>
    <Box pos={[-.73,.06,-.08]} size={[.27,.05,.15]} color="#4e5049" rotation={[0,.8,0]}/>
    <Drumkit pos={[-4.05,.025,-.58]}/>
    <Amp pos={[-3.0,.02,-1.25]} texture={textures.grille}/>
    <Guitar pos={[-2.42,.02,-.62]} bass color="#73553c" rotation={[-.11,0,.17]}/>
    <Amp pos={[3.82,.02,.58]} texture={textures.grille}/>
    <Guitar pos={[3.29,.02,.77]} color="#8d4340" rotation={[-.06,-.1,-.19]}/>
    <group position={[4.45,0,.85]} rotation={[-.04,0,.08]}><Guitar pos={[0,0,0]} color="#b18353" rotation={[0,0,0]}/></group>
    <Table pos={[3.23,0,1.68]} size={[1.56,.59]} texture={textures.wood}><Keyboard pos={[0,1.53,0]} width={1.43}/></Table>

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
  return <Canvas frameloop={props.paused?"never":"always"} shadows camera={{position:[-2.6,2.7,7],fov:54,near:.1,far:65}} dpr={[1,1.25]} gl={{antialias:true,powerPreference:"high-performance"}} fallback={<div className={styles.roomFallback} />} onCreated={({gl})=>{const lost=(e:Event)=>{e.preventDefault();props.onUnavailable();};gl.domElement.addEventListener("webglcontextlost",lost,{once:true});}}>
    <Room {...props}/>
  </Canvas>;
}
