export type Point = [number, number, number];
export type World = "culture" | "prism" | "rock" | "currents" | "night" | "roots" | "concert";

export type Album = {
  id: string;
  artist: string;
  title: string;
  chapter: string;
  world: World;
  track: number;
  color: string;
  position: Point;
  rotation?: Point;
  fallback: [number, number];
  format: "record" | "cassette" | "cd" | "notebook" | "ticket";
  artwork?: string;
};

export const collection: Album[] = [
  { id: "culture", artist: "YUVAAN 2027", title: "The studio notebook", chapter: "Why culture matters", world: "culture", track: 0, color: "#b7a688", position: [-2.63, 1.68, -1.86], fallback: [43, 49], format: "notebook" },
  { id: "pink-floyd", artist: "Pink Floyd", title: "The Dark Side of the Moon", chapter: "The origins", world: "prism", track: 1, color: "#a7a6a0", position: [4.50, 3.65, -2.18], rotation: [0, -Math.PI / 3, 0], fallback: [49, 64], format: "record", artwork: "/about/artwork/pink-floyd.webp" },
  { id: "linkin-park", artist: "Linkin Park", title: "Meteora", chapter: "The spirit", world: "rock", track: 2, color: "#b69871", position: [-4.67, 3.18, -2.67], rotation: [0, Math.PI / 3, 0], fallback: [57, 45], format: "cassette", artwork: "/about/artwork/linkin-park.webp" },
  { id: "bmth", artist: "Bring Me the Horizon", title: "Sempiternal", chapter: "The spirit", world: "rock", track: 2, color: "#b99d63", position: [-4.67, 2.27, -2.67], rotation: [0, Math.PI / 3, 0], fallback: [62, 47], format: "cassette", artwork: "/about/artwork/bmth.webp" },
  { id: "tame-impala", artist: "Tame Impala", title: "Currents", chapter: "The experience", world: "currents", track: 3, color: "#a99ab3", position: [4.50, 2.27, .20], rotation: [0, -Math.PI / 3, 0], fallback: [56, 65], format: "record", artwork: "/about/artwork/tame-impala.webp" },
  { id: "chase-atlantic", artist: "Chase Atlantic", title: "Chase Atlantic", chapter: "After dark", world: "night", track: 3, color: "#b4a0d0", position: [-2.12, .29, 1.58], rotation: [-.78, .12, 0], fallback: [66, 46], format: "cassette", artwork: "/about/artwork/chase-atlantic.webp" },
  { id: "weeknd", artist: "The Weeknd", title: "House of Balloons", chapter: "After dark", world: "night", track: 3, color: "#b8b8b0", position: [1.83, .29, 1.58], rotation: [-.78, -.12, 0], fallback: [71, 43], format: "cassette", artwork: "/about/artwork/weeknd.webp" },
  { id: "roots", artist: "Assam · India", title: "Back to our roots", chapter: "Our culture", world: "roots", track: 4, color: "#d1ad72", position: [0, 1.93, -1.91], rotation: [-.16, 0, 0], fallback: [87, 31], format: "cassette" },
  { id: "encore", artist: "YUVAAN 2027", title: "All-access pass", chapter: "The encore", world: "concert", track: 5, color: "#d7c4a0", position: [-1.94, 1.64, -1.59], fallback: [61, 48], format: "ticket" },
];

export const spectrum = [
  { letter: "Y", color: "#ed4c4f", text: "Youth turns every new idea into possibility." },
  { letter: "U", color: "#f49745", text: "United by the courage to create." },
  { letter: "V", color: "#f4ce58", text: "Voices are louder when we come together." },
  { letter: "A", color: "#68d384", text: "Art lets imagination take the stage." },
  { letter: "A", color: "#65aaf2", text: "Ambition takes us beyond the classroom." },
  { letter: "N", color: "#b98af0", text: "No boundaries contain a culture in motion." },
] as const;
