export type Point = [number, number, number];
export type World = "culture" | "prism" | "rock" | "currents" | "night" | "digital" | "generation" | "radio" | "roots" | "concert";
export type Format = "record" | "cassette" | "cd" | "mp3" | "phone" | "radio" | "tv" | "notebook" | "ticket";
export type Album = {
  id:string; artist:string; title:string; chapter:string; world:World; track:number; color:string;
  position:Point; fallback:[number,number]; format:Format; artwork?:string;
};

export const collection: Album[] = [
  {id:"culture",artist:"YUVAAN 2027",title:"The studio notebook",chapter:"Why culture matters",world:"culture",track:0,color:"#b7a688",position:[.63,.94,.31],fallback:[40,53],format:"notebook"},
  {id:"pink-floyd",artwork:"/about/artwork/pink-floyd.webp",artist:"Pink Floyd",title:"The Dark Side of the Moon",chapter:"The origins",world:"prism",track:1,color:"#a7a6a0",position:[4.77,3.8,-.45],fallback:[79,23],format:"record"},
  {id:"arctic-monkeys",artwork:"/about/artwork/arctic-monkeys.webp",artist:"Arctic Monkeys",title:"AM",chapter:"Indie world",world:"currents",track:2,color:"#bdbcb3",position:[4.77,2.42,-1.6],fallback:[70,40],format:"record"},
  {id:"tame-impala",artwork:"/about/artwork/tame-impala.webp",artist:"Tame Impala",title:"Currents",chapter:"Indie world",world:"currents",track:3,color:"#a99ab3",position:[4.77,2.42,.7],fallback:[89,40],format:"record"},
  {id:"linkin-park",artwork:"/about/artwork/linkin-park.webp",artist:"Linkin Park",title:"Hybrid Theory",chapter:"Rebellion",world:"rock",track:2,color:"#b69871",position:[.42,1.64,-1.85],fallback:[55,49],format:"cassette"},
  {id:"nirvana",artwork:"/about/artwork/nirvana.webp",artist:"Nirvana",title:"In Utero",chapter:"Rebellion",world:"rock",track:2,color:"#bd9c79",position:[.95,1.64,-1.79],fallback:[61,50],format:"cassette"},
  {id:"kanye",artwork:"/about/artwork/kanye.webp",artist:"Kanye West",title:"Graduation",chapter:"Make your own path",world:"generation",track:3,color:"#ad92ba",position:[1.63,1.62,-1.83],fallback:[68,50],format:"cd"},
  {id:"daft-punk",artwork:"/about/artwork/daft-punk.webp",artist:"Daft Punk",title:"Discovery",chapter:"Digital dreams",world:"digital",track:3,color:"#a8b7c0",position:[2.16,1.62,-1.83],fallback:[73,49],format:"cd"},
  {id:"chase-atlantic",artwork:"/about/artwork/chase-atlantic.webp",artist:"Chase Atlantic",title:"Chase Atlantic",chapter:"After dark",world:"night",track:3,color:"#b4a0d0",position:[2.83,1.63,-1.78],fallback:[76,51],format:"mp3"},
  {id:"weeknd",artwork:"/about/artwork/weeknd.webp",artist:"The Weeknd",title:"House of Balloons",chapter:"After dark",world:"night",track:3,color:"#b8b8b0",position:[2.83,1.63,-1.78],fallback:[76,51],format:"mp3"},
  {id:"olivia-rodrigo",artwork:"/about/artwork/olivia-rodrigo.webp",artist:"Olivia Rodrigo",title:"GUTS (spilled)",chapter:"New generation",world:"generation",track:3,color:"#b69bd2",position:[3.35,1.63,-1.78],fallback:[81,52],format:"phone"},
  {id:"tv-girl",artwork:"/about/artwork/tv-girl.webp",artist:"TV Girl",title:"Who Really Cares",chapter:"New generation",world:"generation",track:3,color:"#cf91ac",position:[3.35,1.63,-1.78],fallback:[81,52],format:"phone"},
  {id:"indian-radio",artist:"India on air",title:"Radio frequencies",chapter:"Indian sound",world:"radio",track:4,color:"#d1ad72",position:[3.25,2.02,-3.26],fallback:[79,34],format:"radio"},
  {id:"roots",artist:"Assam · India",title:"Yuvaan TV",chapter:"Our culture",world:"roots",track:4,color:"#b1b6a9",position:[1.88,2.14,-3.31],fallback:[69,31],format:"tv"},
  {id:"encore",artist:"YUVAAN 2027",title:"All-access pass",chapter:"The encore",world:"concert",track:5,color:"#d7c4a0",position:[-.40,1.64,-1.58],fallback:[48,54],format:"ticket"},
];
export const deviceNames:Partial<Record<Format,string>>={record:"Turntable",cassette:"Cassette deck",cd:"CD player",mp3:"MP3 player",phone:"Pocket playlist",radio:"FM radio",tv:"Yuvaan TV"};
export const spectrum = [
  {letter:"Y",color:"#ed3538",text:"Youth is where every new idea begins."},
  {letter:"U",color:"#f28839",text:"United by the courage to create."},
  {letter:"V",color:"#f6d442",text:"Voices become louder when we come together."},
  {letter:"A",color:"#59b965",text:"Art turns imagination into experience."},
  {letter:"A",color:"#418adf",text:"Ambition takes us beyond the classroom."},
  {letter:"N",color:"#9275ce",text:"No boundaries can contain our expression."},
] as const;
