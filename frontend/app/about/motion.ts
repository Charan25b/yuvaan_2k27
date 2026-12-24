"use client";
import {useEffect,useRef,type RefObject} from "react";
import gsap from "gsap";
import {useGSAP} from "@gsap/react";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {SplitText} from "gsap/SplitText";
import {ScrambleTextPlugin} from "gsap/ScrambleTextPlugin";

gsap.registerPlugin(useGSAP,ScrollTrigger,SplitText,ScrambleTextPlugin);
gsap.defaults({ease:"expo.out",duration:.8});

type Styles=Readonly<Record<string,string>>;
const done="transform,opacity,visibility,clipPath,willChange,transition";
export const calm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;

export type Stage={
  q:(selector:string)=>HTMLElement[];
  tl:gsap.core.Timeline;
  first:boolean;
  dir:number;
  lines:(selector:string,at?:gsap.Position,vars?:gsap.TweenVars)=>void;
  chars:(selector:string,at?:gsap.Position,vars?:gsap.TweenVars)=>void;
  wipe:(selector:string,at?:gsap.Position,vars?:gsap.TweenVars&{from?:"left"|"right"|"top"|"bottom"})=>void;
  from:(selector:string,vars:gsap.TweenVars,at?:gsap.Position)=>void;
};
const edges={left:"inset(0% 100% 0% 0%)",right:"inset(0% 0% 0% 100%)",top:"inset(0% 0% 100% 0%)",bottom:"inset(100% 0% 0% 0%)"};

type Exit="under"|"leave"|"fling";
type Ghost={node:HTMLElement;index:number;selector:string;box:[number,number,number,number]};

export function useStage(styles:Styles,state:number|string,play:(stage:Stage)=>void,exits:Record<string,Exit>={}){
  const root=useRef<HTMLElement>(null);
  const shown=useRef<number|string|null>(null);
  const ghosts=useRef<Ghost[]>([]);
  useGSAP(()=>{
    const node=root.current;if(!node)return;
    const first=shown.current===null||shown.current===state;
    const dir=typeof state==="number"&&typeof shown.current==="number"&&state<shown.current?-1:1;
    shown.current=state;
    if(calm())return;
    const q=(selector:string)=>Array.from(node.querySelectorAll<HTMLElement>(selector.replace(/\.([a-z]\w*)/gi,(_,name:string)=>`.${CSS.escape(styles[name]??name)}`))).filter(item=>!item.closest("[data-ghost]"));
    const remember=()=>{
      ghosts.current=Object.keys(exits).flatMap(selector=>q(selector).map((item,index)=>{
        const copy=item.cloneNode(true) as HTMLElement;
        copy.dataset.ghost="";copy.setAttribute("aria-hidden","true");copy.inert=true;
        copy.querySelectorAll("iframe,[id]").forEach(inner=>{if(inner.tagName==="IFRAME")inner.remove();else inner.removeAttribute("id");});
        return {node:copy,index,selector,box:[item.offsetLeft,item.offsetTop,item.offsetWidth,item.offsetHeight]};
      }));
    };
    const old=ghosts.current;
    remember();
    const tl=gsap.timeline({delay:first?.3:0,onComplete:remember});
    if(!first)old.forEach(({node:copy,index,selector,box:[left,top,width,height]})=>{
      const next=q(selector)[index];if(!next?.parentElement||!width)return;
      Object.assign(copy.style,{position:"absolute",left:`${left}px`,top:`${top}px`,width:`${width}px`,height:`${height}px`,right:"auto",bottom:"auto",margin:"0",animation:"none",transition:"none",pointerEvents:"none"});
      next.parentElement.insertBefore(copy,next);
      const end={onComplete:()=>copy.remove(),onInterrupt:()=>copy.remove()};
      const kind=exits[selector];
      if(kind==="under")gsap.timeline(end).to(copy,{xPercent:-5*dir,duration:.95,ease:"power3.inOut"},0).to(copy,{autoAlpha:0,duration:.3,ease:"none"},.65);
      else if(kind==="leave")gsap.to(copy,{y:-16,autoAlpha:0,duration:.26,ease:"power2.in",...end});
      else gsap.to(copy,{xPercent:-34*dir,y:30,rotation:-8*dir,autoAlpha:0,duration:.5,ease:"power2.in",...end});
    });
    const from=(selector:string,vars:gsap.TweenVars,at:gsap.Position=0)=>{
      const targets=q(selector);if(!targets.length)return;
      targets.forEach(item=>{item.style.transition="none";});
      tl.from(targets,{clearProps:done,...vars},at);
    };
    const split=(kind:"lines"|"chars",selector:string,at:gsap.Position,vars:gsap.TweenVars)=>{
      q(selector).forEach((target,i)=>{
        const text=SplitText.create(target,{type:kind==="chars"?"words,chars":"lines",mask:kind,aria:kind==="chars"?"auto":"none"});
        tl.from(text[kind],{yPercent:112,duration:kind==="chars"?.75:.85,stagger:kind==="chars"?.018:.06,...vars,onComplete:()=>{text.revert();}},typeof at==="number"?at+i*.06:at);
      });
    };
    play({q,tl,first,dir,from,
      lines:(selector,at=0,vars={})=>split("lines",selector,at,vars),
      chars:(selector,at=0,vars={})=>split("chars",selector,at,vars),
      wipe:(selector,at=0,{from:edge="left",...vars}={})=>{
        const targets=q(selector);if(!targets.length)return;
        targets.forEach(item=>{item.style.transition="none";});
        tl.fromTo(targets,{clipPath:edges[edge]},{clipPath:"inset(0% 0% 0% 0%)",duration:.9,clearProps:done,...vars},at);
      },
    });
    const observer=new ResizeObserver(()=>{if(!tl.isActive())remember();});observer.observe(node);
    return ()=>{observer.disconnect();node.querySelectorAll("[data-ghost]").forEach(copy=>copy.remove());};
  },{scope:root,dependencies:[state],revertOnUpdate:true});

  useGSAP(()=>{
    const node=root.current;if(!node||calm())return;
    let context:gsap.Context|null=null;
    const arrange=()=>{
      context?.revert();
      if(node.scrollHeight<=node.clientHeight+4)return;
      context=gsap.context(()=>{
        const view=node.getBoundingClientRect();
        node.querySelectorAll<HTMLElement>("[data-rise]").forEach(item=>{
          const pieces=item.dataset.rise==="each"?Array.from(item.children):[item];
          if(item.getBoundingClientRect().top<view.bottom-20)return;
          gsap.from(pieces,{y:46,autoAlpha:0,duration:.9,stagger:.07,clearProps:done,scrollTrigger:{trigger:item,scroller:node,start:"top 94%",once:true}});
        });
        node.querySelectorAll<HTMLElement>("[data-drift]").forEach(item=>{
          gsap.fromTo(item,{yPercent:0},{yPercent:Number(item.dataset.drift),ease:"none",scrollTrigger:{trigger:item,scroller:node,start:"top top",end:"bottom top",scrub:.35}});
        });
      },node);
    };
    const wait=gsap.delayedCall(.05,arrange);
    let width=node.clientWidth;
    const observer=new ResizeObserver(()=>{if(node.clientWidth!==width){width=node.clientWidth;arrange();}else ScrollTrigger.refresh();});
    observer.observe(node);
    return ()=>{wait.kill();observer.disconnect();context?.revert();};
  },{scope:root});
  return root;
}

export function usePointerDrift(root:RefObject<HTMLElement|null>,move:(x:number,y:number)=>void){
  const callback=useRef(move);
  useEffect(()=>{callback.current=move;},[move]);
  useEffect(()=>{
    const node=root.current;if(!node||calm()||!matchMedia("(pointer: fine)").matches)return;
    const place={x:0,y:0};
    const update=()=>callback.current(place.x,place.y);
    const x=gsap.quickTo(place,"x",{duration:.7,ease:"power3",onUpdate:update}),y=gsap.quickTo(place,"y",{duration:.7,ease:"power3",onUpdate:update});
    const listen=(event:PointerEvent)=>{const b=node.getBoundingClientRect();x((event.clientX-b.left)/b.width-.5);y((event.clientY-b.top)/b.height-.5);};
    node.addEventListener("pointermove",listen);
    return ()=>{node.removeEventListener("pointermove",listen);x.tween.kill();y.tween.kill();};
  },[root]);
}

export function useTouchFeedback(root:RefObject<HTMLElement|null>){
  useEffect(()=>{
    const node=root.current;if(!node)return;
    const states=new Map<HTMLElement,{value:number}>();
    const go=(item:HTMLElement,value:number,duration:number)=>{
      if(calm())return;
      let state=states.get(item);if(!state){state={value:1};states.set(item,state);}
      const current=state;
      gsap.to(current,{value,duration,ease:"power3.out",overwrite:true,
        onUpdate:()=>{item.style.scale=String(current.value);},
        onComplete:()=>{if(value===1){item.style.removeProperty("scale");states.delete(item);}}});
    };
    const find=(target:EventTarget|null)=>{
      const item=target instanceof Element?target.closest<HTMLElement>("button,a"):null;
      return item&&!item.matches(":disabled,[data-steady]")?item:null;
    };
    const lift=(item:HTMLElement)=>{const size=Math.max(item.offsetWidth,item.offsetHeight);return 1+Math.min(.05,5/Math.max(1,size));};
    let held:HTMLElement|null=null;
    const over=(event:PointerEvent)=>{const item=find(event.target);if(event.pointerType==="mouse"&&item&&!item.contains(event.relatedTarget as Node|null))go(item,lift(item),.35);};
    const out=(event:PointerEvent)=>{const item=find(event.target);if(event.pointerType==="mouse"&&item&&!item.contains(event.relatedTarget as Node|null)&&item!==held)go(item,1,.45);};
    const down=(event:PointerEvent)=>{held=find(event.target);if(held)go(held,1-(lift(held)-1)*1.4,.14);};
    const up=(event:PointerEvent)=>{if(!held)return;const item=held;held=null;go(item,event.pointerType==="mouse"&&item.matches(":hover")?lift(item):1,.5);};
    node.addEventListener("pointerover",over);node.addEventListener("pointerout",out);node.addEventListener("pointerdown",down);
    window.addEventListener("pointerup",up);window.addEventListener("pointercancel",up);
    return ()=>{
      node.removeEventListener("pointerover",over);node.removeEventListener("pointerout",out);node.removeEventListener("pointerdown",down);
      window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",up);
      states.forEach(state=>gsap.killTweensOf(state));
    };
  },[root]);
}

export {gsap,useGSAP};
