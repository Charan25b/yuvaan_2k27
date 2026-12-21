let supported:boolean|undefined;
export function readWebGLSupport():boolean|null {
  if(typeof document==="undefined")return null;
  if(supported!==undefined)return supported;
  try{
    const context=document.createElement("canvas").getContext("webgl2");
    supported=Boolean(context);
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }catch{supported=false;}
  return supported;
}
export const subscribeWebGL=()=>()=>{};
export const serverWebGL=()=>null;
