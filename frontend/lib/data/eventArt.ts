const palettes: Record<string, [string, string, string]> = {
  "fashion-show": ["#ffa7ca", "#ed216d", "#41092a"],
  "game-show": ["#50faff", "#185eff", "#031741"],
  "squid-game": ["#67ffcd", "#00a57a", "#032b26"],
  "yuvaans-got-latent": ["#f79cff", "#9327f4", "#260737"],
  "mr-ms-yuvaan": ["#ffe9ac", "#c99337", "#141939"],
  "rap-battle-cypher": ["#ff9955", "#f81c35", "#390517"],
  singing: ["#b3dfff", "#8062ff", "#1c1444"],
  dance: ["#ffeb61", "#ff7800", "#3b1706"],
};

const covers: Record<string, [string, string]> = {
  "fashion-show": ["#e91c70", "#fff2d2"],
  "game-show": ["#1266cc", "#ffda49"],
  "squid-game": ["#07806b", "#fff3ca"],
  "yuvaans-got-latent": ["#d34412", "#ffe953"],
  "mr-ms-yuvaan": ["#823882", "#ffe195"],
  "rap-battle-cypher": ["#bd1936", "#ffad38"],
  singing: ["#234eb3", "#fff2ce"],
  dance: ["#7544ab", "#ffc145"],
};

export const LOOKS = Object.keys(palettes);

export function eventArt(event: { id: string; slug: string; cover?: string; look?: string }) {
  const known = [event.id, event.slug].find((key) => Object.hasOwn(palettes, key));
  const look = event.look && Object.hasOwn(palettes, event.look) ? event.look : known ?? "mr-ms-yuvaan";
  const [accent, gem, base] = palettes[look];
  const [ink, paper] = covers[look];
  return { accent, gem, base, ink, paper, artwork: event.cover || (known ? `/events/${known}.webp` : "/events/surprise.webp"), crystal: `/events/crystals/${look}.webp` };
}
