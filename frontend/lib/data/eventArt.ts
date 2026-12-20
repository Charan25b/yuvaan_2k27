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

// Cover ink and lettering for the taller vault issues.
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

// Editing a public slug must not disconnect an imported event from its artwork.
export function eventArt(event: { id: string; slug: string }) {
  const slug = Object.hasOwn(palettes, event.id) ? event.id : event.slug;
  const [accent, gem, base] = palettes[slug] ?? ["#ffd43b", "#fa542b", "#142039"];
  const [ink, paper] = covers[slug] ?? [gem, accent];
  return { accent, gem, base, ink, paper, artwork: `/events/${slug}.webp` };
}
