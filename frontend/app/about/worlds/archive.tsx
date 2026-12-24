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
  flag: {"file": "2025-day1-flag", "width": 1500, "height": 843, "year": "2025", "caption": "Yuvaan flag flying over the campus", "credit": "Yuvaan media archive", "date": "2025-03-01"},
  crowdRed: {"file": "2025-day1-crowd-red", "width": 2000, "height": 1124, "year": "2025", "caption": "Audience facing the stage under red light", "credit": "Yuvaan media archive", "date": "2025-03-01"},
  crowdLights: {"file": "2025-day1-crowd-lights", "width": 1500, "height": 843, "year": "2025", "caption": "Audience gathered in the lit hall", "credit": "Yuvaan media archive", "date": "2025-03-01"},
  crowdHands: {"file": "2025-day1-crowd-hands", "width": 1500, "height": 843, "year": "2025", "caption": "Hands raised in the audience", "credit": "Yuvaan media archive", "date": "2025-03-01"},
  vocalScreen: {"file": "2025-day1-vocal-screen", "width": 1500, "height": 843, "year": "2025", "caption": "Vocalist in front of the LED screen", "credit": "Yuvaan media archive", "date": "2025-03-01"},
  vocalist: {"file": "2025-day1-vocalist", "width": 1500, "height": 843, "year": "2025", "caption": "Vocalist at the microphone in red light", "credit": "Yuvaan media archive", "date": "2025-03-01"},
  field: {"file": "2025-day1-field", "width": 1500, "height": 843, "year": "2025", "caption": "Students lined up on the sports field", "credit": "Yuvaan media archive", "date": "2025-03-01"},
  cricket: {"file": "2025-day1-cricket", "width": 1500, "height": 843, "year": "2025", "caption": "Cricket on the campus ground", "credit": "Yuvaan media archive", "date": "2025-03-01"},
  seats: {"file": "2025-day1-seats", "width": 1500, "height": 843, "year": "2025", "caption": "Conversation between the red chairs", "credit": "Yuvaan media archive", "date": "2025-03-01"},
  speaker: {"file": "2025-day1-speaker", "width": 1500, "height": 843, "year": "2025", "caption": "Performer speaking into a microphone on stage", "credit": "Yuvaan media archive", "date": "2025-03-01"},
  panels: {"file": "2025-day1-painted-panels", "width": 843, "height": 1500, "year": "2025", "caption": "Hand-painted panels standing in the hall", "credit": "Yuvaan media archive", "date": "2025-03-01"},
  mandala: {"file": "day2-dance-mandala", "width": 1500, "height": 843, "year": "2025", "caption": "Solo dancer in front of a mandala screen", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  danceSeated: {"file": "day2-dance-seated", "width": 1500, "height": 843, "year": "2025", "caption": "Dancer seated on stage in green light", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  danceKick: {"file": "day2-dance-kick", "width": 1500, "height": 843, "year": "2025", "caption": "Dancer in silhouette, mid-kick", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  danceArms: {"file": "day2-dance-arms", "width": 1500, "height": 843, "year": "2025", "caption": "Dancers aligned to form many arms", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  duo: {"file": "day2-duo", "width": 1500, "height": 843, "year": "2025", "caption": "Two performers in stage haze", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  djPanther: {"file": "day2-dj-panther", "width": 2000, "height": 1124, "year": "2025", "caption": "DJ set beneath a DJ Panther sign", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  popItUp: {"file": "day2-pop-it-up", "width": 1500, "height": 843, "year": "2025", "caption": "Round one of Pop It Up on the main screen", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  headsDown: {"file": "day2-heads-down", "width": 1500, "height": 843, "year": "2025", "caption": "Participants heads down, writing answers", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  host: {"file": "day2-host", "width": 1500, "height": 843, "year": "2025", "caption": "Host speaking beside the console", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  certificates: {"file": "day2-certificates", "width": 1500, "height": 843, "year": "2025", "caption": "Certificates handed out on stage", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  plaques: {"file": "day2-plaques", "width": 1500, "height": 843, "year": "2025", "caption": "Plaques presented on stage", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  closing: {"file": "day2-closing-group", "width": 1500, "height": 843, "year": "2025", "caption": "Group on stage at the end of the night", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  concertWide: {"file": "day2-concert-wide", "width": 2000, "height": 1124, "year": "2025", "caption": "Performers in silhouette under the stage lights", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  waiting: {"file": "day2-waiting", "width": 1500, "height": 1000, "year": "2025", "caption": "Waiting beside the hall in the afternoon sun", "credit": "Yuvaan media archive", "date": "2025-03-02"},
  soundcheck: {"file": "archive2023-soundcheck", "width": 1500, "height": 1000, "year": "2023", "caption": "On stage beside the microphone stand, Yuvaan 2023", "credit": "Yuvaan media archive"},
  campusDusk: {"file": "campus-dusk-lit", "width": 2000, "height": 900, "year": "2023", "caption": "The IIIT Guwahati main building at dusk", "credit": "Yuvaan media archive", "date": "2023-01-31"},
  campusWater: {"file": "campus-night-water", "width": 2000, "height": 900, "year": "2023", "caption": "The campus at night, across the water", "credit": "Yuvaan media archive", "date": "2023-01-02"},
  campusSteps: {"file": "campus-night-steps", "width": 1125, "height": 1500, "year": "2022", "caption": "Entrance steps after dark", "credit": "Yuvaan media archive", "date": "2022-12-22"},
} satisfies Record<string,Photo>;
export type ArchiveId=keyof typeof archive;
export function photoDate(id:ArchiveId){
  const photo:Photo=archive[id];
  return photo.date?new Date(photo.date+"T12:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}):photo.year;
}
export function Shot({id,className,caption=true,sizes="(max-width: 800px) 92vw, 45vw",eager,position}:{id:ArchiveId;className?:string;caption?:boolean;sizes?:string;eager?:boolean;position?:string}){
  const photo:Photo=archive[id];
  return <figure className={className}>
    <Image src={`/about/archive/${photo.file}.webp`} alt={photo.caption} width={photo.width} height={photo.height} sizes={sizes} loading={eager?"eager":"lazy"} style={position?{objectPosition:position}:undefined}/>
    {caption&&<figcaption><b>{photoDate(id)}</b> {photo.caption}</figcaption>}
  </figure>;
}
export function photoCredit(id:ArchiveId){
  const photo:Photo=archive[id];
  return {label:`${photoDate(id)}: ${photo.caption}`,credit:photo.credit??"IIITG annual report",href:photo.source};
}
