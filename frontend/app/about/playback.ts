import type {Album,Format,Point} from "./collection";

export const PLAYBACK_MS=3700;
export const RETURN_MS=2200;
export const devicePoints:Partial<Record<Format,Point>>={
  record:[4.02,1.54,-1.25],
  cassette:[.77,1.025,-2.22],
  cd:[2.23,1.2,-2.33],
};
export function playerPoint(album:Album):Point{
  return devicePoints[album.format]??album.position;
}
export const smooth=(v:number)=>{
  const t=Math.min(1,Math.max(0,v));
  return t*t*(3-2*t);
};
