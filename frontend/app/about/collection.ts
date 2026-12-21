export type Point = [number, number, number];
export type World = "culture" | "prism" | "rock" | "currents" | "night" | "digital" | "generation" | "radio" | "roots" | "concert";
export type Format = "record" | "cassette" | "cd" | "mp3" | "phone" | "radio" | "tv" | "notebook" | "ticket";
export type Album = {
  id:string; artist:string; title:string; chapter:string; world:World; track:number; color:string;
  position:Point; fallback:[number,number]; format:Format; artwork?:string;
};

export const collection: Album[] = [
  {id:"culture",artist:"YUVAAN 2027",title:"The studio notebook",chapter:"Why culture matters",world:"culture",track:0,color:"#b7a688",position:[-1.55,1.63,-1.75],fallback:[40,53],format:"notebook"},
  {id:"pink-floyd",artwork:"/about/artwork/pink-floyd.webp",artist:"Pink Floyd",title:"The Dark Side of the Moon",chapter:"Festival identity",world:"prism",track:1,color:"#a7a6a0",position:[4.77,3.8,-.45],fallback:[79,23],format:"record"},
  {id:"arctic-monkeys",artwork:"/about/artwork/arctic-monkeys.webp",artist:"Arctic Monkeys",title:"AM",chapter:"Competitions",world:"currents",track:2,color:"#bdbcb3",position:[4.77,2.42,-1.6],fallback:[70,40],format:"record"},
  {id:"tame-impala",artwork:"/about/artwork/tame-impala.webp",artist:"Tame Impala",title:"Currents",chapter:"Creativity",world:"currents",track:3,color:"#a99ab3",position:[4.77,2.42,.7],fallback:[89,40],format:"record"},
  {id:"linkin-park",artwork:"/about/artwork/linkin-park.webp",artist:"Linkin Park",title:"Hybrid Theory",chapter:"Behind the scenes",world:"rock",track:2,color:"#b69871",position:[.12,.91,-1.86],fallback:[55,49],format:"cassette"},
  {id:"nirvana",artwork:"/about/artwork/nirvana.webp",artist:"Nirvana",title:"In Utero",chapter:"Student expression",world:"rock",track:2,color:"#bd9c79",position:[1.42,.91,-1.86],fallback:[61,50],format:"cassette"},
  {id:"kanye",artwork:"/about/artwork/kanye.webp",artist:"Kanye West",title:"Graduation",chapter:"Festival legacy",world:"generation",track:3,color:"#ad92ba",position:[1.92,1.20,-1.82],fallback:[68,50],format:"cd"},
  {id:"daft-punk",artwork:"/about/artwork/daft-punk.webp",artist:"Daft Punk",title:"Discovery",chapter:"Technology & culture",world:"digital",track:3,color:"#a8b7c0",position:[2.53,1.20,-1.82],fallback:[73,49],format:"cd"},
  {id:"chase-atlantic",artwork:"/about/artwork/chase-atlantic.webp",artist:"Chase Atlantic",title:"Chase Atlantic",chapter:"After dark",world:"night",track:3,color:"#b4a0d0",position:[-1.25,.81,.91],fallback:[76,51],format:"mp3"},
  {id:"weeknd",artwork:"/about/artwork/weeknd.webp",artist:"The Weeknd",title:"House of Balloons",chapter:"Headline performances",world:"night",track:3,color:"#b8b8b0",position:[-1.25,.81,.91],fallback:[76,51],format:"mp3"},
  {id:"olivia-rodrigo",artwork:"/about/artwork/guts-listening-copy.webp",artist:"Olivia Rodrigo",title:"GUTS",chapter:"Individual expression",world:"generation",track:3,color:"#b69bd2",position:[-.85,.81,.91],fallback:[81,52],format:"phone"},
  {id:"tv-girl",artwork:"/about/artwork/tv-girl.webp",artist:"TV Girl",title:"Who Really Cares",chapter:"Memories",world:"generation",track:3,color:"#cf91ac",position:[-.85,.81,.91],fallback:[81,52],format:"phone"},
  {id:"indian-radio",artist:"India on air",title:"Radio frequencies",chapter:"Indian sound",world:"radio",track:4,color:"#d1ad72",position:[3.65,1.82,-3.10],fallback:[79,34],format:"radio"},
  {id:"roots",artist:"Assam · India",title:"Yuvaan TV",chapter:"Our culture",world:"roots",track:4,color:"#b1b6a9",position:[2.78,1.91,-3.45],fallback:[69,31],format:"tv"},
  {id:"encore",artist:"YUVAAN 2027",title:"All-access pass",chapter:"The encore",world:"concert",track:5,color:"#d7c4a0",position:[3.35,2.9,-3.75],fallback:[48,54],format:"ticket"},
];
export const deviceNames:Partial<Record<Format,string>>={record:"Turntable",cassette:"Cassette deck",cd:"CD player",mp3:"MP3 player",phone:"Pocket playlist",radio:"FM radio",tv:"Yuvaan TV"};

// Bright accents from the album artwork and its chapter's palette.
export const albumGlow:Record<string,string>={
  culture:"#f2d7a5",
  "pink-floyd":"#83dfff",
  "arctic-monkeys":"#f5f5f0",
  "tame-impala":"#d49bff",
  "linkin-park":"#ff7569",
  nirvana:"#ffcb91",
  kanye:"#c895ff",
  "daft-punk":"#85e2e5",
  "chase-atlantic":"#ff648c",
  weeknd:"#f1f1f1",
  "olivia-rodrigo":"#c5a3ff",
  "tv-girl":"#ff9bbd",
  "indian-radio":"#ffc779",
  roots:"#9fe2c9",
  encore:"#ff839e",
};

export const deviceGlow:Record<Format,string>={
  record:"#d8ecff",
  cassette:"#ff9975",
  cd:"#85e2e5",
  mp3:"#ff648c",
  phone:"#d6a4f7",
  radio:albumGlow["indian-radio"],
  tv:albumGlow.roots,
  notebook:albumGlow.culture,
  ticket:albumGlow.encore,
};
export const spectrum = [
  {letter:"Y",color:"#ed3538",text:"Youth is the beginning of every possibility."},
  {letter:"U",color:"#f28839",text:"United by our differences, connected through culture."},
  {letter:"V",color:"#f6d442",text:"Vision transforms imagination into reality."},
  {letter:"A",color:"#59b965",text:"Art gives our individuality a voice."},
  {letter:"A",color:"#418adf",text:"Ambition drives us beyond the ordinary."},
  {letter:"N",color:"#9275ce",text:"Nexus of talent, creativity and community."},
] as const;
