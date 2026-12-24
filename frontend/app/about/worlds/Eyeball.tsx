"use client";
import {Suspense,useEffect,useMemo,useRef,useSyncExternalStore,type RefObject} from "react";
import {Canvas,useFrame,useThree} from "@react-three/fiber";
import {Environment,useTexture} from "@react-three/drei";
import * as THREE from "three";
import {readWebGLSupport,serverWebGL,subscribeWebGL} from "../webgl";

export type Gaze={x:number;y:number};
export type Wire=(wake:()=>void)=>()=>void;

const vertexShader=`varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const fragmentShader=`
uniform sampler2D art;uniform float aspect;uniform vec3 gaze;varying vec3 vN;
float band(float v,float a,float b,float s){return smoothstep(a-s,a+s,v)*(1.-smoothstep(b-s,b+s,v));}
void main(){
  vec3 n=normalize(vN),g=normalize(gaze),r=normalize(cross(vec3(0.,1.,0.),g)),u=cross(g,r);
  float a=acos(clamp(dot(n,g),-1.,1.));
  float px=fwidth(a);
  vec2 p=vec2(dot(n,r),dot(n,u))/sin(.86);
  p*=.80+.20*dot(p,p);
  vec2 uv=aspect>1.?vec2(p.x/aspect,p.y):vec2(p.x,p.y*aspect);
  vec3 c=texture2D(art,uv*.5+.5).rgb;
  c=pow(c,vec3(.80))*(1.10-.55*smoothstep(.45,.86,a));
  float lens=1.-smoothstep(.86-px,.86+px,a);
  float ring=band(a,.86,1.22,px),line=smoothstep(.30,.30+px*26.,abs(fract((a-.86)*24.)-.5)*1.0);
  vec3 iris=mix(vec3(.075,.035,.14),mix(vec3(.80,.30,.32),vec3(.42,.32,.66),step(.5,fract((a-.86)*12.))),1.-line);
  float limbus=band(a,.845,.885,px*1.5);
  vec3 col=mix(iris,c,lens);col=mix(col,vec3(.012,.006,.03),limbus);
  vec2 h=n.xy-vec2(-.33,.42);h=mat2(.94,.34,-.34,.94)*h;
  float win=(1.-smoothstep(.085,.10,abs(h.x)))*(1.-smoothstep(.115,.13,abs(h.y)))*step(.012,abs(h.x));
  col+=win*vec3(.62,.58,.66);
  gl_FragColor=vec4(col,max(lens,ring*.94));
  #include <colorspace_fragment>
}`;

function Ball({src,gaze,onReady}:{src:string;gaze:RefObject<Gaze>;onReady:Wire}){
  const texture=useTexture(src);
  const lens=useRef<THREE.ShaderMaterial>(null);
  const invalidate=useThree(state=>state.invalidate);
  const map=useMemo(()=>{const copy=texture.clone();copy.colorSpace=THREE.SRGBColorSpace;copy.needsUpdate=true;return copy;},[texture]);
  const uniforms=useMemo(()=>({art:{value:map},aspect:{value:1},gaze:{value:new THREE.Vector3(0,0,1)}}),[map]);
  useEffect(()=>{invalidate();return onReady(invalidate);},[onReady,invalidate,uniforms]);
  useEffect(()=>()=>map.dispose(),[map]);
  useFrame(()=>{
    const u=lens.current?.uniforms;if(!u)return;
    const image=map.image as {width:number;height:number};
    u.aspect.value=image.width/image.height;
    u.gaze.value.set(gaze.current.x*.62,-gaze.current.y*.28,1);
  });
  return <>
    <mesh><sphereGeometry args={[1,96,72]}/><meshStandardMaterial color="#cfc8da" metalness={1} roughness={.12}/></mesh>
    <mesh scale={1.004} key={map.uuid}><sphereGeometry args={[1,96,72]}/><shaderMaterial ref={lens} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} transparent/></mesh>
  </>;
}
export default function Eyeball({src,gaze,onReady}:{src:string;gaze:RefObject<Gaze>;onReady:Wire}){
  const supported=useSyncExternalStore(subscribeWebGL,readWebGLSupport,serverWebGL);
  if(!supported)return <span style={{position:"absolute",inset:0,borderRadius:"50%",background:`radial-gradient(circle,#0000 52%,#1b1230 54%,#8f83ad 70%,#2b2041),url(${src}) center/cover`}}/>;
  return <Canvas dpr={[1,2]} orthographic camera={{position:[0,0,4],zoom:1}} frameloop="demand" gl={{alpha:true,antialias:true}} onCreated={({gl})=>{gl.toneMapping=THREE.NoToneMapping;}} style={{pointerEvents:"none"}}>
    <Fit/>
    <Suspense fallback={null}>
      <Environment files="/about/materials/studio_small_03_1k.hdr" environmentIntensity={.85}/>
      <Ball src={src} gaze={gaze} onReady={onReady}/>
    </Suspense>
  </Canvas>;
}
function Fit(){
  const size=useThree(state=>state.size),get=useThree(state=>state.get);
  useEffect(()=>{
    const {camera,invalidate}=get();
    if(camera instanceof THREE.OrthographicCamera){camera.zoom=Math.min(size.width,size.height)/2/1.01;camera.updateProjectionMatrix();invalidate();}
  },[get,size]);
  return null;
}
