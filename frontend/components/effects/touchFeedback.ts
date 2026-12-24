"use client";
import {useEffect,type RefObject} from "react";
import gsap from "gsap";

export const calm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;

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
