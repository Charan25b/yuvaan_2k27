import Image from "next/image";
import {sources} from "./evidence";

type Photo={file:string;width:number;height:number;year:string;caption:string;source?:string;credit?:string;date?:string};
export const archive = {
  earlyStage: {file:"2016-stage",width:400,height:270,year:"2016",caption:"People on the Yuvaan festival stage",source:sources.early},
  yearbook: {file:"2017-yearbook",width:1016,height:675,year:"2017",caption:"Release of IIITG’s first yearbook, Genesis",source:"https://www.iiitg.ac.in/uploads/uploads/ar_16_17.pdf#page=34"},
  regionalDance: {file:"2023-regional-dance",width:614,height:409,year:"2023",caption:"Cultural dance performance at Sunrise",source:"https://www.iiitg.ac.in/uploads/2024/01/10/552344cbf971fdb07afc1dca74682200.pdf#page=70"},
  award: {file:"2023-award",width:304,height:202,year:"2023",caption:"Presentation on the Yuvaan stage",source:"https://www.iiitg.ac.in/uploads/2024/01/10/552344cbf971fdb07afc1dca74682200.pdf#page=71"},
  night: {file:"2023-night-stage",width:304,height:203,year:"2023",caption:"Live band on the illuminated Sunrise stage",source:"https://www.iiitg.ac.in/uploads/2024/01/10/552344cbf971fdb07afc1dca74682200.pdf#page=71"},
  group: {file:"2023-student-group",width:601,height:320,year:"2023",caption:"Group photograph taken on the Yuvaan stage",source:"https://www.iiitg.ac.in/uploads/2024/01/10/552344cbf971fdb07afc1dca74682200.pdf#page=71"},
  day1Banner: {"file": "2025-day1-banner", "width": 1500, "height": 843, "year": "2025", "date": "2025-03-01", "caption": "Stage banner for Yuvaan 2025", "credit": "Yuvaan media archive"},
  day1RedStage: {"file": "2025-day1-red-stage", "width": 1500, "height": 843, "year": "2025", "date": "2025-03-01", "caption": "Band silhouetted against red stage lighting", "credit": "Yuvaan media archive"},
  day1CreativeWork: {"file": "2025-day1-creative-work", "width": 1500, "height": 843, "year": "2025", "date": "2025-03-01", "caption": "Participants working together on a drawing", "credit": "Yuvaan media archive"},
  day1Guitar: {"file": "2025-day1-guitar", "width": 1500, "height": 843, "year": "2025", "date": "2025-03-01", "caption": "Performer playing acoustic guitar on stage", "credit": "Yuvaan media archive"},
  day1Keys: {"file": "2025-day1-keys", "width": 1500, "height": 843, "year": "2025", "date": "2025-03-01", "caption": "Keyboard performance on stage", "credit": "Yuvaan media archive"},
  day1Solo: {"file": "2025-day1-solo", "width": 1500, "height": 843, "year": "2025", "date": "2025-03-01", "caption": "Solo performer on stage", "credit": "Yuvaan media archive"},
  day1Group: {"file": "2025-day1-group", "width": 1500, "height": 843, "year": "2025", "date": "2025-03-01", "caption": "Group posing together during the festival", "credit": "Yuvaan media archive"},
  day1Band: {"file": "2025-day1-band", "width": 1500, "height": 843, "year": "2025", "date": "2025-03-01", "caption": "Musicians performing under red stage lights", "credit": "Yuvaan media archive"},
  archive23Craft: {"file": "archive2023-craft", "width": 1400, "height": 1050, "year": "2023", "caption": "Participant creating a paper artwork", "credit": "Yuvaan media archive", "date": "2023-03-04"},
  archive23MunGroup: {"file": "archive2023-mun-group", "width": 1500, "height": 1000, "year": "2023", "caption": "Group photograph of Model United Nations participants", "credit": "Yuvaan media archive", "date": "2023-03-04"},
  archive23Backstage: {"file": "archive2023-backstage", "width": 1500, "height": 1000, "year": "2023", "caption": "View toward the illuminated festival stage from behind a person in the wings", "credit": "Yuvaan media archive"},
  archive23RedCrowd: {"file": "archive2023-red-crowd", "width": 1500, "height": 1000, "year": "2023", "caption": "Audience seen under red stage lighting", "credit": "Yuvaan media archive"},
  archive23Recording: {"file": "archive2023-recording", "width": 1500, "height": 1000, "year": "2023", "caption": "Phone recording the illuminated Yuvaan stage", "credit": "Yuvaan media archive"},
  archive23StageConsole: {"file": "archive2023-stage-console", "width": 1500, "height": 1000, "year": "2023", "caption": "People beside audio equipment on stage", "credit": "Yuvaan media archive", "date": "2023-03-04"},
  archive23MunSpeaker: {"file": "archive2023-mun-speaker", "width": 1500, "height": 1000, "year": "2023", "caption": "Participant speaking at a podium", "credit": "Yuvaan media archive", "date": "2023-03-04"},
  archive23MunDelegates: {"file": "archive2023-mun-delegates", "width": 1500, "height": 1000, "year": "2023", "caption": "Delegates at a Model United Nations session", "credit": "Yuvaan media archive", "date": "2023-03-04"},
  archive23StageBanner: {"file": "archive2023-stage-banner", "width": 1500, "height": 1000, "year": "2023", "caption": "Sunrise festival stage with Yuvaan banner", "credit": "Yuvaan media archive"},
  day2Candid: {"file": "day2-candid", "width": 1500, "height": 843, "year": "2025", "caption": "Students together in the audience", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  day2Concert: {"file": "day2-concert", "width": 1500, "height": 843, "year": "2025", "caption": "Illuminated performance on the Yuvaan stage", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  day2Dj: {"file": "day2-dj", "width": 1500, "height": 843, "year": "2025", "caption": "Performer operating DJ equipment", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  day2DanceSolo: {"file": "day2-dance-solo", "width": 1500, "height": 843, "year": "2025", "caption": "Solo dance performance on the Yuvaan stage", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  day2Friends: {"file": "day2-friends", "width": 1500, "height": 843, "year": "2025", "caption": "Four students walking together on campus", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  day2GroupDance: {"file": "day2-group-dance", "width": 1500, "height": 843, "year": "2025", "caption": "Group dance on the illuminated stage", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  day2Masks: {"file": "day2-masks", "width": 1500, "height": 843, "year": "2025", "caption": "Masked performers under theatrical stage lighting", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  day2Crowd: {"file": "day2-crowd", "width": 1500, "height": 843, "year": "2025", "caption": "Audience gathered beneath pink stage lights", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  day2DanceLeap: {"file": "day2-dance-leap", "width": 1500, "height": 843, "year": "2025", "caption": "Dancer captured mid-leap beneath purple stage lights", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  day2GroupAwards: {"file": "day2-group-awards", "width": 1500, "height": 843, "year": "2025", "caption": "Students posing with awards and the Yuvaan banner", "credit": "Yuvaan media archive", "date": "2025-03-02"},
} satisfies Record<string,Photo>;
export type ArchiveId=keyof typeof archive;
export function ArchivePhoto({id,className,caption=true}:{id:ArchiveId;className?:string;caption?:boolean}){
  const photo:Photo=archive[id];
  return <figure className={className}>
    <Image src={`/about/archive/${photo.file}.webp`} alt={photo.caption} width={photo.width} height={photo.height} unoptimized sizes="(max-width: 700px) 90vw, 40vw"/>
    {caption&&<figcaption>{photo.date?new Date(photo.date+"T12:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}):photo.year} · {photo.caption} · {photo.source?<a href={photo.source} target="_blank" rel="noreferrer">{photo.credit??"IIITG annual report"} ↗</a>:photo.credit}</figcaption>}
  </figure>;
}
