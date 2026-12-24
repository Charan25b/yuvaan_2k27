"use client";
import {useFrame} from "@react-three/fiber";
import {useRef,useMemo,useEffect,type ReactNode} from "react";
import * as THREE from "three";
import {Box,Cylinder,Stand,makeTexture} from "./StudioProps";
import type {Album,Point} from "./collection";
import {between,discSpin,doorAngle,glide,land,playerPoint,press,pulse,recordSpin,smooth,spin,trayOut} from "./playback";

export type PlaybackClock={current:number};

export function VinylDisc({color="#a48f72"}:{color?:string}){
  const texture=useMemo(()=>makeTexture((c,w,h)=>{
    const center=w/2;
    c.fillStyle="#111213";c.fillRect(0,0,w,h);
    for(let r=70;r<250;r+=2.15){c.strokeStyle=r%5<2?"#38393a":"#202121";c.lineWidth=.8;c.beginPath();c.arc(center,center,r,0,Math.PI*2);c.stroke();}
    const light=c.createConicGradient(.28,center,center);
    light.addColorStop(0,"#ffffff00");light.addColorStop(.11,"#ffffff33");light.addColorStop(.2,"#ffffff00");light.addColorStop(.52,"#ffffff00");light.addColorStop(.61,"#ffffff29");light.addColorStop(.72,"#ffffff00");light.addColorStop(1,"#ffffff00");
    c.fillStyle=light;c.beginPath();c.arc(center,center,250,0,Math.PI*2);c.fill();
    c.fillStyle=color;c.beginPath();c.arc(center,center,79,0,Math.PI*2);c.fill();
    c.fillStyle="#252322";c.textAlign="center";c.font="bold 15px Arial";c.fillText("YUVAAN",center,center-24);c.fillRect(center-31,center+18,62,3);c.beginPath();c.arc(center,center,7,0,Math.PI*2);c.fill();
  }),[color]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return <group>
    <Cylinder radius={.33} height={.016} color="#111213" segments={96}/>
    <mesh position={[0,.009,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.33,96]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>
  </group>
}

export function CassetteTape({clock,active,color}:{clock:PlaybackClock;active:boolean;color:string}){
  const left=useRef<THREE.Group>(null),right=useRef<THREE.Group>(null);
  useFrame(()=>{
    const time=active?spin(clock.current,3.0,.8,1):0;
    if(left.current)left.current.rotation.z=time*5;
    if(right.current)right.current.rotation.z=time*7.4;
  });
  return <group>
    <Box size={[.335,.216,.037]} color="#514d41" roughness={.35}/>
    <Box pos={[0,.015,.021]} size={[.295,.148,.008]} color={color}/>
    <Box pos={[0,.006,.028]} size={[.244,.076,.009]} color="#1b1d1c" roughness={.24}/>
    {[-.077,.077].map((x,i)=><group key={x} position={[x,.006,.034]} ref={i===0?left:right}>
      <mesh><ringGeometry args={[.02,i===0?.036:.031,48]}/><meshStandardMaterial color="#51392b" roughness={.55}/></mesh>
      <Cylinder radius={.021} height={.008} color="#b9bcb2" rotation={[Math.PI/2,0,0]}/>
      {Array.from({length:6},(_,j)=><Box key={j} pos={[Math.cos(j*Math.PI/3)*.014,Math.sin(j*Math.PI/3)*.014,.006]} size={[.006,.006,.007]} color="#282b28" rotation={[0,0,j*Math.PI/3]}/>)}
      <Cylinder radius={.007} height={.012} color="#242625" rotation={[Math.PI/2,0,0]}/>
      </group>)}
    <Box pos={[0,-.026,.036]} size={[.17,.007,.003]} color="#6f4833"/>
    <Box pos={[0,-.074,.023]} size={[.216,.04,.017]} color="#30302b"/>
    {[-.13,.13].flatMap(x=>[-.082,.082].map(y=><Cylinder key={x+":"+y} pos={[x,y,.026]} radius={.007} height={.004} color="#a3a4a0" metal={.8} rotation={[Math.PI/2,0,0]}/>))}
  </group>
}

function CompactDisc(){
  const texture=useMemo(()=>makeTexture((c,w,h)=>{
    const center=w/2;
    const light=c.createConicGradient(0,center,center);
    for(const [stop,color] of [[0,"#adb9ba"],[.12,"#e1a5d0"],[.22,"#8ed5cb"],[.38,"#eadc90"],[.5,"#87969b"],[.65,"#a899df"],[.85,"#b3deb8"],[1,"#adb9ba"]] as const)light.addColorStop(stop,color);
    c.fillStyle=light;c.fillRect(0,0,w,h);
    c.strokeStyle="#dae1df";for(let r=35;r<250;r+=4){c.beginPath();c.arc(center,center,r,0,Math.PI*2);c.stroke();}
    c.fillStyle="#182120";c.beginPath();c.arc(center,center,26,0,Math.PI*2);c.fill();
  }),[]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return <mesh rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.025,.18,96]}/><meshBasicMaterial map={texture} toneMapped={false} side={THREE.DoubleSide}/></mesh>
}

const v=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const turn=(x:number,y=0,z=0,order:THREE.EulerOrder="YXZ")=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,order));
type Pose={position:THREE.Vector3;rotation:THREE.Quaternion;scale:number};

function recordPose(album:Album,device:Point){
  const [x,y,z]=album.position;
  const sleeve=v(x+.035,y,z+.42),clear=v(x-.16,y+.02,z+1.12);
  const rest=v(device[0]-.13,device[1]+.137,device[2]),above=rest.clone().add(v(-.02,.40,.05));
  const lift=v((clear.x+above.x)/2-.42,Math.max(clear.y,above.y)+.12,(clear.z+above.z)/2+.12);
  const path=new THREE.QuadraticBezierCurve3(clear,lift,above);
  const shelf=turn(Math.PI/2,-Math.PI/2+.12),tilted=turn(.24,0,.07),flat=turn(0);
  return (t:number,pose:Pose)=>{
    const out=between(t,.4,1.12),fly=between(t,.98,2.02),down=between(t,1.94,2.4);
    if(fly<=0)pose.position.copy(sleeve).lerp(clear,out);
    else path.getPoint(fly,pose.position);
    pose.position.lerp(rest,down);
    pose.position.y-=.006*pulse(t,2.4,2.54);
    pose.rotation.copy(shelf).slerp(tilted,between(t,1.05,1.9)).slerp(flat,between(t,1.88,2.32));
    pose.scale=THREE.MathUtils.lerp(1.5,1,between(t,1.02,1.95));
  };
}
function cassettePose(album:Album,device:Point){
  const [x,y,z]=album.position;
  const table=v(x,y,z),picked=v(x+(device[0]-.17-x)*.18,y+.36,z+.20);
  const hinge=v(device[0]-.17,device[1]-.09,device[2]+.32);
  const seat=(angle:number,slide:number,target:THREE.Vector3)=>{
    const h=.125+slide,c=Math.cos(angle),n=Math.sin(angle);
    return target.set(hinge.x,hinge.y+h*c+.03*n,hinge.z+h*n-.03*c);
  };
  const hover=seat(.62,.34,new THREE.Vector3()),path=new THREE.QuadraticBezierCurve3(table,picked,hover);
  const slot=new THREE.Vector3(),flip=album.id==="nirvana"?Math.PI*2:0;
  return (t:number,pose:Pose)=>{
    const fly=between(t,.4,1.72),drop=press(t,1.74,2.2),angle=doorAngle(t);
    path.getPoint(fly,pose.position);
    if(t>1.72)pose.position.copy(seat(angle,.34*(1-drop)+.005*pulse(t,2.2,2.32),slot));
    const lean=THREE.MathUtils.lerp(-1.48,t>1.72?angle:.62,between(t,.42,1.5));
    pose.rotation.copy(turn(lean,flip*between(t,.6,1.6),.10*pulse(t,.45,1.6)));
    pose.scale=1;
  };
}
function discPose(album:Album,device:Point){
  const [x,y,z]=album.position;
  const box=v(x,y+.02,z),above=v(device[0],device[1]+.40,device[2]+.27),rest=v(device[0],device[1]+.096,device[2]+.25);
  const path=new THREE.QuadraticBezierCurve3(box,v((x+device[0])/2,y+.62,z+.34),above);
  return (t:number,pose:Pose)=>{
    const fly=between(t,.42,1.66),down=between(t,1.62,2.14);
    path.getPoint(fly,pose.position);
    pose.position.lerp(rest,down);
    if(t>2.2)pose.position.z=device[2]+trayOut(t);
    pose.position.y+=.004*pulse(t,2.14,2.28);
    const show=pulse(t,.5,1.72);
    pose.rotation.copy(turn(1.02*show*show,.35*Math.sin(Math.PI*2*between(t,.5,1.72)),.16*show));
    pose.scale=1;
  };
}

export function MediaTransfer({album,clock}:{album:Album;clock:PlaybackClock}){
  const carrier=useRef<THREE.Group>(null);
  const rotor=useRef<THREE.Group>(null);
  const move=useMemo(()=>{
    const device=playerPoint(album);
    return album.format==="record"?recordPose(album,device):album.format==="cassette"?cassettePose(album,device):discPose(album,device);
  },[album]);
  const pose=useRef<Pose>({position:new THREE.Vector3(),rotation:new THREE.Quaternion(),scale:1});
  useFrame(()=>{
    if(!carrier.current||!rotor.current)return;
    const t=clock.current;
    move(t,pose.current);
    carrier.current.position.copy(pose.current.position);
    carrier.current.quaternion.copy(pose.current.rotation);
    carrier.current.scale.setScalar(pose.current.scale);
    rotor.current.rotation.y=album.format==="cassette"?0:album.format==="cd"?1.6*between(t,.5,1.7)+discSpin(t):recordSpin(t);
  });
  return <group ref={carrier}><group ref={rotor}>
    {album.format==="record"?<VinylDisc color={album.color}/>:album.format==="cassette"?<CassetteTape clock={clock} active color={album.color}/>:<CompactDisc/>}
  </group></group>;
}

export function CDTray({clock,active}:{clock:PlaybackClock;active:boolean}){
 const tray=useRef<THREE.Group>(null);
 useFrame(()=>{if(tray.current)tray.current.position.z=active?trayOut(clock.current):0;});
 return <group ref={tray} position={[0,.068,0]}><Box size={[.44,.02,.40]} color="#35383a"/><Cylinder pos={[0,.013,0]} radius={.19} height={.007} color="#202322" segments={64}/><Cylinder pos={[0,.02,0]} radius={.034} height={.016} color="#81827e" metal={.8}/></group>;
}

export function Tonearm({clock,active}:{clock:PlaybackClock;active:boolean}){
 const arm=useRef<THREE.Group>(null);
 useFrame(()=>{if(arm.current){
   const t=active?clock.current:0;
   const raise=between(t,2.3,2.62),swing=between(t,2.55,3.2),lower=land(t,3.2,3.62);
   arm.current.rotation.y=THREE.MathUtils.lerp(.76,.24,swing)-.02*Math.max(0,t-3.62);
   arm.current.rotation.x=-.16-.09*raise*(1-lower)+.19*lower;
 }});
 return <group position={[.35,.20,-.22]} ref={arm}><Stand a={[0,0,0]} b={[-.1,-.025,.32]} color="#d2d1c7" radius={.012}/><Stand a={[-.1,-.025,.32]} b={[-.27,-.052,.27]} color="#c1c0b9" radius={.012}/><Box pos={[-.285,-.065,.265]} size={[.065,.032,.045]} color="#272b2b"/><Stand a={[-.285,-.075,.265]} b={[-.285,-.095,.265]} radius={.003} color="#d9d7cd"/></group>
}

export function Handheld({clock,active,children}:{clock:PlaybackClock;active:boolean;children:ReactNode}){
 const body=useRef<THREE.Group>(null);
 useFrame(()=>{if(!body.current)return;
   const t=active?clock.current:0,up=between(t,.25,1.15),tap=pulse(t,1.08,1.34);
   body.current.position.set(0,.13*up-.006*tap,.03*up);
   body.current.rotation.set(-1.45+.46*up,0,.09*(1-up)+.03*pulse(t,.25,1.15));
 });
 return <group ref={body}>{children}</group>;
}

export function Wheel({clock,active}:{clock:PlaybackClock;active:boolean}){
 const wheel=useRef<THREE.Group>(null);
 const button=useRef<THREE.Group>(null);
 useFrame(()=>{if(wheel.current)wheel.current.rotation.z=active?-Math.PI*2.2*glide((clock.current-.55)/.7):0;if(button.current){const t=active?clock.current:0;button.current.position.z=.008-.006*Math.sin(Math.PI*smooth((t-1.12)/.36));}});
 return <group ref={wheel} position={[0,-.075,.027]}><Cylinder radius={.064} height={.012} color="#9c9c95" rotation={[Math.PI/2,0,0]}/><group ref={button} position={[0,0,.008]}><Cylinder radius={.025} height={.011} rotation={[Math.PI/2,0,0]} color="#cecec4"/></group><Box pos={[0,.046,.008]} size={[.018,.005,.003]} color="#343535"/></group>
}
export function RadioNeedle({clock,active}:{clock:PlaybackClock;active:boolean}){
 const needle=useRef<THREE.Group>(null);
 const knob=useRef<THREE.Group>(null);
 useFrame(()=>{const c=active?clock.current:0,t=between(c,.6,1.35)*.82-.34*between(c,1.35,1.85)+.52*between(c,1.85,2.5);if(needle.current)needle.current.position.x=.058+t*.174;if(knob.current)knob.current.rotation.z=-t*Math.PI*1.6;});
 return <><group ref={needle} position={[.058,.11,.20]}><Box size={[.006,.07,.01]} color="#b64e29" glow/></group><group ref={knob} position={[.23,-.06,.20]}><Cylinder radius={.05} height={.04} rotation={[Math.PI/2,0,0]} color="#3e3b32"/><Box pos={[0,.033,.026]} size={[.006,.019,.004]} color="#e8d9bd"/></group></>
}

export function TVPower({clock,active,position}:{clock:PlaybackClock;active:boolean;position:Point}){
 const screen=useRef<THREE.Group>(null);
 const texture=useMemo(()=>makeTexture((c,w,h)=>{
   c.clearRect(0,0,w,h);
   c.beginPath();c.roundRect(0,0,w,h,32);c.clip();
   const phosphor=c.createRadialGradient(w/2,h/2,w*.06,w/2,h/2,w*.62);
   phosphor.addColorStop(0,"#62766d");phosphor.addColorStop(.75,"#2d3c35");phosphor.addColorStop(1,"#18221e");
   c.fillStyle=phosphor;c.fillRect(0,0,w,h);
   for(let y=0;y<h;y+=4){c.fillStyle="#09150f30";c.fillRect(0,y,w,1);}
   c.fillStyle="#c0d8ca";c.font="bold 23px monospace";c.fillText("CH 01",25,41);c.textAlign="center";c.font="bold 40px monospace";c.fillText("YUVAAN TV",w/2,h*.57);
 },512,400),[]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 useFrame(()=>{if(screen.current){const t=clock.current;screen.current.visible=active&&t>.85;screen.current.scale.set(.02+.98*land(t,.85,1.25),.012+.988*land(t,1.25,1.95),1);}});
 return <group ref={screen} position={position}><mesh><planeGeometry args={[.53,.426]}/><meshBasicMaterial map={texture} toneMapped={false} transparent depthWrite={false}/></mesh></group>
}

export function PlayerScreen({albums,target,phone,clock}:{albums:Album[];target:Album|null;phone:boolean;clock:PlaybackClock}){
 const images=useRef(new Map<string,HTMLImageElement>());
 const texture=useMemo(()=>makeTexture((c,w,h)=>{c.fillStyle="#111820";c.fillRect(0,0,w,h);},phone?384:320,phone?672:208),[phone]);
 const screenMaterial=useRef<THREE.MeshBasicMaterial>(null);
 const lastFrame=useRef(-1);
 const lastTarget=useRef<string|null>(null);
 useEffect(()=>{
   let cancelled=false;
   for(const album of albums){
     if(!album.artwork)continue;
     const image=new Image();
     image.onload=()=>{if(!cancelled){images.current.set(album.id,image);lastFrame.current=-1;}};
     image.src=album.artwork;
   }
   return ()=>{cancelled=true;};
 },[albums]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 useFrame(()=>{
   const frame=target?Math.floor(clock.current*18):0;
   if(frame===lastFrame.current&&lastTarget.current===(target?.id??null))return;
   lastFrame.current=frame;lastTarget.current=target?.id??null;
   const screenTexture=screenMaterial.current?.map;if(!screenTexture)return;
   const canvas=screenTexture.image as HTMLCanvasElement;
   const ctx=canvas.getContext("2d");if(!ctx)return;
   const {width:w,height:h}=canvas;
   const t=clock.current;
   const playing=target&&t>1.25;
   ctx.fillStyle="#111820";ctx.fillRect(0,0,w,h);
   ctx.fillStyle="#bdc9ca";ctx.font="bold 18px Arial";
   ctx.fillText("YUVAAN",18,27);
   ctx.fillStyle="#9ba7a9";ctx.textAlign="right";ctx.font="14px Arial";ctx.fillText("LOCAL LIBRARY",w-18,27);ctx.textAlign="left";
   const drawArt=(album:Album,x:number,y:number,size:number)=>{
     const art=images.current.get(album.id);
     ctx.fillStyle=album.color;ctx.fillRect(x,y,size,size);
     if(art)ctx.drawImage(art,x,y,size,size);
   };
   if(playing){
     const zoom=smooth((t-1.25)/.65);
     const size=phone?120+155*zoom:70;
     const x=phone?(w-size)/2:18,y=phone?80:52;
     drawArt(target,x,y,size);
     ctx.fillStyle="#f4f2eb";ctx.font=phone?"bold 27px Arial":"bold 19px Arial";
     ctx.fillText(target.title,phone?25:102,phone?400:82,phone?w-50:w-116);
     ctx.fillStyle="#b3bfc2";ctx.font=phone?"19px Arial":"15px Arial";
     ctx.fillText(target.artist,phone?25:102,phone?432:106,phone?w-50:w-116);
     ctx.fillStyle="#455057";ctx.fillRect(22,phone?h-116:h-30,w-44,5);
     ctx.fillStyle="#ece2c8";ctx.fillRect(22,phone?h-116:h-30,(w-44)*(.05+.8*smooth((t-1.35)/2.2)),5);
     ctx.fillStyle="#ebe3d1";ctx.font=phone?"bold 38px Arial":"bold 19px Arial";ctx.textAlign="center";ctx.fillText("Ⅱ",w/2,phone?h-39:h-42);ctx.textAlign="left";
   }else{
     ctx.fillStyle="#f0ebdf";ctx.font=phone?"bold 28px Arial":"bold 17px Arial";ctx.fillText(phone?"Your queue":"Albums",18,phone?69:49);
     albums.forEach((album,i)=>{
       const y=(phone?104:61)+i*(phone?160:69);
       const size=phone?120:56;
       if(target?.id===album.id){ctx.fillStyle="#3a4549";ctx.fillRect(12,y-5,w-24,size+10);}
       drawArt(album,18,y,size);
       ctx.fillStyle="#f0ece3";ctx.font=phone?"bold 24px Arial":"bold 17px Arial";
       ctx.fillText(album.title,18+size+12,y+(phone?44:22),w-size-53);
       ctx.fillStyle="#b0b9b7";ctx.font=phone?"18px Arial":"13px Arial";
       ctx.fillText(album.artist,18+size+12,y+(phone?76:41),w-size-53);
       if(phone){ctx.fillStyle="#e3dcd0";ctx.font="25px Arial";ctx.fillText("▶",w-50,y+70);}
     });
     if(phone&&target&&t>.65){const a=smooth((t-.65)/.55);ctx.strokeStyle=`rgba(230,220,255,${1-a})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(w-40,174+albums.findIndex(a=>a.id===target.id)*160,12+35*a,0,Math.PI*2);ctx.stroke();}
   }
   screenTexture.needsUpdate=true;
 });
 return <mesh position={[0,phone?0:.09,.037]}><planeGeometry args={[phone?.225:.164,phone?.401:.127]}/><meshBasicMaterial ref={screenMaterial} map={texture} toneMapped={false}/></mesh>
}

export function DialScale(){
 const texture=useMemo(()=>makeTexture((c,w,h)=>{
   c.fillStyle="#b8b08d";c.fillRect(0,0,w,h);c.fillStyle="#35392f";c.font="bold 18px monospace";c.fillText("FM",12,28);
   for(let i=0;i<31;i++){const x=14+i*(w-28)/30;c.fillRect(x,34,2,i%5===0?20:10);}
   c.font="bold 13px monospace";["88","92","96","101","106"].forEach((v,i)=>c.fillText(v,12+i*(w-44)/4,72));
 },256,96),[]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return <mesh position={[.145,.11,.19]}><planeGeometry args={[.22,.083]}/><meshBasicMaterial map={texture}/></mesh>
}
