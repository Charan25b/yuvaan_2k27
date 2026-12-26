"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, RoundedBox, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { collection, albumGlow, deviceGlow, type Album, type Point, type Format } from "./collection";
import { Box, PickableEdge, Cable, Cylinder, Keyboard, makeTexture, Monitor, Pedal, Stand, Table, useTextures, Paper, Headphones } from "./StudioProps";
import {NightLights,NightWindow} from "./NightLights";
import {Model,Shade,Shades,WallPrint} from "./Props3D";
import type {ShadingMaker} from "@/components/three/ContactShading";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {Merged} from "@/components/three/Merged";
import {Painter} from "@/components/three/Painter";
import {Pace} from "@/components/three/Pace";
import {penumbra,SOFT_SHADOWS} from "@/components/three/softShadows";
import styles from "./studio.module.css";
import {CDTray, Handheld, MediaTransfer, PlayerScreen, Tonearm, TVPower, Wheel, type PlaybackClock} from "./Playback3D";
import {between,devicePoints,doorAngle,isLoaded,playbackMs,playerPoint,recordSpin,RETURN_MS,smooth} from "./playback";

const handheld=typeof window!=="undefined"&&window.matchMedia("(max-width: 700px), (pointer: coarse)").matches;
const shading:Promise<ShadingMaker|null>=typeof window==="undefined"||handheld?Promise.resolve(null):import("@/components/three/ContactShading").then(module=>module.createShading,()=>null);
const LOOK={radius:.55,intensity:3.2,color:"#0a0604"};

type Props = { paused: boolean; returning:boolean; target: Album | null; interactive: boolean; reduced: boolean; onSelect: (album: Album) => void; onDevice: (format: Format) => void; onReady: () => void; onUnavailable: () => void };

function Cover({ album, width, height }: {album:Album;width:number;height:number}) {
  const texture = useMemo(()=>makeTexture((c,w,h)=>{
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
  return <mesh receiveShadow position={[0,0,.052]}><planeGeometry args={[width,height]}/><meshStandardMaterial map={texture} roughness={.72} emissive="#ffffff" emissiveMap={texture} emissiveIntensity={.3}/></mesh>;
}

const press={x:0,y:0};
const dragged=(event:{clientX:number;clientY:number})=>Math.hypot(event.clientX-press.x,event.clientY-press.y)>9;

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
        if(dragged(event.nativeEvent))return;
        onSelect();
      },
    },
  };
}

function rings(count:number,from:number,step:number,width:number,segments:number,color:(i:number)=>string){
  let made:THREE.BufferGeometry|null=null;
  return ()=>made??=mergeGeometries(Array.from({length:count},(_,i)=>{
    const ring=new THREE.RingGeometry(from+i*step,from+i*step+width,segments),{r,g,b}=new THREE.Color(color(i));
    return ring.setAttribute("color",new THREE.Float32BufferAttribute(Array.from({length:ring.getAttribute("position").count},()=>[r,g,b]).flat(),3));
  }));
}
const sleeveGrooves=rings(19,.18,.016,.001,64,i=>i%3===0?"#565752":"#292a2d");
const platterGrooves=rings(8,.15,.022,.002,48,()=>"#ffffff");

function RecordDisplay({album,onSelect,interactive,selected}: {
  album:Album;onSelect:(album:Album)=>void;interactive:boolean;selected:boolean;
}) {
  const {hover,handlers}=usePortalInteraction(interactive,()=>onSelect(album));
  const sleeveSize=1.08;

  return <group position={album.position} rotation={[0,-Math.PI/2+.12,0]}>
    <mesh visible={false} position={[.23,0,.045]} {...handlers}>
      <boxGeometry args={[1.66,1.19,.20]}/>
      <meshBasicMaterial/>
    </mesh>
    <Shade pos={[.18,-.13,-.115]} size={[2.1,1.75]} rotation={[0,0,0]} opacity={.62}/>
    <Box pos={[.18,0,-.09]} size={[1.52,1.18,.075]} color="#332c28" roughness={.55}/>
    <Box pos={[.18,-.59,.01]} size={[1.53,.045,.23]} color="#6c523b" roughness={.48}/>
    <Box pos={[.18,-.565,.13]} size={[1.53,.022,.021]} color="#c6a573" metal={.55}/>

    <group position={[.42,0,-.015]} visible={!selected}>
      <mesh receiveShadow rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.495,.495,.028,64]}/><meshStandardMaterial color="#141518" roughness={.38} metalness={.26}/><PickableEdge active={hover} color={albumGlow[album.id]}/></mesh>
      <mesh geometry={sleeveGrooves()} position={[0,0,.016]}><meshBasicMaterial vertexColors/></mesh>
      <Cylinder pos={[0,0,.016]} radius={.148} height={.008} color={album.color} rotation={[Math.PI/2,0,0]}/>
      <mesh position={[0,0,.024]}><ringGeometry args={[.103,.106,48]}/><meshBasicMaterial color="#433f39"/></mesh>
      <Cylinder pos={[0,0,.023]} radius={.014} height={.009} color="#101113" rotation={[Math.PI/2,0,0]}/>
    </group>

    <mesh position={[0,0,.012]} castShadow receiveShadow>
      <boxGeometry args={[sleeveSize+.026,sleeveSize+.026,.047]}/>
      <meshStandardMaterial color="#7a6d57" roughness={.63}/><PickableEdge active={hover} color={albumGlow[album.id]}/>
    </mesh>
    <Box pos={[0,0,.027]} size={[sleeveSize,sleeveSize,.044]} color="#252422"/>
    <Cover album={album} width={sleeveSize*.975} height={sleeveSize*.975}/>
  </group>;
}

function PortalObject({album,onSelect,interactive,selected,clock}: {album:Album;onSelect:(album:Album)=>void;interactive:boolean;selected:boolean;clock:PlaybackClock}) {
  const {hover,handlers}=usePortalInteraction(interactive,()=>onSelect(album));
  const group=useRef<THREE.Group>(null);
  const scan=useRef<THREE.Group>(null);
  const isNotebook=album.format==="notebook", isTicket=album.format==="ticket", isCassette=album.format==="cassette";
  const size:Point=isTicket?[.48,.32,.036]:isNotebook?[.62,.62,.075]:isCassette?[.33,.22,.045]:[.31,.31,.035];
  const rotation:Point=isTicket?[0,0,-.10]:isNotebook?[-1.5,0,-.25]:[-1.48,0,(collection.indexOf(album)%3-1)*.12];
  useFrame((_,dt)=>{
    if(group.current) {
      const lift=isTicket&&selected?smooth((clock.current-.5)/.65):0;
      group.current.position.y=THREE.MathUtils.damp(group.current.position.y,selected?.08+lift*.09:0,7,dt);
      group.current.position.z=THREE.MathUtils.damp(group.current.position.z,selected?.08+lift*.24:0,5,dt);
      if(isTicket)group.current.rotation.y=selected?Math.sin(smooth((clock.current-.8)/.85)*Math.PI)*.35:0;
    }
    if(scan.current){scan.current.visible=isTicket&&selected&&clock.current>1.5&&clock.current<2.8;scan.current.position.y=-.14+.28*smooth((clock.current-1.5)/1.1);}
  });
  return <group position={album.position} rotation={rotation}>
    <mesh position={[0,0,.055]} visible={false} {...handlers}><boxGeometry args={[size[0]+.09,size[1]+.09,.15]}/><meshBasicMaterial/></mesh>
    <group ref={group}>
      {isNotebook?<Suspense fallback={null}><Model name="notebook" position={[0,0,-.03]} rotation={[Math.PI/2,0,0]} width={.66} edgeColor={albumGlow[album.id]} active={hover}/></Suspense>:<>
      <mesh castShadow receiveShadow><boxGeometry args={[size[0]+.025,size[1]+.025,size[2]]}/><meshStandardMaterial color="#c7ba9d" roughness={.7}/><PickableEdge active={hover} color={albumGlow[album.id]}/></mesh>
      <Box pos={[0,0,.014]} size={size} color={isCassette?"#353733":"#44413c"}/>
      <group position={isCassette?[0,.04,0]:[0,0,0]}><Cover album={album} width={isCassette?size[1]*.56:size[0]*.94} height={size[1]*(isCassette?.56:.94)}/></group></>}
      {isTicket&&<group ref={scan}><Box pos={[0,0,.066]} size={[.45,.008,.004]} color="#7de0c4" glow/></group>}
      {isCassette&&<group position={[0,-.048,.058]}><Box size={[size[0]*.63,.055,.008]} color="#222321"/>{[-.068,.068].map(x=><group key={x}><Cylinder pos={[x,0,.012]} radius={.024} height={.012} color="#c9c3b1" rotation={[Math.PI/2,0,0]}/><Cylinder pos={[x,0,.019]} radius={.013} height={.006} color="#272a25" rotation={[Math.PI/2,0,0]}/></group>)}</group>}
    </group>
  </group>;
}

function Turntable({pos,interactive,onSelect,reduced,active,clock,edgeColor}:{pos:Point;interactive:boolean;onSelect:()=>void;reduced:boolean;active:boolean;clock:PlaybackClock;edgeColor:string}) {
  const record=useRef<THREE.Group>(null);
  const {hover,handlers}=usePortalInteraction(interactive,onSelect);
  useFrame(()=>{if(record.current)record.current.rotation.y=active&&!reduced?recordSpin(clock.current):0;});
  return <group position={pos}>
    <mesh position={[0,.12,0]} visible={false} {...handlers}><boxGeometry args={[1.09,.32,.85]}/><meshBasicMaterial/></mesh>
    <RoundedBox args={[1.03,.16,.79]} radius={.022} smoothness={3}><meshStandardMaterial color="#61594c" roughness={.48}/><PickableEdge active={hover} color={edgeColor}/></RoundedBox><Box pos={[0,.004,.403]} size={[1.0,.014,.012]} color="#cbb88e" glow/><Box pos={[0,.087,0]} size={[1,.025,.75]} color="#c6bcaa"/>
    <group position={[-.13,.112,0]} ref={record}>
      <Cylinder radius={.342} height={.036} color="#555651" metal={.8}/>
      <Cylinder radius={.33} height={.038} color="#222322"/>
      <mesh geometry={platterGrooves()} rotation={[-Math.PI/2,0,0]} position={[0,.023,0]}><meshBasicMaterial color="#393a37"/></mesh>
      <Cylinder radius={.015} height={.064} color="#bbbcb2" metal={.6}/>

    </group>
    <Cylinder pos={[.35,.14,-.22]} radius={.06} height={.095} color="#444741" metal={.5}/><Tonearm clock={clock} active={active}/>
    <Box pos={[.38,.1,.25]} size={[.13,.035,.10]} color="#dad0b5" glow/>
  </group>;
}
function CassetteDeck({pos,active,clock,highlighted,edgeColor}:{pos:Point;active:boolean;clock:PlaybackClock;highlighted:boolean;edgeColor:string}) {
  const door=useRef<THREE.Group>(null);
  useFrame(()=>{if(door.current)door.current.rotation.x=active?doorAngle(clock.current):0;});
  return <group position={pos}><Box size={[.95,.32,.49]} color="#53554f" highlighted={highlighted} edgeColor={edgeColor}/><Box pos={[0,0,.25]} size={[.92,.30,.025]} color="#b8b2a3"/><Box pos={[-.17,.035,.27]} size={[.44,.23,.022]} color="#151715"/>
    <group ref={door} position={[-.17,-.09,.32]}><Box pos={[0,.015,0]} size={[.45,.035,.018]} color="#5b5a54"/><Box pos={[0,.225,0]} size={[.45,.03,.018]} color="#5b5a54"/>
      {[-.215,.215].map(x=><Box key={x} pos={[x,.12,0]} size={[.025,.22,.018]} color="#65635c"/>)}
      <mesh receiveShadow position={[0,.12,.012]}><planeGeometry args={[.40,.192]}/><meshStandardMaterial color="#d4d9d4" transparent opacity={.12} roughness={.13} depthWrite={false}/></mesh>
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
function DevicePortal({format,position,interactive,onDevice,children}:{format:Format;position:Point;interactive:boolean;onDevice:(format:Format)=>void;children:(highlighted:boolean)=>React.ReactNode}) {
  const {hover,handlers}=usePortalInteraction(interactive,()=>onDevice(format));
  const size=deviceHitSizes[format]??[.5,.5,.5];
  return <group position={position}>
    <mesh visible={false} {...handlers}><boxGeometry args={size}/><meshBasicMaterial/></mesh>
    {children(hover)}

  </group>;
}
function DeviceModel({format,clock,target,highlighted}:{format:Format;clock:PlaybackClock;target:Album|null;highlighted:boolean}){
  const edgeColor=target?.format===format?albumGlow[target.id]:deviceGlow[format];
  if(format==="mp3"||format==="phone"){
    const phone=format==="phone";
    const active=target?.format===format;
    const items=collection.filter(album=>album.format===format);
    return <Handheld clock={clock} active={active}>
      <RoundedBox args={[phone?.25:.19,phone?.46:.33,.045]} radius={phone?.021:.012} smoothness={3}><meshStandardMaterial color={phone?"#202326":"#aab0af"} metalness={.55} roughness={.27}/><PickableEdge active={highlighted} color={edgeColor}/></RoundedBox>
      <RoundedBox position={[0,phone?0:.09,.025]} args={[phone?.233:.172,phone?.42:.139,.01]} radius={.005} smoothness={3}><meshStandardMaterial color="#161c21" roughness={.22}/></RoundedBox>
      <PlayerScreen albums={items} target={active?target:null} phone={phone} clock={clock}/>
      {phone?<><Box pos={[0,.207,.033]} size={[.055,.006,.002]} color="#222526"/><Cylinder pos={[.052,.207,.034]} radius={.005} height={.003} rotation={[Math.PI/2,0,0]} color="#33434c"/><Box pos={[-.126,.10,0]} size={[.008,.055,.012]} color="#50565a"/></>:<Wheel clock={clock} active={active}/>}
    </Handheld>;
  }
  if(format==="cd")return <group>
    <Box pos={[0,-.042,0]} size={[.76,.075,.49]} color="#b6b8b1" metal={.5} highlighted={highlighted} edgeColor={edgeColor}/>
    {[-.30,.30].map(x=><Box key={x} pos={[x,.047,0]} size={[.16,.10,.49]} color="#9da09c" metal={.6}/>)}
    <Box pos={[0,.055,-.21]} size={[.45,.105,.08]} color="#878c89" metal={.6}/>
    <CDTray clock={clock} active={target?.format==="cd"}/>
    <mesh receiveShadow position={[0,.113,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[.43,.4]}/><meshStandardMaterial color="#a3b0ac" opacity={.17} transparent depthWrite={false} roughness={.18}/></mesh>
    <Box pos={[.28,.037,.251]} size={[.13,.06,.02]} color="#383f3c"/>
    <Box pos={[.28,.037,.265]} size={[.09,.025,.008]} color="#6d977c" glow/>
    <Cylinder pos={[-.30,.045,.265]} radius={.027} height={.025} rotation={[Math.PI/2,0,0]} color="#cfcdc2"/>
  </group>;
  if(format==="radio")return <Suspense fallback={null}><Model name="boombox" position={[0,-.245,0]} width={.76} edgeColor={edgeColor} active={highlighted}/></Suspense>;
  return <group><Suspense fallback={null}><LicensedProp asset="television_02" position={[0,-.36,0]} scale={1.75} highlighted={highlighted} edgeColor={edgeColor}/></Suspense><TVPower clock={clock} active={target?.format==="tv"} position={[0,.10,.223]}/></group>;

}
function ShelfRecords({pos,count=12}: {pos:Point;count?:number}) {
  const palette=["#67564e","#a69c86","#5a625b","#4b464b","#aa866a","#c2b39a","#57494f"];
  return <group position={pos}>{Array.from({length:count},(_,i)=><Box key={i} pos={[i*.072,.31,0]} size={[.055,.61+(i%3)*.014,.57]} rotation={[0,0,(i%4)*.022]} color={palette[i%palette.length]}/>)}</group>;
}
function WindowPanel() {
  return <group position={[-4.92,2.65,1.28]} rotation={[0,Math.PI/2,0]}>
    <Box size={[2.85,2.07,.08]} color="#454842" shadow={false}/>
    <NightWindow/>
    <Box pos={[0,0,.07]} size={[.07,1.9,.08]} color="#55574d"/><Box pos={[0,0,.07]} size={[2.67,.07,.08]} color="#55574d"/>
    <Box pos={[0,-1.06,.05]} size={[3.07,.16,.35]} color="#c3b9a7"/>
    {[-1.48,1.48].map(x=><group key={x}>{Array.from({length:5},(_,i)=><Box key={i} pos={[x+i*.065-(x>0?.26:0),-.02,.095]} size={[.09,2.20,.17]} color={i%2?"#8a8375":"#a29a89"}/>)}</group>)}
  </group>;
}

const blockers:readonly [Point,Point][]=[
  [[-5.06,.86,.02],[.18,1.72,8.25]],[[-5.06,6.8,.02],[.18,6.44,8.25]],
  [[-5.06,2.65,-2.09],[.18,1.9,4.12]],[[-5.06,2.65,3.37],[.18,1.9,1.56]],
  [[0,5,4.2],[10.3,10,.1]],
];
const MOON_SPAN=8;
const onlyMoon=(_gl:unknown,object:THREE.Object3D,_view:unknown,moon:THREE.Camera)=>{
  if(object instanceof THREE.Mesh)object.geometry.setDrawRange(0,moon instanceof THREE.OrthographicCamera&&moon.right===MOON_SPAN?Infinity:0);
};
function Moonbeam(){
  const [aim]=useState(()=>{const spot=new THREE.Object3D();spot.position.set(1,0,0);return spot;});
  return <>
    <primitive object={aim}/>
    <directionalLight target={aim} position={[-9.6,4.77,2.3]} intensity={3} color="#8fb2ff" castShadow shadow-mapSize={[3072,3072]} shadow-radius={penumbra(20,MOON_SPAN*2,.014)} shadow-camera-left={-MOON_SPAN} shadow-camera-right={MOON_SPAN} shadow-camera-top={MOON_SPAN} shadow-camera-bottom={-MOON_SPAN} shadow-camera-near={.5} shadow-camera-far={20.5} shadow-bias={-.0004} shadow-normalBias={.015}/>
    {blockers.map(([position,size],i)=><mesh key={i} position={position} castShadow raycast={()=>null} onBeforeShadow={onlyMoon}><boxGeometry args={size}/><meshBasicMaterial colorWrite={false} depthWrite={false} shadowSide={THREE.FrontSide}/></mesh>)}
  </>;
}

function LicensedProp({asset,position,rotation=[0,0,0],scale=1,highlighted=false,edgeColor=deviceGlow.tv}:{asset:"cassette"|"television_02"|"mid_century_lounge_chair";position:Point;rotation?:Point;scale?:number;highlighted?:boolean;edgeColor?:string}){
  const path=asset==="cassette"?"/about/materials/cassette/cassette_player_1k.gltf":`/about/materials/${asset}/${asset}_1k.gltf`;
  const {scene}=useGLTF(path);
  const model=useMemo(()=>{
    const clone=scene.clone(true);
    clone.traverse(obj=>{if(obj instanceof THREE.Mesh){obj.castShadow=true;obj.receiveShadow=true;}});
    return clone;
  },[scene]);
  const television=asset==="television_02"?model.getObjectByName("television_02"):null;
  if(television instanceof THREE.Mesh)return <mesh position={position} rotation={rotation} scale={scale} geometry={television.geometry} material={television.material} dispose={null} castShadow receiveShadow><PickableEdge active={highlighted} color={edgeColor}/></mesh>;
  return <primitive object={model} position={position} rotation={rotation} scale={scale}/>;
}

const floorShade:readonly [number,number,number,number,number][]=[
  [-3.72,-.45,2.9,2.2,.6],[-.42,-1.38,1.6,.95,.8],[.14,-.95,.9,.6,.6],[3.86,.62,1.6,1.1,.8],[3.32,.9,.9,.6,.6],[4.42,1.02,.9,.6,.55],
  [-4.55,-3.05,1.1,1.1,.75],[4.5,1.85,1.1,1.1,.75],[-2.65,1.03,1.7,1.7,.7],[-1.06,.91,1.5,1.5,.5],[1.55,-1.6,1.25,1.0,.8],[-1.28,-1.5,1.05,1.05,.75],
  [.77,-2.12,2.2,1.4,.8],[2.23,-2.2,1.9,1.4,.8],[4.02,-1.2,1.9,1.7,.8],[3.65,-3.0,1.3,1.1,.6],[-2.2,-2.35,5.2,2.0,.55],[3.23,1.68,2.0,1.0,.45],
  [2.15,.4,.42,.5,.7],[-1.48,1.42,.42,.5,.7],[-.98,1.6,.42,.5,.7],[-.52,1.42,.42,.5,.7],[.65,-1.27,.95,.6,.7],[.4,-.93,.6,.55,.6],
];
const deskShade:readonly [number,number,number,number,number][]=[
  [-1.55,1.583,-1.72,.95,.85],[-3.95,1.583,-2.85,.85,.75],[-.42,1.583,-2.85,.85,.75],[-2.45,1.583,-2.2,1.75,.8],[-.8,1.583,-2.3,.95,.7],[-3.42,1.583,-2.62,.55,.55],[-4.2,1.583,-1.98,.45,.45],[-2.15,1.586,-1.84,.4,.4],
  [.77,.872,-2.18,1.3,.8],[.12,.872,-1.86,.5,.4],[1.42,.872,-1.86,.5,.4],[2.23,1.172,-2.28,1.15,.8],[3.65,1.581,-3.08,1.05,.55],[4.02,1.462,-1.2,1.3,1.05],[-1.25,.772,.91,.42,.55],
];

const floorShades=floorShade.map(([x,z,w,d,o])=>({pos:[x,.034,z] as Point,size:[w,d] as [number,number],opacity:o}));
const deskShades=deskShade.map(([x,y,z,w,d])=>({pos:[x,y,z] as Point,size:[w,d] as [number,number],opacity:.55}));

function Room({target,returning,interactive,reduced,make,plain,view,onSelect,onDevice,onReady}:Omit<Props,"onUnavailable">&{make:ShadingMaker|null;plain:boolean;view:RefObject<HTMLDivElement|null>}) {
  const textures=useTextures();
  const {camera,size,invalidate}=useThree();
  const traced=Boolean(make)&&!plain;
  const canvas=useThree(state=>state.gl.domElement);
  const pan=useRef({now:.12,to:.62,idle:false});
  useEffect(()=>{
    let from:number|null=null,start=0;
    const down=(event:PointerEvent)=>{press.x=event.clientX;press.y=event.clientY;from=event.clientX;start=pan.current.to;};
    const move=(event:PointerEvent)=>{if(from===null||!event.buttons)return;pan.current.to=THREE.MathUtils.clamp(start-(event.clientX-from)/canvas.clientWidth*.62,0,1);invalidate();if(dragged(event)){pan.current.idle=true;view.current?.setAttribute("data-used","true");}};
    const up=()=>{from=null;};
    canvas.style.setProperty("touch-action","none");
    canvas.addEventListener("pointerdown",down);window.addEventListener("pointermove",move);window.addEventListener("pointerup",up);window.addEventListener("pointercancel",up);
    return ()=>{canvas.removeEventListener("pointerdown",down);window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",up);};
  },[canvas,view,invalidate]);
  useEffect(()=>{
    const wake=()=>invalidate();
    let timer=setInterval(wake,120);
    const calm=setTimeout(()=>{clearInterval(timer);timer=setInterval(wake,2000);},12000);
    window.addEventListener("pointermove",wake,{passive:true});
    return ()=>{clearInterval(timer);clearTimeout(calm);window.removeEventListener("pointermove",wake);};
  },[invalidate]);
  const known=useRef(0),busyUntil=useRef(0);
  const focus=useRef(new THREE.Vector3(0,1.6,-1.4));
  const pos=useMemo(()=>new THREE.Vector3(),[]);
  const look=useMemo(()=>new THREE.Vector3(),[]);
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
  useFrame(({pointer,gl},delta)=>{
    const now=performance.now(),dt=Math.min(delta,.05);
    const aspect=size.width/size.height;
    if(interactive||reduced)pan.current.now=reduced&&!pan.current.idle?pan.current.to:THREE.MathUtils.damp(pan.current.now,pan.current.to,pan.current.idle?7:1.5,dt);
    const p=pan.current.now;
    view.current?.style.setProperty("--at",p.toFixed(3));
    if(aspect<1){
      const depth=THREE.MathUtils.lerp(6.6,7.4,THREE.MathUtils.clamp((aspect-.46)/.4,0,1));
      idle.set(THREE.MathUtils.lerp(-2.6,1.5,p),2.5,depth);
      idleLook.set(THREE.MathUtils.lerp(-3.1,3.3,p),1.42,-1.6);
    }else{
      const near=Math.max(7,12/aspect);
      idle.set(-2.6+(reduced?0:pointer.x*.18)+(p-.62)*1.6,2.7+(reduced?0:pointer.y*.09),near);
      idleLook.set(.15+Math.max(0,1.55-aspect)*1.7+(p-.62)*4.5,1.55,-1.4);
    }
    if(target)busyUntil.current=now+1500;
    const settling=now<busyUntil.current;
    gl.shadowMap.autoUpdate=settling;
    if(known.current!==gl.info.memory.geometries){known.current=gl.info.memory.geometries;gl.shadowMap.needsUpdate=true;invalidate();}
    if(settling)invalidate();
    if(target&&selected){
      if(previous.current!==target.id||previousReturn.current!==returning){
        previous.current=target.id;previousReturn.current=returning;startTime.current=performance.now();
        if(returning)returnStart.current=clock.current;
      }
      const elapsed=performance.now()-startTime.current;
      clock.current=returning?returnStart.current*(1-smooth(elapsed/RETURN_MS)):Math.min(playbackMs(target.format)/1000,elapsed/1000);
      const t=clock.current;
      const device=playerPoint(target);
      firstLook.set(...selected);
      if(target.format==="record")first.set(selected[0]-2.0,selected[1]+.16,selected[2]+.45);
      else if(target.format==="cassette")first.set(device[0]+.28,device[1]+.92,device[2]+1.62);
      else first.set(selected[0]-.5,selected[1]+.60,selected[2]+1.20);
      lastLook.set(...device);
      if(target.format==="record"||target.format==="cd")last.set(device[0]-.34,device[1]+1.05,device[2]+1.10);
      else if(target.format==="mp3"||target.format==="phone")last.set(device[0]-.06,device[1]+.77,device[2]+.45);
      else if(target.format==="cassette")last.set(device[0]-.13,device[1]+.16,device[2]+1.0);
      else last.set(device[0]-.1,device[1]+.18,device[2]+1.3);
      const media=isLoaded(target.format);
      const initial=between(t,0,media?1:.85);
      const movement=between(t,media?.95:.7,media?2.25:2.1);
      pos.copy(idle).lerp(first,initial).lerp(last,movement);
      look.copy(idleLook).lerp(firstLook,initial).lerp(lastLook,movement);
      pos.lerp(lastLook,.40*between(t,media?2.7:2.2,media?4.7:3.9));
      camera.position.lerp(pos,reduced?1:1-Math.exp(-dt*11));
      focus.current.lerp(look,reduced?1:1-Math.exp(-dt*11));
    }else{
      previous.current=null;previousReturn.current=false;clock.current=0;
      camera.position.lerp(idle,reduced?1:1-Math.exp(-dt*3.8));
      focus.current.lerp(idleLook,reduced?1:1-Math.exp(-dt*3.8));
    }
    camera.lookAt(focus.current);
    if(!target&&(camera.position.distanceToSquared(idle)>1e-6||focus.current.distanceToSquared(idleLook)>1e-6||Math.abs(pan.current.now-pan.current.to)>5e-4))invalidate();
  });
  return <>
    <color attach="background" args={["#0b0d14"]}/>
    <Suspense fallback={null}><Environment files="/about/materials/studio_small_03_128.hdr" environmentIntensity={.05}/></Suspense>
    <NightLights/>
    <Moonbeam/>
    <Merged renderOrder={1}>
      <Box pos={[0,-.1,.3]} size={[10.0,.20,8.8]} texture={textures.floor} color="#b0a18a"/>
      <Box pos={[0,4.75,-.04]} size={[10.3,.12,8.2]} color="#918e80" shadow={false}/>
      <Box pos={[0,2.3,-4.06]} size={[10.2,4.8,.17]} color="#afafa0" texture={textures.wall}/>
      <Box pos={[-5.06,2.3,.02]} size={[.18,4.8,8.25]} color="#c1bfb0" texture={textures.wall} shadow={false}/>
      <Box pos={[5.06,2.3,-.92]} size={[.18,4.8,6.35]} color="#c1bfb0" texture={textures.wall}/>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,.027,.64]} receiveShadow><planeGeometry args={[6.95,4.5]}/><meshStandardMaterial map={textures.rug} roughness={1}/></mesh>
    </Merged>
    <Merged>
      <Box pos={[0,.13,-3.93]} size={[10,.24,.065]} color="#7c7769"/>
      <Box pos={[-4.92,.12,.02]} size={[.06,.24,8]} color="#7c7769"/>
      <WindowPanel/>
      <Table pos={[-2.20,.12,-2.50]} size={[4.65,1.62]} texture={textures.wood}/>
      <Monitor pos={[-3.95,1.96,-2.91]}/><Monitor pos={[-.42,1.96,-2.91]}/>
      {[-2.88,-1.75].map(x=><group key={x} position={[x,2.06,-3.0]}><Box size={[1.06,.62,.075]} color="#202426"/><Box pos={[0,0,.044]} size={[.99,.54,.012]} color="#1c3440" glow/><Box pos={[0,-.49,0]} size={[.35,.065,.29]} color="#333633"/><Stand a={[0,-.4,0]} b={[0,-.2,0]} radius={.026}/>{Array.from({length:8},(_,i)=><Box key={i} pos={[-.43+i*.115,-.04,.053]} size={[.09,.065+(i%3)*.04,.006]} color="#8fe0c0" glow={1.6}/>)}</group>)}
      <Keyboard pos={[-2.45,1.66,-2.23]} width={1.35}/>
      <group position={[-.80,1.61,-2.32]}><Box size={[.65,.13,.45]} color="#303432"/>{Array.from({length:8},(_,i)=><group key={i} position={[-.27+i*.075,.08,0]}><Cylinder radius={.019} height={.024} color="#929890"/><Box pos={[0,0,.12]} size={[.035,.015,.09]} color="#7f8178"/></group>)}</group>
      <Box pos={[4.02,.70,-1.25]} size={[1.32,1.38,1.12]} color="#8c7053" texture={textures.wood}/>
      <Box pos={[4.02,1.39,-1.25]} size={[1.39,.13,1.22]} color="#9c825f" texture={textures.wood}/>
      <Box pos={[.77,.42,-2.22]} size={[1.66,.80,.94]} color="#725b45" texture={textures.wood}/>
      <Box pos={[.77,.81,-2.22]} size={[1.72,.11,1.00]} color="#9c825f" texture={textures.wood}/>
      <Box pos={[2.23,.57,-2.33]} size={[1.35,1.12,.89]} color="#71583e" texture={textures.wood}/>
      <Box pos={[2.23,1.11,-2.33]} size={[1.42,.11,.95]} color="#9b815f" texture={textures.wood}/>
      <Box pos={[2.78,.78,-3.48]} size={[.94,1.54,.68]} color="#6c6556" texture={textures.wood}/>
      <Box pos={[3.65,1.51,-3.12]} size={[.86,.13,.72]} color="#937858" texture={textures.wood}/>
      {[-.32,.32].map(x=><Box key={x} pos={[3.65+x,.72,-3.12]} size={[.08,1.44,.08]} color="#554539"/>)}
      <group position={[-1.06,0,.91]}><mesh position={[0,.73,0]} castShadow receiveShadow><cylinderGeometry args={[.56,.56,.07,64]}/><meshStandardMaterial color="#d2bda2" map={textures.wood} roughness={.64}/></mesh><Stand a={[-.28,.02,0]} b={[-.28,.69,0]} radius={.033}/><Stand a={[.28,.02,0]} b={[.28,.69,0]} radius={.033}/><Stand a={[0,.02,-.30]} b={[0,.69,-.30]} radius={.033}/></group>
      <Stand a={[3.35,3.16,-3.94]} b={[3.35,3.16,-3.72]} radius={.025} color="#82756a"/><Cable points={[[3.35,3.16,-3.73],[3.26,3.09,-3.73],[3.34,3.03,-3.72],[3.42,3.10,-3.73],[3.35,3.16,-3.73]]} radius={.009} color="#57443b"/>
      <group position={[-2.15,1.6,-1.84]}><Cylinder radius={.105} height={.21} color="#d7c8a8"/><Cylinder pos={[0,.108,0]} radius={.084} height={.009} color="#604331"/><mesh receiveShadow position={[.10,0,0]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.061,.014,8,20]}/><meshStandardMaterial color="#d7c8a8"/></mesh></group>
      <group position={[-3.24,1.60,-1.73]} rotation={[0,.13,0]}><Box size={[.28,.035,.19]} color="#b1a48e"/><Box pos={[.02,.035,-.015]} size={[.24,.027,.17]} color="#59584d"/><Box pos={[.07,.055,.02]} size={[.18,.02,.02]} color="#242723"/></group>
      <group position={[.4,.025,-.93]}>{Array.from({length:5},(_,i)=><Box key={i} pos={[i*.02,.03+i*.027,0]} rotation={[0,-.4+i*.12,0]} size={[.32,.026,.29]} color={["#a39179","#575951","#887e6d","#a8a08e","#696c61"][i]}/>)}</group>
      <Paper pos={[-2.15,1.581,-1.73]} rotation={.34}/>
      <Paper pos={[-1.84,1.584,-1.65]} rotation={-.31} kind="sheet"/>
      <Headphones pos={[-1.10,.80,1.20]} rotation={[-Math.PI/2,0,.3]}/>
      <Headphones pos={[-2.71,1.55,-1.74]} rotation={[Math.PI/2,0,.3]}/>
      <group position={[1.55,.025,-1.6]} rotation={[0,.17,0]}><Box pos={[0,.21,0]} size={[.77,.42,.55]} color="#6e6251" texture={textures.wood}/><Box pos={[0,.43,0]} size={[.80,.035,.59]} color="#383b35"/><ShelfRecords pos={[-.32,.44,0]} count={9}/></group>
      <group position={[-1.28,.035,-1.50]} rotation={[0,-.34,0]}>{Array.from({length:7},(_,i)=><Box key={i} pos={[i*.012,.033+i*.041,0]} size={[.63,.038,.61]} color={["#554f4a","#c7bca8","#6c575c","#928471","#a99e8b","#5d5c55","#c5baa2"][i]} rotation={[0,i*.07,0]}/>)}</group>
      <Box pos={[.65,.08,-1.27]} size={[.66,.13,.36]} color="#3d403b" rotation={[0,-.18,0]}/>
      <Pedal pos={[2.15,.06,.40]} color="#9b7e59" rotation={.32}/>
      <Box pos={[-.73,.06,-.08]} size={[.27,.05,.15]} color="#4e5049" rotation={[0,.8,0]}/>
      <Table pos={[3.23,0,1.68]} size={[1.56,.59]} texture={textures.wood}><Keyboard pos={[0,1.53,0]} width={1.43}/></Table>
      <Pedal pos={[-1.48,.07,1.42]} color="#8e797b" rotation={-.23}/><Pedal pos={[-.98,.07,1.60]} color="#56665b" rotation={.16}/><Pedal pos={[-.52,.07,1.42]} color="#c2b38a" rotation={-.1}/>
      <Cable points={[[-.32,.12,-1.0],[-.75,.04,.2],[-1.6,.04,.9],[-1.48,.07,1.42],[-1.10,.04,1.96],[-.98,.07,1.6]]}/>
      <Cable points={[[-.98,.07,1.6],[-.65,.035,1.97],[-.21,.035,1.81],[-.52,.07,1.42],[.45,.045,.95],[1.8,.045,.73],[3.75,.13,.38]]}/>
      <Cable points={[[1.05,1.55,-2.88],[1.12,.72,-2.91],[1.1,.03,-2.6],[.5,.032,-1.3],[-.20,.032,-1.5],[-.53,.032,-1.1],[-.2,.032,-.8]]}/>
      <Cable points={[[2.97,1.55,-3],[2.81,.05,-3.13],[3.63,.033,-2.9],[3.55,.033,-1.7],[3.87,.1,.02]]}/>
      <group position={[4.45,0,-3.38]}><Box pos={[0,1.95,0]} size={[.95,3.9,.46]} color="#483f34" texture={textures.wood}/>{[.3,1.2,2.05,2.95,3.65].map(y=><Box key={y} pos={[0,y,.03]} size={[1,.085,.55]} texture={textures.wood} color="#b69973"/>)}<ShelfRecords pos={[-.38,1.25,.09]} count={11}/><ShelfRecords pos={[-.38,2.98,.09]} count={11}/>{[-.22,.19].map((x,i)=><group key={x} position={[x,2.25,.20]}><Cylinder radius={i?.17:.14} top={i?.15:.125} height={.34} color={i?"#aaa196":"#987148"}/><Cylinder pos={[0,.18,0]} radius={i?.14:.12} height={.025} color="#ebe0c5"/><Cylinder pos={[0,.199,0]} radius={i?.068:.052} height={.01} color="#312e29"/></group>)}</group>
      <group position={[-1.37,3.08,-3.87]}><Box size={[5.2,.09,.50]} texture={textures.wood} color="#9a8160"/><ShelfRecords pos={[-2.45,.045,.01]} count={14}/><ShelfRecords pos={[-.95,.045,.01]} count={14}/><ShelfRecords pos={[.55,.045,.01]} count={15}/></group>
    </Merged>
    <Turntable pos={devicePoints.record!} interactive={interactive} reduced={reduced} onSelect={()=>onDevice("record")} active={target?.format==="record"} clock={clock} edgeColor={target?.format==="record"?albumGlow[target.id]:deviceGlow.record}/>
    <DevicePortal format="cassette" position={devicePoints.cassette!} interactive={interactive} onDevice={onDevice}>{highlighted=><CassetteDeck pos={[0,0,0]} active={target?.format==="cassette"} clock={clock} highlighted={highlighted} edgeColor={target?.format==="cassette"?albumGlow[target.id]:deviceGlow.cassette}/>}</DevicePortal>
    <Suspense fallback={null}><LicensedProp asset="cassette" position={[.21,.89,-2.45]} rotation={[-Math.PI/2,0,.12]} scale={1.25}/></Suspense>
    <DevicePortal format="cd" position={devicePoints.cd!} interactive={interactive} onDevice={onDevice}>{highlighted=><DeviceModel format="cd" clock={clock} target={target} highlighted={highlighted}/>}</DevicePortal>
    <Suspense fallback={null}><LicensedProp asset="mid_century_lounge_chair" position={[-2.65,.02,1.03]} rotation={[0,.5,0]} scale={.92}/></Suspense>
    {(["mp3","phone","radio","tv"] as const).map(format=><DevicePortal key={format} format={format} position={collection.find(a=>a.format===format)!.position} interactive={interactive} onDevice={onDevice}>{highlighted=><DeviceModel format={format} clock={clock} target={target} highlighted={highlighted}/>}</DevicePortal>)}
    {target&&["record","cassette","cd"].includes(target.format)&&<MediaTransfer key={target.id} album={target} clock={clock}/>}
    {collection.filter(a=>a.format==="record").map(album=><RecordDisplay key={album.id} album={album} interactive={interactive} selected={target?.id===album.id} onSelect={onSelect}/>)}
    {collection.filter(a=>!["record","mp3","phone","radio","tv"].includes(a.format)).map(album=><PortalObject key={album.id} album={album} interactive={interactive} selected={target?.id===album.id} clock={clock} onSelect={onSelect}/>)}
    <Suspense fallback={null}>{([-1.50,.2,1.9] as const).map((x,i)=><WallPrint key={x} print={(i+1) as 1|2|3} pos={[x,4.06,-3.89]}/>)}</Suspense>
    <Suspense fallback={null}>
      <Model name="lamp" position={[-3.42,1.575,-2.62]} rotation={[0,.9,0]} height={1.05}/>
      <Model name="succulent" position={[-4.2,1.575,-1.98]} height={.38}/>
      <Model name="plant" position={[-4.55,.02,-3.05]} height={1.35}/>
      <Model name="plant" position={[4.5,.01,1.85]} rotation={[0,2.1,0]} height={1.25}/>
      <Model name="drums" position={[-3.72,.025,-.45]} rotation={[0,.42,0]} height={1.5}/>
      <Model name="amp" position={[-.42,.02,-1.42]} rotation={[0,.12,0]} height={1.04}/>
      <Model name="amp-small" position={[3.82,.02,.58]} rotation={[0,-.5,0]} height={.98}/>
      <Model name="guitar-acoustic" position={[.14,.02,-1.0]} rotation={[-.13,.12,.09]} height={1.5}/>
      <Model name="guitar-archtop" position={[3.32,.02,.86]} rotation={[-.12,-.3,-.07]} height={1.46}/>
      <Model name="guitar-black" position={[4.42,.02,.98]} rotation={[-.1,-.55,.06]} height={1.44}/>
    </Suspense>
    <Shades items={floorShades} strength={traced?.4:1}/>
    <Shades items={deskShades} strength={traced?.36:1}/>
    <Painter make={make} look={LOOK} plain={plain} onReady={onReady}/>
  </>;
}
export default function Room3D(props:Props) {
  const [sharpness,setSharpness]=useState(()=>Math.min(1.5,Math.max(1,window.devicePixelRatio)));
  const [plain,setPlain]=useState(false);
  const [effect,setEffect]=useState<{make:ShadingMaker|null}|null>(null);
  useEffect(()=>{let live=true;void shading.then(make=>{if(live)setEffect({make});});return ()=>{live=false;};},[]);
  const view=useRef<HTMLDivElement>(null);
  return <>{effect&&<Canvas frameloop={props.paused?"never":props.target?"always":"demand"} shadows={SOFT_SHADOWS} camera={{position:[-2.6,2.7,7],fov:54,near:.1,far:65}} dpr={[1,sharpness]} gl={{antialias:true,powerPreference:"high-performance"}} fallback={<div className={styles.roomFallback} />} onCreated={({gl})=>{gl.debug.checkShaderErrors=process.env.NODE_ENV!=="production";const lost=(e:Event)=>{e.preventDefault();props.onUnavailable();};gl.domElement.addEventListener("webglcontextlost",lost,{once:true});}}>
    <Pace floor={28} onSlow={()=>sharpness>1?setSharpness(value=>Math.max(1,value-.25)):setPlain(true)}/>
    <Room {...props} make={effect.make} plain={plain} view={view}/>
  </Canvas>}
    <div ref={view} className={styles.lookBar} data-on={props.interactive} aria-hidden="true"><span>Drag to look around</span><i/></div>
  </>;
}
