"use client";
import {useEffect,useRef,useState} from "react";
import {spectrum} from "../collection";
import {usePhotos,type ArchiveId} from "./archive";
import {Credits} from "./kit";
import s from "./prism.module.css";

const glass={apex:[.5,.1591],right:[.8073,.7101],entry:[.3386,.4491],exit:[.6573,.4411]};
const INTRO=2300;
const RISE=Math.tan(18.6*Math.PI/180);
const photos=spectrum.map(x=>x.photo as ArchiveId);
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const deg=Math.PI/180;

type Scene={open:number;hover:number;weights:number[];levels:number[];spread:number;reveal:number;time:number};

export default function PrismWorld(){
  const section=useRef<HTMLElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const letters=useRef<(HTMLButtonElement|null)[]>([]);
  const actions=useRef<{select:(i:number)=>void;hover:(i:number)=>void}|null>(null);
  const [opened,setOpened]=useState(-1);
  const archive=usePhotos();

  useEffect(()=>{
    const root=section.current,view=canvas.current,ctx=view?.getContext("2d");
    if(!root||!view||!ctx)return;
    const light=document.createElement("canvas"),lx=light.getContext("2d");
    const slide=document.createElement("canvas"),sx=slide.getContext("2d");
    const bloom=document.createElement("canvas"),bx=bloom.getContext("2d");
    if(!lx||!sx||!bx)return;
    const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene:Scene={open:-1,hover:-1,weights:[1,1,1,1,1,1],levels:[1,1,1,1,1,1],spread:0,reveal:0,time:still?INTRO:0};
    const images=new Map<string,HTMLImageElement>();
    const photoSrc=(i:number)=>archive[photos[i]].src;
    const load=(src:string)=>{let image=images.get(src);if(!image){image=new Image();image.src=src;image.onload=()=>wake();images.set(src,image);}return image;};
    const ready=(image:HTMLImageElement)=>image.complete&&image.naturalWidth>0;
    const prism=load("/about/kit/prism-glass.webp"),haze=load("/about/kit/haze.webp");
    let frame=0,last=0,W=0,H=0,dpr=1,alive=true;

    const layout=()=>{
      const tall=W<H*.95,w=tall?H:W,h=tall?W:H;
      const size=tall?Math.min(h*.98,w*.5):Math.min(h*.8,w*.52);
      const ox=(tall?w*.27:w*.335)-size/2,oy=(tall?h*.37:h*.40)-size*.4451;
      const at=([x,y]:number[])=>({x:ox+x*size,y:oy+y*size});
      const range=(tall?mix(36,41,scene.spread):mix(25,31,scene.spread))*deg;
      const from=(tall?mix(-6,-13,scene.spread):mix(1,-2,scene.spread))*deg;
      const exit=at(glass.exit),slit=size*.018,back=slit/range;
      const total=scene.weights.reduce((a,b)=>a+b,0);
      const edges=[from];scene.weights.forEach(v=>edges.push(edges[edges.length-1]+v/total*range));
      return {tall,w,h,size,ox,oy,entry:at(glass.entry),exit,apex:at(glass.apex),right:at(glass.right),origin:{x:exit.x-back*Math.cos(from+range/2),y:exit.y-back*Math.sin(from+range/2)},edges,slit};
    };
    type Layout=ReturnType<typeof layout>;
    const orient=(c:CanvasRenderingContext2D,l:Layout)=>c.setTransform(l.tall?0:dpr,l.tall?dpr:0,l.tall?dpr:0,l.tall?0:dpr,0,0);
    const toScreen=(l:Layout,x:number,y:number)=>l.tall?{x:y,y:x}:{x,y};

    const drawFan=(l:Layout)=>{
      const {origin:o,edges}=l,reach=Math.hypot(l.w,l.h)*1.1;
      lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation="source-over";lx.clearRect(0,0,light.width,light.height);
      if(scene.reveal<=0)return;
      orient(lx,l);lx.save();
      const dx=l.right.x-l.apex.x,dy=l.right.y-l.apex.y;
      lx.beginPath();lx.moveTo(l.apex.x-dx,l.apex.y-dy);lx.lineTo(l.right.x+dx*4,l.right.y+dy*4);lx.lineTo(l.w*3,l.right.y+dy*4);lx.lineTo(l.w*3,l.apex.y-dy);lx.closePath();lx.clip();
      const start=edges[0]-20*deg,turn=(a:number)=>(a-start)/(Math.PI*2);
      const cone=lx.createConicGradient(start,o.x,o.y);
      const tint=(i:number,a:number,k=1)=>`rgba(${spectrum[i].light.map(c=>Math.round(Math.min(255,c*scene.levels[i]*k))).join()},${a})`;
      const feather=1.1*deg;
      cone.addColorStop(0,tint(0,0));cone.addColorStop(turn(edges[0]-feather),tint(0,0));
      spectrum.forEach((_,i)=>{
        const a=edges[i],b=edges[i+1],soft=Math.min((b-a)*.34,1.6*deg);
        cone.addColorStop(turn(i?a+soft:a+feather*.4),tint(i,1,i?1:.86));cone.addColorStop(turn(i<5?b-soft:b-feather*.4),tint(i,1,i<5?1:.8));
      });
      cone.addColorStop(turn(edges[6]+feather),tint(5,0));cone.addColorStop(1,tint(5,0));
      lx.fillStyle=cone;lx.fillRect(o.x-10,o.y-reach,reach*2,reach*2);

      const open=scene.open,image=open>=0?images.get(photoSrc(open)):undefined;
      if(open>=0&&image&&ready(image)&&scene.spread>.02){
        const near=l.tall?l.size*.34:l.size*.42,endX=l.w,a=edges[open],b=edges[open+1];
        const corner=[[near,a],[near,b],[endX-o.x,a],[endX-o.x,b]].map(([d,t])=>toScreen(l,o.x+d,o.y+d*Math.tan(t)));
        const x0=Math.min(...corner.map(p=>p.x)),x1=Math.max(...corner.map(p=>p.x)),y0=Math.min(...corner.map(p=>p.y)),y1=Math.max(...corner.map(p=>p.y));
        const w=Math.max(2,Math.round(x1-x0)),h=Math.max(2,Math.round(y1-y0)),k=Math.max(w/image.naturalWidth,h/image.naturalHeight);
        slide.width=w;slide.height=h;
        sx.drawImage(image,(w-image.naturalWidth*k)/2,(h-image.naturalHeight*k)*.42,image.naturalWidth*k,image.naturalHeight*k);
        sx.globalCompositeOperation="saturation";sx.fillStyle="#808080";sx.fillRect(0,0,w,h);
        sx.globalCompositeOperation="lighter";sx.globalAlpha=.5;sx.drawImage(slide,0,0);sx.globalAlpha=1;
        sx.globalCompositeOperation="destination-in";
        const fade=l.tall?sx.createLinearGradient(0,0,0,h):sx.createLinearGradient(0,0,w,0),strength=ease(scene.spread);
        fade.addColorStop(0,"#0000");fade.addColorStop(.2,`rgba(0,0,0,${strength*.8})`);fade.addColorStop(.4,`rgba(0,0,0,${strength})`);
        sx.fillStyle=fade;sx.fillRect(0,0,w,h);
        sx.globalCompositeOperation="destination-over";sx.fillStyle="#fff";sx.fillRect(0,0,w,h);sx.globalCompositeOperation="source-over";
        lx.save();lx.beginPath();lx.moveTo(o.x,o.y);lx.lineTo(o.x+reach*Math.cos(a),o.y+reach*Math.sin(a));lx.lineTo(o.x+reach*Math.cos(b),o.y+reach*Math.sin(b));lx.closePath();lx.clip();
        lx.setTransform(dpr,0,0,dpr,0,0);lx.globalCompositeOperation="multiply";lx.drawImage(slide,x0,y0,w,h);lx.restore();
      }
      lx.globalCompositeOperation="destination-in";
      const far=Math.max(40,(l.w-o.x)*1.25*scene.reveal),fall=lx.createRadialGradient(o.x,o.y,0,o.x,o.y,far);
      fall.addColorStop(0,"#000");fall.addColorStop(.5,"rgba(0,0,0,.9)");fall.addColorStop(scene.reveal<1?.86:.99,"rgba(0,0,0,.66)");fall.addColorStop(1,scene.reveal<1?"#0000":"rgba(0,0,0,.64)");
      lx.fillStyle=fall;lx.fillRect(-l.w,-l.h,l.w*4,l.h*4);
      if(ready(haze))lx.drawImage(haze,0,-l.h*.1,l.w,l.h*1.2);
      lx.restore();
    };

    const ray=(x0:number,y0:number,x1:number,y1:number,width:number,alpha:number,fadeOut=false)=>{
      const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,`rgba(255,250,240,${alpha})`);g.addColorStop(1,`rgba(255,250,240,${fadeOut?0:alpha})`);
      ctx.strokeStyle=g;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();
    };
    const glow=(x:number,y:number,r:number,alpha:number)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,250,240,${alpha})`);g.addColorStop(.25,`rgba(255,248,236,${alpha*.3})`);g.addColorStop(1,"rgba(255,248,236,0)");ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);};

    const draw=()=>{
      const l=layout(),t=scene.time,{entry:e,exit:x}=l,unit=l.size/600;
      ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;ctx.fillStyle="#000";ctx.fillRect(0,0,view.width,view.height);
      orient(ctx,l);
      const beam=ease(t/650),inside=ease((t-600)/300);
      scene.reveal=ease((t-850)/1250);
      if(ready(prism)){ctx.globalAlpha=mix(.5,1,ease((t-450)/500));ctx.drawImage(prism,l.ox,l.oy,l.size,l.size);ctx.globalAlpha=1;}
      ctx.globalCompositeOperation="lighter";
      const sx0=-30,sy0=e.y+(e.x-sx0)*RISE,bx1=mix(sx0,e.x,beam),by1=mix(sy0,e.y,beam);
      ([[30,.035],[16,.07],[8,.22],[4,.75],[1.8,1]] as const).forEach(([w,a])=>ray(sx0,sy0,bx1,by1,w*unit,a));
      if(inside>0){
        ([[10,.05],[3,.13]] as const).forEach(([w,a])=>ray(e.x,e.y,e.x-l.size*.09*inside,e.y-l.size*.45*inside,w*unit,a,true));
        glow(e.x,e.y,38*unit,.8*inside);
        const hx=mix(e.x,x.x,inside),hy=mix(e.y,x.y,inside),half=l.slit/2*inside,thin=1.3*unit;
        const shape=()=>{ctx.beginPath();ctx.moveTo(e.x,e.y-thin);ctx.lineTo(hx,hy-half);ctx.lineTo(hx+half*.55,hy+half);ctx.lineTo(e.x,e.y+thin);ctx.closePath();};
        const split=ctx.createLinearGradient(0,x.y-l.slit/2,0,x.y+l.slit/2);
        spectrum.forEach((c,i)=>split.addColorStop((i+.5)/6,`rgba(${c.light.join()},.85)`));
        ctx.globalAlpha=.85;ctx.fillStyle=split;shape();ctx.fill();
        const white=ctx.createLinearGradient(e.x,0,x.x,0);white.addColorStop(0,"rgba(255,250,240,.95)");white.addColorStop(.45,"rgba(255,250,240,.5)");white.addColorStop(1,"rgba(255,250,240,.08)");
        ctx.fillStyle=white;shape();ctx.fill();ctx.globalAlpha=1;
      }
      drawFan(l);
      if(scene.reveal>0){
        ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(light,0,0);
        bx.clearRect(0,0,bloom.width,bloom.height);bx.drawImage(light,0,0,bloom.width,bloom.height);
        ctx.globalAlpha=.24;ctx.imageSmoothingQuality="high";ctx.drawImage(bloom,0,0,view.width,view.height);ctx.globalAlpha=1;
        orient(ctx,l);glow(x.x,x.y,30*unit,.55*scene.reveal);
      }
      const lineX=l.tall?l.w-152:l.w-Math.min(150,l.w*.1);
      letters.current.forEach((button,i)=>{
        if(!button)return;
        const a=l.edges[i],b=l.edges[i+1],d=lineX-l.origin.x,p=toScreen(l,lineX,l.origin.y+d*Math.tan((a+b)/2)),band=d*(Math.tan(b)-Math.tan(a));
        const tall=l.tall?48:Math.max(24,band),wide=l.tall?Math.max(24,Math.min(72,band)):64;
        button.style.width=`${wide}px`;button.style.height=`${tall}px`;button.style.fontSize=`${Math.min(l.tall?34:54,band*.72)}px`;
        button.style.transform=`translate(${p.x-wide/2}px,${p.y-tall/2}px)`;
      });
      root.dataset.ready=String(t>=INTRO-250);
    };

    const step=(now:number)=>{
      frame=0;if(!alive)return;
      const dt=last?now-last:16;last=now;
      let busy=false;
      if(scene.time<INTRO){scene.time=Math.min(INTRO,scene.time+dt);busy=true;}
      const k=still?1:1-Math.exp(-dt/85);
      const go=(value:number,target:number)=>{const next=mix(value,target,k);if(Math.abs(next-target)<.002)return target;busy=true;return next;};
      scene.weights=scene.weights.map((v,i)=>go(v,scene.open<0?1:i===scene.open?6:.85));
      scene.levels=scene.levels.map((v,i)=>go(v,scene.open>=0?(i===scene.open?1:i===scene.hover?.8:.42):scene.hover>=0&&i!==scene.hover?.6:1));
      scene.spread=go(scene.spread,scene.open<0?0:1);
      draw();
      if(busy)frame=requestAnimationFrame(step);else last=0;
    };
    const wake=()=>{if(alive&&!frame)frame=requestAnimationFrame(step);};
    const resize=()=>{
      W=root.clientWidth;H=root.clientHeight;dpr=Math.min(2,devicePixelRatio||1);
      for(const c of [view,light]){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);}
      bloom.width=Math.max(8,Math.round(W/28));bloom.height=Math.max(8,Math.round(H/28));wake();
    };
    const bandAt=(clientX:number,clientY:number)=>{
      const box=root.getBoundingClientRect(),l=layout(),px=clientX-box.left,py=clientY-box.top;
      const x=l.tall?py:px,y=l.tall?px:py;if(x<l.exit.x+8)return -1;
      const a=Math.atan2(y-l.origin.y,x-l.origin.x);return l.edges.findIndex((edge,i)=>i<6&&a>=edge&&a<l.edges[i+1]);
    };
    const select=(i:number)=>{scene.time=INTRO;scene.open=scene.open===i?-1:i;if(scene.open>=0)load(photoSrc(scene.open));setOpened(scene.open);wake();};
    const hover=(i:number)=>{if(i===scene.hover)return;scene.hover=i;root.dataset.over=String(i>=0);wake();};
    actions.current={select,hover};
    const onClick=(event:MouseEvent)=>{
      if(event.target!==view)return;
      const early=scene.time<INTRO,i=bandAt(event.clientX,event.clientY);
      if(i>=0&&scene.reveal>.5)select(i);
      else if(early){scene.time=INTRO;wake();}
      else if(scene.open>=0)select(scene.open);
    };
    const onMove=(event:PointerEvent)=>{if(event.pointerType==="mouse")hover(event.target===view?bandAt(event.clientX,event.clientY):scene.hover);};
    const observer=new ResizeObserver(resize);observer.observe(root);
    root.addEventListener("click",onClick);root.addEventListener("pointermove",onMove);
    return ()=>{alive=false;cancelAnimationFrame(frame);observer.disconnect();root.removeEventListener("click",onClick);root.removeEventListener("pointermove",onMove);actions.current=null;};
  },[archive]);

  return <section ref={section} className={s.world}>
    <h1 className={s.srOnly}>Yuvaan</h1>
    <canvas ref={canvas} aria-hidden="true"/>
    {spectrum.map((item,i)=><button key={i} ref={node=>{letters.current[i]=node;}} className={s.letter} aria-pressed={opened===i} aria-label={`${item.letter}. Photo: ${archive[photos[i]].caption}`}
      onClick={()=>actions.current?.select(i)} onPointerEnter={()=>actions.current?.hover(i)} onFocus={()=>actions.current?.hover(i)} onBlur={()=>actions.current?.hover(-1)}>{item.letter}</button>)}
    <Credits photos={photos} notes={["Glass prism: original ray-traced render."]}/>
  </section>;
}
