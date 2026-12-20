"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { collection, type Album, type Point } from "./collection";
import { Amp, Box, Cable, Cylinder, Drumkit, Guitar, Keyboard, makeTexture, Monitor, Pedal, Stand, Table, useTextures, Paper, Plant, Headphones } from "./StudioProps";
import styles from "./studio.module.css";

type Props = { paused: boolean; target: Album | null; interactive: boolean; reduced: boolean; onSelect: (album: Album) => void; onReady: () => void; onUnavailable: () => void };

function Cover({ album, width, height, depth = .052 }: {album:Album;width:number;height:number;depth?:number}) {
  const texture = useMemo(()=>makeTexture((c,w,h)=>{
    c.fillStyle=album.world==="night"?"#252033":album.world==="prism"?"#181c20":album.world==="currents"?"#4e4858":album.world==="rock"?"#4b4237":album.world==="roots"?"#7a4b33":"#434844";
    c.fillRect(0,0,w,h);
    let seed=album.id.length*71;
    const rand=()=> {seed=seed*16807%2147483647;return seed/2147483647;};
    for(let k=0;k<3500;k++){c.fillStyle=k%2?"rgba(255,255,255,.06)":"rgba(0,0,0,.09)";c.fillRect(rand()*w,rand()*h,3,2);}
    c.strokeStyle=album.color;c.lineWidth=2.5;
    if(album.world==="prism"){
      for(let i=0;i<5;i++){ c.beginPath();c.ellipse(w*.50,h*.46,w*(.1+i*.040),h*(.08+i*.05),i*.25,0,Math.PI*2);c.stroke(); }
      c.fillStyle="#eee8d6";c.fillRect(w*.24,h*.47,w*.54,2);
    } else if(album.world==="currents"){
      for(let i=0;i<19;i++){c.beginPath();c.moveTo(w*.14,h*(.18+i*.028));c.bezierCurveTo(w*.38,h*(.07+i*.028),w*.67,h*(.40+i*.028),w*.88,h*(.18+i*.028));c.stroke();}
    } else if(album.world==="night"){
      const g=c.createRadialGradient(w*.48,h*.34,0,w*.48,h*.34,w*.43);g.addColorStop(0,album.color);g.addColorStop(.25,"#645172");g.addColorStop(1,"#17151e");c.fillStyle=g;c.fillRect(w*.11,h*.12,w*.78,h*.58);
      for(let i=0;i<5;i++){c.beginPath();c.rect(w*.18+i*15,h*.18+i*8,w*.58-i*30,h*.47-i*16);c.stroke();}
    } else if(album.world==="rock"){
      for(let i=0;i<10;i++){c.save();c.translate(w*(.3+rand()*.4),h*(.23+rand()*.4));c.rotate(rand()*6);c.strokeRect(-65,-65,130,130);c.restore();}
    } else {
      for(let i=0;i<8;i++){c.beginPath();c.arc(w*.5,h*.39,15+i*13,0,Math.PI*2);c.stroke();}
    }
    c.fillStyle="#f3efe6";c.font="bold 25px Arial";c.textAlign="left";c.fillText(album.artist.toUpperCase(),24,36,w-48);
    c.font="bold 34px Arial";
    const parts=album.title.split(" ");let line="",y=h*.82;
    for(const word of parts){if(c.measureText(line+" "+word).width>w-44&&line){c.fillText(line,22,y,w-44);line=word;y+=37;}else line=(line+" "+word).trim();}
    c.fillText(line,22,y,w-44);
    c.font="12px Arial"; c.fillStyle=album.color;c.fillText("YUVAAN / LISTENING COPY",22,h-13,w-44);
  }),[album]);
  useEffect(()=>{
    let active=true;
    if(album.artwork){
      new THREE.TextureLoader().load(album.artwork,image=>{
        if(active){
          const canvas=texture.image;
          canvas.getContext("2d")?.drawImage(image.image,0,0,canvas.width,canvas.height);
          texture.needsUpdate=true;
        }
        image.dispose();
      });
    }
    return ()=>{active=false;texture.dispose();};
  },[album.artwork,texture]);
  const glossy=album.format==="cassette";
  return <mesh position={[0,0,depth]}>
    <planeGeometry args={[width,height]}/>
    <meshPhysicalMaterial map={texture} roughness={glossy?.28:.65} clearcoat={glossy?.85:0} clearcoatRoughness={.18} emissive="#ffffff" emissiveMap={texture} emissiveIntensity={album.format==="record"?.04:.12}/>
  </mesh>;
}

function PortalObject({album,onSelect,interactive,selected}: {album:Album;onSelect:(album:Album)=>void;interactive:boolean;selected:boolean}) {
  const [hover,setHover]=useState(false);
  const canvas=useThree(state=>state.gl.domElement);
  const edge=useRef<THREE.MeshStandardMaterial>(null);
  const group=useRef<THREE.Group>(null);
  const isRecord=album.format==="record", isNotebook=album.format==="notebook", isTicket=album.format==="ticket", isCassette=album.format==="cassette";
  const size:Point=isRecord?[.76,.76,.026]:isTicket?[.48,.32,.036]:isNotebook?[.58,.46,.065]:isCassette?[.51,.34,.065]:[.48,.48,.06];
  const scale=isRecord||isCassette?1.8:1;
  const coverHeight=size[1]*(isRecord?1:isCassette?.56:.94);
  const coverWidth=isRecord?size[0]:album.artwork?Math.min(size[0]*.94,coverHeight):size[0]*.94;
  const rotation:Point=album.rotation??[-.96,0,(collection.indexOf(album)%3-1)*.12];
  useFrame(({clock},dt)=>{
    const t=clock.elapsedTime;
    if(edge.current) edge.current.emissiveIntensity=THREE.MathUtils.damp(edge.current.emissiveIntensity,hover?1.5:.36+.14*Math.sin(t*2+collection.indexOf(album)),6,dt);
    if(group.current) {group.current.position.y=THREE.MathUtils.damp(group.current.position.y,selected?.17:hover?.06:0,7,dt);group.current.position.z=THREE.MathUtils.damp(group.current.position.z,selected?.20:0,5,dt);}
  });
  const handle=(event:ThreeEvent<MouseEvent>)=>{event.stopPropagation();if(interactive)onSelect(album);};
  return <group position={album.position} rotation={rotation} scale={scale} onClick={handle}
    onPointerOver={e=>{e.stopPropagation();if(interactive){setHover(true);canvas.style.cursor="pointer";}}}
    onPointerOut={()=>{setHover(false);canvas.style.cursor="";}}>
    <group ref={group}>
      {!isRecord&&<mesh castShadow receiveShadow>
        <boxGeometry args={[size[0]+.025,size[1]+.025,size[2]]}/>
        <meshStandardMaterial color={isCassette?"#b3ada0":"#c7ba9d"} emissive="#f5dfad" emissiveIntensity={.45} roughness={isCassette?.23:.7} metalness={isCassette?.45:0} ref={edge}/>
      </mesh>}
      {isCassette?<mesh position={[0,0,.014]} castShadow receiveShadow>
        <boxGeometry args={size}/>
        <meshPhysicalMaterial color="#353733" roughness={.19} metalness={.24} clearcoat={1} clearcoatRoughness={.1}/>
      </mesh>:<Box pos={[0,0,.014]} size={size} color={isRecord?"#34322e":"#44413c"} roughness={.75}/>}
      <group position={isCassette?[0,.064,0]:[0,0,0]}><Cover album={album} width={coverWidth} height={coverHeight} depth={isRecord?.028:.052}/></group>
      {isCassette&&<>
        <Box pos={[0,.151,.053]} size={[.46,.013,.012]} color="#c1b9a8" metal={.75} roughness={.2}/>
        <Box pos={[0,-.15,.053]} size={[.46,.013,.012]} color="#8c8980" metal={.75} roughness={.23}/>
        <group position={[0,-.081,.058]}>
          <Box size={[.35,.092,.008]} color="#202421" roughness={.16}/>
          {[-.10,.10].map(x=><group key={x}><Cylinder pos={[x,0,.012]} radius={.034} height={.012} color="#c9c3b1" metal={.7} rotation={[Math.PI/2,0,0]}/><Cylinder pos={[x,0,.019]} radius={.016} height={.006} color="#272a25" rotation={[Math.PI/2,0,0]}/></group>)}
        </group>
        {[-.217,.217].flatMap(x=>[-.12,.12].map(y=><Cylinder key={`${x}-${y}`} pos={[x,y,.057]} radius={.012} height={.008} color="#b5b8b2" metal={.85} rotation={[Math.PI/2,0,0]}/>))}
      </>}
      {isRecord&&<group position={[album.position[0]<0?.26:-.26,0,-.022]}>
        <mesh rotation={[Math.PI/2,0,0]} castShadow receiveShadow>
          <cylinderGeometry args={[.365,.365,.012,80]}/>
          <meshStandardMaterial color="#171819" roughness={.24}/>
        </mesh>
        {Array.from({length:12},(_,i)=><mesh key={i} position={[0,0,.007]}><ringGeometry args={[.14+i*.018,.1415+i*.018,80]}/><meshStandardMaterial color="#353535" roughness={.28} metalness={.2}/></mesh>)}
        <Cylinder pos={[0,0,.008]} radius={.11} height={.006} rotation={[Math.PI/2,0,0]} color={album.color}/>
        <Cylinder pos={[0,0,.012]} radius={.012} height={.003} rotation={[Math.PI/2,0,0]} color="#0e0f0f"/>
      </group>}
      <mesh position={[0,0,.055]} visible={false}><boxGeometry args={[size[0]+.12,size[1]+.13,.12]}/><meshBasicMaterial/></mesh>
      {hover&&interactive&&<Html center position={[0,size[1]/2+.18,.15]} distanceFactor={5} zIndexRange={[15,0]} style={{pointerEvents:"none"}}><div className={styles.objectTooltip}><strong>{album.title}</strong><span>{album.artist} · {album.chapter}</span></div></Html>}
    </group>
  </group>;
}

function Turntable({pos,interactive,onSelect,reduced}:{pos:Point;interactive:boolean;onSelect:()=>void;reduced:boolean}) {
  const record=useRef<THREE.Group>(null);
  const [hover,setHover]=useState(false);
  const canvas=useThree(state=>state.gl.domElement);
  useFrame((_,dt)=>{if(record.current&&!reduced)record.current.rotation.y+=dt*.6;});
  return <group position={pos} onClick={e=>{e.stopPropagation();if(interactive)onSelect();}} onPointerOver={e=>{e.stopPropagation();if(interactive){setHover(true);canvas.style.cursor="pointer";}}} onPointerOut={()=>{setHover(false);canvas.style.cursor="";}}>
    <Box size={[1.03,.16,.79]} color="#635c4e" roughness={.48}/><Box pos={[0,.004,.403]} size={[1.0,.014,.012]} color="#cbb88e" glow/><Box pos={[0,.087,0]} size={[1,.025,.75]} color="#c6bcaa" glow={hover}/>
    <group position={[-.13,.112,0]} ref={record}>
      <Cylinder radius={.33} height={.036} color="#151617"/>
      {Array.from({length:8},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[0,.023,0]}><ringGeometry args={[.15+i*.022,.152+i*.022,48]}/><meshBasicMaterial color="#393a37"/></mesh>)}
      <Cylinder radius={.105} height={.045} color="#b8a388"/><Cylinder radius={.015} height={.064} color="#bbbcb2" metal={.6}/>
      <Box pos={[.042,.026,.027]} size={[.03,.007,.018]} color="#85786a"/>
    </group>
    <Cylinder pos={[.35,.14,-.22]} radius={.06} height={.095} color="#444741" metal={.5}/><Stand a={[.35,.20,-.22]} b={[.25,.165,.13]} color="#c9c7ba" radius={.012}/><Stand a={[.25,.165,.13]} b={[.10,.14,.06]} color="#bdbeb5" radius={.012}/><Box pos={[.085,.13,.06]} size={[.07,.035,.05]} color="#252725"/>
    <Box pos={[.38,.1,.25]} size={[.13,.035,.10]} color="#dad0b5" glow/>
    {hover&&interactive&&<Html center position={[0,.56,0]} distanceFactor={5} style={{pointerEvents:"none"}}><div className={styles.objectTooltip}><strong>Play the record</strong><span>Pink Floyd · The origins</span></div></Html>}
  </group>;
}
function CassetteDeck({pos}:{pos:Point}) {
  return <group position={pos}><Box size={[.95,.32,.49]} color="#53554f"/><Box pos={[0,0,.25]} size={[.92,.30,.025]} color="#b8b2a3"/><Box pos={[-.17,.035,.27]} size={[.44,.16,.022]} color="#282a26"/><Box pos={[-.17,.035,.286]} size={[.37,.10,.01]} color="#858d84"/>
    {[-.28,-.07].map(x=><Cylinder key={x} pos={[x,.03,.3]} radius={.042} height={.01} rotation={[Math.PI/2,0,0]} color="#363a36"/>)}
    {[0,1,2,3,4].map(i=><Box key={i} pos={[-.34+i*.08,-.105,.285]} size={[.06,.04,.025]} color="#41433e"/>)}
    <Cylinder pos={[.34,.05,.285]} radius={.078} height={.045} rotation={[Math.PI/2,0,0]} color="#41433e"/><Box pos={[.25,-.075,.27]} size={[.23,.025,.02]} color="#d7b572" glow/>
  </group>;
}
function ShelfRecords({pos,count=12}: {pos:Point;count?:number}) {
  const palette=["#67564e","#a69c86","#5a625b","#4b464b","#aa866a","#c2b39a","#57494f"];
  return <group position={pos}>{Array.from({length:count},(_,i)=><Box key={i} pos={[i*.072,.31,0]} size={[.055,.61+(i%3)*.014,.57]} rotation={[0,0,(i%4)*.022]} color={palette[i%palette.length]}/>)}</group>;
}
function WindowPanel() {
  return <group position={[-4.92,2.65,-.45]} rotation={[0,Math.PI/2,0]}>
    <Box size={[2.85,2.07,.08]} color="#454842"/>
    <Box pos={[0,0,.048]} size={[2.62,1.84,.025]} color="#d2d9d6" glow/>
    <Box pos={[0,0,.07]} size={[.07,1.9,.08]} color="#55574d"/><Box pos={[0,0,.07]} size={[2.67,.07,.08]} color="#55574d"/>
    <Box pos={[0,-1.06,.05]} size={[3.07,.16,.35]} color="#c3b9a7"/>
    {[-1.48,1.48].map(x=><group key={x}>{Array.from({length:5},(_,i)=><Box key={i} pos={[x+i*.065-(x>0?.26:0),-.02,.095]} size={[.09,2.20,.17]} color={i%2?"#8a8375":"#a29a89"}/>)}</group>)}
  </group>;
}

function Room({target,interactive,reduced,onSelect,onReady}:Omit<Props,"onUnavailable">) {
  const textures=useTextures();
  const {camera,size,gl}=useThree();
  const narrow=size.width/size.height<1.05;
  useEffect(()=>{if(!interactive)gl.domElement.style.cursor="";},[interactive,gl]);
  useEffect(()=>{
    if(!(camera instanceof THREE.PerspectiveCamera)||!size.height||!size.width)return;
    const vertical=Math.tan(THREE.MathUtils.degToRad(28));
    const aspect=size.width/size.height;
    const overviewDistance=aspect<1.05?8.8:6.45;
    const horizontal=5.6/overviewDistance/aspect;
    camera.fov=THREE.MathUtils.radToDeg(2*Math.atan(Math.max(vertical,horizontal)));
    camera.updateProjectionMatrix();
  },[camera,size.width,size.height]);
  const focus=useRef(new THREE.Vector3(0,1.6,-1.4));
  const pos=useMemo(()=>new THREE.Vector3(),[]);
  const look=useMemo(()=>new THREE.Vector3(),[]);
  const ready=useRef(false);
  const selected=target?.position;
  useFrame(({pointer},dt)=>{
    if(!ready.current){ready.current=true;onReady();}
    if(selected){
      if(target?.rotation){
        const [pitch,yaw]=target.rotation;
        const distance=target.format==="record"?2.8:2.1;
        pos.set(selected[0]+Math.sin(yaw)*distance,selected[1]+Math.max(.4,-Math.sin(pitch)*Math.cos(yaw)*distance),selected[2]+Math.cos(pitch)*Math.cos(yaw)*distance);
      }else{
        pos.set(selected[0]*.83,selected[1]+.72,selected[2]+2.10);
      }
      look.set(...selected);
    } else {
      pos.set(reduced?0:pointer.x*.24,2.63+(reduced?0:pointer.y*.11),narrow?8.8:6.45);
      look.set(0,1.73,-1.65);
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
    <pointLight position={[0,3.1,.5]} intensity={12} distance={5} color="#fff3df"/>
    <Box pos={[0,-.1,narrow?3:.3]} size={[10.0,.20,narrow?14.2:8.8]} texture={textures.wood} color="#b0a18a"/>
    {Array.from({length:23},(_,i)=><Box key={i} pos={[-4.79+i*.435,.002,narrow?3:.3]} size={[.012,.004,narrow?14.2:8.8]} color="#675d4f"/>)}
    <Box pos={[0,4.75,narrow?2.96:-.04]} size={[10.3,.12,narrow?14.2:8.2]} color="#918e80" />
    <Box pos={[0,2.3,-4.06]} size={[10.2,4.8,.17]} color="#afafa0" texture={textures.wall}/>
    <Box pos={[-5.06,2.3,narrow?3:.02]} size={[.18,4.8,narrow?14.21:8.25]} color="#c1bfb0" texture={textures.wall}/>
    <Box pos={[5.06,2.3,narrow?3:-.92]} size={[.18,4.8,narrow?14.19:6.35]} color="#c1bfb0" texture={textures.wall}/>
    <Box pos={[0,.13,-3.93]} size={[10,.24,.065]} color="#7c7769"/>
    <Box pos={[-4.92,.12,.02]} size={[.06,.24,8]} color="#7c7769"/>
    <WindowPanel/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.027,.64]} receiveShadow><planeGeometry args={[6.95,4.5]}/><meshStandardMaterial map={textures.rug} roughness={1}/></mesh>
    <Table pos={[.25,.12,-2.30]} size={[7.12,1.58]} texture={textures.wood}>
      <Box pos={[2.83,.75,.02]} size={[1.11,1.15,1.34]} texture={textures.wood} color="#9e815f"/>
      {[.46,.80,1.14].map(y=><group key={y}><Box pos={[2.83,y,.71]} size={[1.04,.30,.028]} color="#856d53" texture={textures.wood}/><Box pos={[2.83,y,.75]} size={[.28,.035,.04]} color="#302f2c"/></group>)}
    </Table>
    <Monitor pos={[-2.78,1.96,-2.84]}/><Monitor pos={[2.97,1.96,-2.86]}/>
    <Turntable pos={[-1.18,1.63,-2.79]} interactive={interactive} reduced={reduced} onSelect={()=>onSelect(collection[1])}/>
    <CassetteDeck pos={[.94,1.76,-2.84]}/>
    <Box pos={[2.08,1.62,-2.68]} size={[.84,.087,.59]} color="#626664" metal={.3}/><Box pos={[2.07,1.674,-2.68]} size={[.76,.018,.50]} color="#424642"/>
    <Keyboard pos={[3.35,1.68,-2.64]} width={1.0}/>
    <ShelfRecords pos={[-2.55,1.57,-2.65]} count={9}/>
    {collection.filter(album=>album.format==="record").map(album=>{
      const [x,y,z]=album.position;
      const side=Math.sign(x);
      return <group key={album.id}>
        <Box pos={[side*4.48,y-.73,z-.15]} size={[.98,.09,1.7]} color="#92734f" texture={textures.wood}/>
        <Box pos={[side*4.92,y-.86,z-.15]} size={[.1,.25,1.42]} color="#69553e" texture={textures.wood}/>
      </group>;
    })}
    {collection.filter(album=>album.format==="cassette"&&album.position[0]<-4).map(album=><Box key={album.id} pos={[-4.90,album.position[1],album.position[2]]} size={[.12,.36,.42]} color="#49443b" texture={textures.wood}/>)}
    {collection.filter(album=>album.format==="cassette"&&album.position[1]<1).map(album=><Box key={album.id} pos={[album.position[0],.08,album.position[2]-.18]} size={[.67,.16,.28]} color="#403a32" texture={textures.wood} rotation={[0,album.rotation?.[1]??0,0]}/>)}
    <Box pos={[0,1.602,-1.92]} size={[1.05,.055,.48]} color="#49423a" texture={textures.wood} roughness={.52}/>
    <Box pos={[0,1.634,-1.72]} size={[1.05,.035,.065]} color="#7c6950" texture={textures.wood}/>
    {collection.map(album=><PortalObject key={album.id} album={album} interactive={interactive} selected={target?.id===album.id} onSelect={onSelect}/>)}
    <group position={[-2.15,1.6,-1.84]}><Cylinder radius={.105} height={.21} color="#d7c8a8"/><Cylinder pos={[0,.108,0]} radius={.084} height={.009} color="#604331"/><mesh position={[.10,0,0]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.061,.014,8,20]}/><meshStandardMaterial color="#d7c8a8"/></mesh></group>
    <Paper pos={[-2.15,1.581,-1.73]} rotation={.34}/>
    <Paper pos={[-1.84,1.584,-1.65]} rotation={-.31} kind="sheet"/>
    <Paper pos={[.14,1.59,-1.77]} rotation={.22}/>
    <Box pos={[-.18,1.60,-1.45]} size={[.25,.023,.022]} rotation={[0,-.25,0]} color="#2a2b27"/>
    <Plant pos={[-4.65,.02,-2.95]}/><Plant pos={[4.56,.01,1.55]}/><Plant pos={[-4.68,1.65,-1.50]} small/>
    <Headphones pos={[.31,1.24,.10]} rotation={[0,.15,-.16]}/>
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
    <group position={[.05,0,.35]} rotation={[0,-.19,0]}><Box pos={[0,.56,0]} size={[.70,.14,.65]} color="#96865c"/><Box pos={[0,1.04,-.30]} size={[.69,.72,.09]} color="#a49b82"/>{[-1,1].flatMap(x=>[-1,1].map(z=><Stand key={`${x}${z}`} a={[x*.27,.02,z*.26]} b={[x*.27,.51,z*.26]} radius={.037} color="#7e6047"/>))}</group>
    <Pedal pos={[-1.48,.07,1.42]} color="#8e797b" rotation={-.23}/><Pedal pos={[-.98,.07,1.60]} color="#56665b" rotation={.16}/><Pedal pos={[-.52,.07,1.42]} color="#c2b38a" rotation={-.1}/>
    <Cable points={[[-2.45,.12,-.62],[-2.7,.04,.56],[-1.9,.04,1.17],[-1.48,.07,1.42],[-1.10,.04,1.96],[-.98,.07,1.6]]}/>
    <Cable points={[[-.98,.07,1.6],[-.65,.035,1.97],[-.21,.035,1.81],[-.52,.07,1.42],[.45,.045,.95],[1.8,.045,.73],[3.75,.13,.38]]}/>
    <Cable points={[[1.05,1.55,-2.88],[1.12,.72,-2.91],[1.1,.03,-2.6],[.5,.032,-1.3],[-.20,.032,-1.5],[-.53,.032,-1.1],[-.2,.032,-.8]]}/>
    <Cable points={[[2.97,1.55,-3],[2.81,.05,-3.13],[3.63,.033,-2.9],[3.55,.033,-1.7],[3.87,.1,.02]]}/>
    <group position={[4.45,0,-3.38]}><Box pos={[0,1.95,0]} size={[.95,3.9,.46]} color="#483f34" texture={textures.wood}/>{[.3,1.2,2.05,2.95,3.65].map(y=><Box key={y} pos={[0,y,.03]} size={[1,.085,.55]} texture={textures.wood} color="#b69973"/>)}<ShelfRecords pos={[-.38,1.25,.09]} count={11}/><ShelfRecords pos={[-.38,2.98,.09]} count={11}/>{[-.22,.19].map((x,i)=><group key={x} position={[x,2.25,.20]}><Cylinder radius={i?.17:.14} top={i?.15:.125} height={.34} color={i?"#aaa196":"#987148"}/><Cylinder pos={[0,.18,0]} radius={i?.14:.12} height={.025} color="#ebe0c5"/><Cylinder pos={[0,.199,0]} radius={i?.068:.052} height={.01} color="#312e29"/></group>)}</group>
    <group position={[-1.37,3.08,-3.87]}><Box size={[5.2,.09,.50]} texture={textures.wood} color="#9a8160"/><ShelfRecords pos={[-2.45,.045,.01]} count={14}/><ShelfRecords pos={[-.95,.045,.01]} count={14}/><ShelfRecords pos={[.55,.045,.01]} count={15}/></group>
    {[-1.50,.2,1.9].map((x,i)=><group key={x} position={[x,4.10,-3.89]}><Box size={[.87,1.02,.055]} color="#5f4e3b"/><Box pos={[0,0,.04]} size={[.78,.92,.018]} color={["#7e7770","#323939","#b5a48b"][i]}/><mesh position={[0,0,.055]}><ringGeometry args={[.18,.185,40]}/><meshBasicMaterial color="#d1bd99"/></mesh><Box pos={[0,-.28,.055]} size={[.5,.013,.01]} color="#d3bfa1"/></group>)}
    <group position={[-3.13,1.65,-3.04]}><Stand a={[0,0,0]} b={[0,.74,0]} radius={.017}/><Stand a={[0,.74,0]} b={[.28,1.05,.03]} radius={.016}/><Cylinder pos={[.28,1.05,.03]} radius={.075} height={.22} color="#d4c6ad" rotation={[0,0,-.62]} metal={.3}/><Box pos={[.28,1.18,.03]} size={[.27,.05,.27]} color="#b8aa86"/></group>
  </>;
}
export default function Room3D(props:Props) {
  return <Canvas frameloop={props.paused?"never":"always"} shadows camera={{position:[0,2.63,6.45],fov:56,near:.1,far:45}} dpr={[1,1.5]} gl={{antialias:true,powerPreference:"high-performance"}} fallback={<div className={styles.roomFallback} />} onCreated={({gl})=>{const lost=(e:Event)=>{e.preventDefault();props.onUnavailable();};gl.domElement.addEventListener("webglcontextlost",lost,{once:true});}}>
    <Room {...props}/>
  </Canvas>;
}
