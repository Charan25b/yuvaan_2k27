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

const pages: Record<string, [string, string]> = {
  "fashion-show": ["#a80d5e", "#ff9ac6"],
  "game-show": ["#0a6fb8", "#ffd21f"],
  "squid-game": ["#06655a", "#ff7eab"],
  "yuvaans-got-latent": ["#4b1794", "#ff9a3d"],
  "mr-ms-yuvaan": ["#14298a", "#ffc42b"],
  "rap-battle-cypher": ["#97101f", "#ff9330"],
  singing: ["#0a35b8", "#4fe0ff"],
  dance: ["#e05a00", "#ffdb3a"],
};

export const LOOKS = Object.keys(palettes);

export function eventArt(event: { id: string; slug: string; cover?: string; look?: string }) {
  const known = [event.id, event.slug].find((key) => Object.hasOwn(palettes, key));
  const look = event.look && Object.hasOwn(palettes, event.look) ? event.look : known ?? "mr-ms-yuvaan";
  const [accent, gem, base] = palettes[look];
  const [ink, paper] = covers[look];
  const [page, pop] = pages[look];
  const artwork = event.cover || (known ? `/events/${known}.webp` : "/events/surprise.webp");
  const drawn = artwork.match(/^\/events\/([\w-]+)\.webp$/)?.[1];
  const figure = drawn && (drawn === "surprise" || Object.hasOwn(palettes, drawn)) ? `/events/panels/cast/${drawn}.webp` : null;
  return { look, page, pop, scene: `/events/panels/scenes/${look}.webp`, figure, accent, gem, base, ink, paper, artwork, crystal: `/events/crystals/${look}.webp` };
}
