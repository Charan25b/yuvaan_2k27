import type {Album,Format,Point} from "./collection";

export const RETURN_MS=2400;
export const REVEAL_MS=850;
const loaded:Format[]=["record","cassette","cd"];
export const isLoaded=(format:Format)=>loaded.includes(format);
export const playbackMs=(format:Format)=>isLoaded(format)?4500:3700;
export const devicePoints:Partial<Record<Format,Point>>={
  record:[4.02,1.54,-1.25],
  cassette:[.77,1.025,-2.22],
  cd:[2.23,1.2,-2.33],
};
export function playerPoint(album:Album):Point{
  return devicePoints[album.format]??album.position;
}
const clamp=(v:number)=>Math.min(1,Math.max(0,v));
export const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
export const glide=(v:number)=>{const t=clamp(v);return t*t*t*(t*(t*6-15)+10);};
export const between=(t:number,from:number,to:number)=>glide((t-from)/(to-from));
export const land=(t:number,from:number,to:number)=>{const v=clamp((t-from)/(to-from));return 1-Math.pow(1-v,3);};
export const press=(t:number,from:number,to:number)=>{const v=clamp((t-from)/(to-from));return v*v*v;};
export const pulse=(t:number,from:number,to:number)=>Math.sin(Math.PI*clamp((t-from)/(to-from)));
export function spin(t:number,from:number,ramp:number,speed:number){
  const x=Math.max(0,t-from);
  return speed*(x<ramp?x*x/(2*ramp):x-ramp/2);
}
export const recordSpin=(t:number)=>spin(t,2.6,.9,3.49);
export const discSpin=(t:number)=>spin(t,3.05,1.1,22);
export const doorAngle=(t:number)=>.62*between(t,.75,1.3)*(1-between(t,2.45,2.82))-.012*pulse(t,2.82,2.96);
export const trayOut=(t:number)=>.25*between(t,.7,1.4)*(1-between(t,2.45,3.05));
