"use client";
import {useCopy,useSay} from "@/components/content/ContentProvider";
import {useCallback,useEffect,useRef,useState} from "react";
import Eyeball,{type Gaze,type Wire} from "./Eyeball";
import {wide} from "./fonts";
import {Shot,usePhotos,type ArchiveId} from "./archive";
import {Credits,Sheet} from "./kit";
import {useStage} from "../motion";
import s from "./currents.module.css";

const worksCopy:{name:string;date:string;text:string;photo:ArchiveId}[]=[
  {name:"Paper",date:"4 March 2023",text:"Cut, folded and glued in a lecture hall while Sunrise ran outside. The Fine Arts Club painted faces on campus the same day.",photo:"archive23Craft"},
  {name:"Drawing",date:"5 March 2023",text:"The Fine Arts Club’s comic strip and manga contest, held on Sunrise’s second day. The photograph is from a drawing session in 2025.",photo:"day1CreativeWork"},
  {name:"Photography",date:"Sunrise 2023",text:"Canon ran a photography workshop at the festival. The photograph shows a phone filming the Sunrise stage.",photo:"archive23Recording"},
  {name:"Painted sets",date:"1 March 2025",text:"Skylines painted by hand across tall panels, photographed standing in the hall on day one of Yuvaan 2025.",photo:"panels"},
];
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=(v:number)=>{const t=clamp(v);return t*t*t*(t*(t*6-15)+10);};

type Gap={x:number;y:number;w:number;up:number;down:number;round:number;tilt:number};
const lid=(gap:Gap,x:number)=>{const u=(x-gap.x)/gap.w;return Math.abs(u)>=1?0:gap.round>2?Math.pow(1-Math.pow(Math.abs(u),gap.round),.8):(1-u*u)*(1-.22*u*u);};
const middle=(gap:Gap,x:number)=>gap.y+gap.tilt*(x-gap.x)/gap.w;
function bend(y:number,x:number,gap:Gap,side:number){
  const open=lid(gap,x);if(!open)return y;
  const c=middle(gap,x),h=open*(side<0?gap.up:gap.down),d=Math.max(0,side*(y-c));
  return c+side*Math.pow(Math.pow(d,2.7)+Math.pow(h,2.7),1/2.7);
}
function route(line:(x:number)=>number,gaps:Gap[]){
  const sides:number[]=[];
  const at=(x:number,count:number)=>{let y=line(x);for(let i=0;i<count;i++)y=bend(y,x,gaps[i],sides[i]);return y;};
  gaps.forEach((gap,i)=>{sides.push(at(gap.x,i)<gap.y?-1:1);});
  return (x:number)=>at(x,gaps.length);
}
const outline=(gap:Gap,step=8)=>{
  const top:string[]=[],bottom:string[]=[];
  for(let x=gap.x-gap.w;x<=gap.x+gap.w;x+=step){const o=lid(gap,x),c=middle(gap,x);top.push(`${x.toFixed(1)} ${(c-o*gap.up).toFixed(1)}`);bottom.unshift(`${x.toFixed(1)} ${(c+o*gap.down).toFixed(1)}`);}
  return `M${top.concat(bottom).join("L")}Z`;
};

export default function Currents(){
  const say=useSay();
  const works=useCopy(worksCopy);
  const archive=usePhotos();
  const [active,setActive]=useState(0);
  const [large,setLarge]=useState(false);
  const stage=useRef<HTMLDivElement>(null),field=useRef<HTMLCanvasElement>(null),socket=useRef<HTMLDivElement>(null),ball=useRef<HTMLDivElement>(null),look=useRef<HTMLButtonElement>(null);
  const title=useRef<HTMLHeadingElement>(null),copy=useRef<HTMLElement>(null),eyes=useRef<(HTMLButtonElement|null)[]>([]);
  const dialog=useRef<HTMLDialogElement>(null);
  const gaze=useRef<Gaze>({x:0,y:0});
  const wakeBall=useRef<(()=>void)|null>(null);
  const wire=useCallback<Wire>(wake=>{wakeBall.current=wake;return ()=>{wakeBall.current=null;};},[]);
  const choose=useRef<(i:number)=>void>(()=>{});
  const item=works[active];

  useEffect(()=>{
    const root=stage.current,canvas=field.current,ctx=canvas?.getContext("2d"),eye=gaze.current;
    if(!root||!canvas||!ctx)return;
    const still=matchMedia("(prefers-reduced-motion: reduce)").matches,touch=matchMedia("(pointer: coarse)").matches;
    const images=works.map(work=>{const image=new Image();image.onload=()=>wake();image.src=archive[work.photo].src;return image;});
    let W=0,H=0,dpr=1,frame=0,last=0,alive=true,current=0,pending=-1;
    let lids=still?1:0,blink=0,blinkFrom=0,opening=!still,openedAt=0;
    let nap:ReturnType<typeof setTimeout>,recentre:ReturnType<typeof setTimeout>;
    const aim={x:0,y:0},winks=works.map(()=>1),grow=works.map((_,i)=>i?0:1);

    const layout=()=>{
      const tall=W<800;
      const main=tall?{x:W*.5,y:Math.min(214,H*.27),w:W*.56,b:W*.315}:{x:W*.635,y:H*.375,w:Math.min(W*.355,H*.72),b:Math.min(H*.315,W*.2)};
      const small=works.map((_,i)=>tall?{x:W*(.14+i*.24),y:main.y+main.b+78,w:W*.108}:{x:main.x+(i-1.5)*Math.min(W*.135,H*.25),y:H*.765,w:Math.min(W*.052,78)});
      return {tall,main,small};
    };
    const box=(node:HTMLElement|null)=>{if(!node)return null;const a=root.getBoundingClientRect(),b=node.getBoundingClientRect();return {x:b.left-a.left,y:b.top-a.top,w:b.width,h:b.height};};
    const draw=()=>{
      const {tall,main,small}=layout();
      const open=still?1:lids;
      const eyeGap:Gap={x:main.x,y:main.y+main.b*.42*(1-open),w:main.w,up:main.b*1.04*open,down:main.b*.90*open,round:2,tilt:-main.b*.10};
      const smallGaps=small.map((e,i):Gap=>({x:e.x,y:e.y,w:e.w,up:e.w*.52*winks[i]*Math.min(1,open*1.4),down:e.w*.45*winks[i]*Math.min(1,open*1.4),round:2,tilt:-e.w*.05}));
      const gaps:Gap[]=[eyeGap];
      const t=box(title.current),c=box(copy.current);
      if(t)gaps.push({x:t.x+t.w*.42,y:t.y+t.h/2,w:t.w*.82+40,up:t.h/2+10,down:t.h/2+10,round:4,tilt:0});
      if(c)gaps.push(tall?{x:W/2,y:c.y+c.h/2,w:W*.72,up:c.h/2+16,down:c.h/2+16,round:6,tilt:0}:{x:c.x+c.w*.42,y:c.y+c.h/2,w:c.w*.74+40,up:c.h/2+20,down:c.h/2+20,round:5,tilt:0});
      gaps.push(...smallGaps,{x:(small[0].x+small[3].x)/2,y:small[0].y+small[0].w*.45+(tall?15:19),w:(small[3].x-small[0].x)/2+small[0].w*2.2,up:13,down:13,round:6,tilt:0});

      ctx.setTransform(dpr,0,0,dpr,0,0);
      const ground=ctx.createLinearGradient(0,0,W,H);ground.addColorStop(0,"#33264d");ground.addColorStop(.55,"#291e3f");ground.addColorStop(1,"#3a2146");
      ctx.fillStyle=ground;ctx.fillRect(0,0,W,H);
      const step=tall?6:9,space=tall?8.5:11.5;
      ctx.lineJoin="round";
      for(let i=0,y0=-space*8;y0<H+space*8;i++,y0+=space){
        const path=route(x=>y0+Math.sin(x/W*3.3+y0/H*1.7+.6)*(tall?9:20)+Math.sin(x/W*7.1-y0/H*2.4)*(tall?3:7),gaps);
        ctx.beginPath();
        for(let x=-12;x<=W+12;x+=step){
          const y=path(x);
          if(x<0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
        }
        const warm=i%5===0;
        ctx.strokeStyle=warm?"#f0a29a":"#a896ce";ctx.lineWidth=(warm?1.9:1.05)*(tall?.85:1);ctx.globalAlpha=warm?.95:.8;ctx.stroke();
      }
      ctx.globalAlpha=1;
      const almond=outline(eyeGap),hollow=new Path2D(almond);
      const depth=ctx.createLinearGradient(0,main.y-main.b,0,main.y+main.b);depth.addColorStop(0,"#0a0515");depth.addColorStop(.5,"#1d1233");depth.addColorStop(1,"#3a2348");
      ctx.fillStyle=depth;ctx.fill(hollow);ctx.strokeStyle="#f5b6a0";ctx.lineWidth=tall?2:2.8;ctx.stroke(hollow);
      const radius=main.b*1.0,bx=main.x+eye.x*main.w*.20,by=main.y+eye.y*main.b*.12-main.b*.02;
      if(ball.current){ball.current.style.width=ball.current.style.height=`${radius*2}px`;ball.current.style.transform=`translate(${bx-radius}px,${by-radius}px)`;}
      if(socket.current)socket.current.style.clipPath=open>.02?`path("${almond}")`:"inset(50%)";
      if(look.current){look.current.style.width=look.current.style.height=`${radius*1.7}px`;look.current.style.transform=`translate(${bx-radius*.85}px,${by-radius*.85}px)`;}

      small.forEach((e,i)=>{
        const gap=smallGaps[i],path=new Path2D(outline(gap,2)),r=e.w*.47,x=e.x+eye.x*e.w*.24,y=e.y+eye.y*e.w*.09,image=images[i];
        ctx.save();ctx.fillStyle="#120a22";ctx.fill(path);ctx.clip(path);
        ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle="#7f70a6";ctx.fill();
        ctx.beginPath();ctx.arc(x,y,r*.86,0,Math.PI*2);ctx.clip();
        if(image.complete&&image.naturalWidth){const k=r*1.9/Math.min(image.naturalWidth,image.naturalHeight);ctx.globalAlpha=.55+.45*grow[i];ctx.drawImage(image,x-image.naturalWidth*k/2,y-image.naturalHeight*k/2,image.naturalWidth*k,image.naturalHeight*k);ctx.globalAlpha=1;}
        const shade=ctx.createRadialGradient(x-r*.2,y-r*.25,r*.1,x,y,r*.9);shade.addColorStop(0,"#fff2");shade.addColorStop(.6,"#0000");shade.addColorStop(1,"#0a0418c0");ctx.fillStyle=shade;ctx.fillRect(x-r,y-r,r*2,r*2);
        ctx.restore();
        ctx.strokeStyle=i===current?"#ffd0b0":"#c9a6c8";ctx.lineWidth=1.3+1.7*grow[i];ctx.stroke(path);
        const button=eyes.current[i];
        if(button){const w=Math.max(e.w*2.1,tall?74:96);button.style.width=`${w}px`;button.style.height=`${e.w*.9+(tall?40:48)}px`;button.style.transform=`translate(${e.x-w/2}px,${e.y-e.w*.52}px)`;}
      });
      wakeBall.current?.();
    };
    const step=(now:number)=>{
      frame=0;if(!alive)return;
      const dt=last?Math.min(60,now-last):16;last=now;let busy=false;
      const follow=still?1:1-Math.exp(-dt/110);
      for(const k of ["x","y"] as const){const d=aim[k]-eye[k];if(Math.abs(d)>.0015){eye[k]+=d*follow;busy=true;}}
      if(opening){openedAt||=now;const t=(now-openedAt-180)/900;lids=ease(t);if(t>=1)opening=false;else busy=true;}
      if(blink){
        const t=(now-blinkFrom)/(blink===2?520:300),shut=blink===2?.36:.38;
        lids=t<shut?1-ease(t/shut):ease((t-shut-.08)/(1-shut-.08));
        if(pending>=0&&t>=shut){current=pending;pending=-1;setActive(current);}
        if(t>=1){lids=1;blink=0;}else busy=true;
      }
      grow.forEach((v,i)=>{const to=i===current?1:0,d=to-v;if(Math.abs(d)>.01){grow[i]+=d*follow;busy=true;}else grow[i]=to;});
      draw();
      if(busy)frame=requestAnimationFrame(step);else last=0;
    };
    const wake=()=>{if(alive&&!frame)frame=requestAnimationFrame(step);};
    const rest=()=>{
      clearTimeout(nap);if(still)return;
      nap=setTimeout(()=>{
        if(!document.hidden&&!blink&&!opening){blink=1;blinkFrom=performance.now();if(touch){aim.x=Math.random()*1.5-.75;aim.y=Math.random()*1.1-.3;}wake();}
        rest();
      },4200+Math.random()*4200);
    };
    choose.current=i=>{
      if(i===current&&pending<0)return;
      const e=layout().small[i],m=layout().main;aim.x=clamp((e.x-m.x)/(W*.5),-1,1);aim.y=.8;
      clearTimeout(recentre);recentre=setTimeout(()=>{aim.x=0;aim.y=0;wake();},still?0:900);
      if(still){current=i;setActive(i);wake();return;}
      pending=i;blink=2;blinkFrom=performance.now();wake();rest();
    };
    const watch=(event:PointerEvent)=>{
      const b=root.getBoundingClientRect(),m=layout().main;
      aim.x=clamp((event.clientX-b.left-m.x)/(W*.5),-1,1);aim.y=clamp((event.clientY-b.top-m.y)/(H*.5),-1,1);if(event.type==="pointermove"&&event.pointerType==="mouse")clearTimeout(recentre);wake();
    };
    const size=()=>{W=root.clientWidth;H=root.clientHeight;dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);wake();};
    const observer=new ResizeObserver(size);observer.observe(root);
    if(copy.current)observer.observe(copy.current);
    root.addEventListener("pointermove",watch);root.addEventListener("pointerdown",watch);
    void document.fonts.ready.then(()=>wake());
    rest();
    return ()=>{alive=false;cancelAnimationFrame(frame);clearTimeout(nap);clearTimeout(recentre);observer.disconnect();root.removeEventListener("pointermove",watch);root.removeEventListener("pointerdown",watch);};
  },[works,archive]);

  const root=useStage(s,active,({first,lines,chars,from})=>{
    const at=first?.75:.05;
    chars(".copy h2",at,{duration:.9});lines(".copy p",at+.2);from(".copy time",{autoAlpha:0,x:-12},at+.15);
    if(first){chars(".stage h1",.4);from(".eye",{autoAlpha:0,duration:.8,stagger:.1,clearProps:"opacity,visibility"},.9);}
  },{".copy>div":"leave"});
  return <section ref={root} className={s.world}>
    <div className={s.stage} ref={stage}>
      <canvas ref={field} className={s.field} aria-hidden="true"/>
      <div className={s.socket} ref={socket} aria-hidden="true"><div className={s.ball} ref={ball}><Eyeball src={archive[item.photo].src} gaze={gaze} onReady={wire}/></div></div>
      <h1 className={wide.className} ref={title}>{say("Creative currents")}</h1>
      <article className={s.copy} ref={copy} aria-live="polite"><div key={active}><h2 className={wide.className}>{item.name}</h2><time>{item.date}</time><p>{item.text}</p></div></article>
      <button className={s.look} ref={look} onClick={()=>{setLarge(true);dialog.current?.showModal();}} aria-label={`See the whole photo: ${archive[item.photo].caption}`}/>
      <nav aria-label="Creative work">{works.map((work,i)=><button key={work.name} ref={node=>{eyes.current[i]=node;}} className={s.eye} aria-pressed={i===active} onClick={()=>choose.current(i)}>{work.name}</button>)}</nav>
    </div>
    <Sheet dialog={dialog} label="Photograph" className={s.photo} onClose={()=>setLarge(false)}>{large&&<Shot id={item.photo} sizes="92vw" eager/>}</Sheet>
    <Credits photos={works.map(w=>w.photo)} facts={["arts","sunrise"]} notes={["Line field and eye: original, drawn live. Studio reflection: Poly Haven, CC0."]}/>
  </section>;
}
