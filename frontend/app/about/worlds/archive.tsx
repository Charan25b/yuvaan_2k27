import {useMemo} from "react";
import Image from "next/image";
import {useItems} from "@/components/content/ContentProvider";
import {ARCHIVE_LIST,type ArchiveId,type ArchivePhoto} from "@/lib/data/aboutPhotos";
export type {ArchiveId} from "@/lib/data/aboutPhotos";

export function usePhotos(){
  const items=useItems("aboutPhotos",ARCHIVE_LIST);
  return useMemo(()=>Object.fromEntries(items.map(item=>[item.id,item])) as Record<ArchiveId,ArchivePhoto>,[items]);
}
export function Shot({id,className,caption=true,sizes="(max-width: 800px) 92vw, 45vw",eager,position}:{id:ArchiveId;className?:string;caption?:boolean;sizes?:string;eager?:boolean;position?:string}){
  const photo=usePhotos()[id];
  return <figure className={className}>
    <Image src={photo.src} alt={photo.caption} width={photo.width} height={photo.height} sizes={sizes} loading={eager?"eager":"lazy"} style={position?{objectPosition:position}:undefined}/>
    {caption&&<figcaption><b>{photo.when}</b> {photo.caption}</figcaption>}
  </figure>;
}
export function photoCredit(photo:ArchivePhoto){
  return {label:`${photo.when}: ${photo.caption}`,credit:photo.credit||"IIITG annual report",href:photo.source};
}
