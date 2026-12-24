# Featured event artwork

The eight covers in `public/events/` are vector drawings, not generated images. `design-research/event-art/draw.py` in the repository root writes one SVG per event. The SVGs are rendered at 1620 by 912 and saved as WebP.

Each cover has one inked object, flat colors and one halftone tint. Keep the object between x 300 and 780 and above y 460, because the comic cover crops to a square and prints its title across the lower third.

- `fashion-show.webp`: gown on a dress form
- `game-show.webp`: buzzer
- `squid-game.webp`: honeycomb candy with an umbrella shape
- `yuvaans-got-latent.webp`: plate spinning on a finger
- `mr-ms-yuvaan.webp`: crown and tiara
- `rap-battle-cypher.webp`: crossed microphones
- `singing.webp`: vintage microphone
- `dance.webp`: high-top sneaker

### Crystal frames

`public/events/crystals/` holds one crystal frame per event for the select screen on the home page. `design-research/event-art/crystals.py` draws them as SVG, using the event palettes. The frame overhangs its card by 19.57% at the sides and 17.31% at the top and bottom.

## Attic illustrations

The built-in imagegen tool produced the two environment layers below. They are stored as optimized WebP files. The books, lettering and interactive webbing are separate HTML and SVG elements.

### public/vault/rafters.webp

Wide landscape illustration, 3:2 aspect ratio. Environment background plate for a full bleed vintage comic-book website. Straight-on immersive interior of a forgotten comic collector's attic. Extremely well drawn, richly detailed, hand-inked graphic novel background, confident brushwork, chunky black shadows, warm amber gold rim light, dark chocolate brown planks, burnt umber, muted indigo-black shadows. Strong perspective of battered roof rafters, a thick rough horizontal timber beam spanning across the entire frame near the VERY TOP at 12 percent down. A luminous dusty arched divided window on the FAR LEFT edge at 28% down, very warm slanting rays of late sunlight spilling to the middle, glowing dust in the sun shafts. On the FAR RIGHT wall a lit antique oil lantern hanging high from a bracket and vintage storage shelves, thin cobwebs in the corners. Deeply atmospheric and cozy. The middle two thirds are empty dark wooden vertical plank wall with rich woodgrain and dark negative space for the site's foreground. Side edges have crates, old books and stacked boxes in silhouette. The scene must continue as a shadowy dark wood wall to the very bottom, no visible floor. No lettering, no text, no people, no figures, no floating objects or display covers, no logos, no UI or frames. Full bleed to all edges.

### public/vault/floor.webp

Wide panoramic 3:1 full-bleed background illustration. Bottom of a forgotten comic collector's attic, from near floor level, looking straight at a deep, dark chocolate brown plank wall. This is a website floor background. Entire upper half a nearly black dark umber empty wall in shadow. Bottom quarter shows horizontal floorboards with warm golden dusty light from left. Near the lower left and lower right edges of the composition only, piles of old colorful comic books with worn cream paper edges piled on wooden storage crates, tangled cobwebs, a glowing amber glass kerosene lantern on a crate on the right. Keep the middle wide open, very dark and unobstructed. Detailed hand inked vintage adventure comic-book panel, confident black brush strokes, warm amber gold highlights, burnt umber, muted indigo-black shadows, crosshatching and subtle printed texture. No lettering, no readable text, no people or figures, no borders, no interface. No roof or windows.

## Web texture

[Spiderweb photographs from NASA](https://commons.wikimedia.org/wiki/File:Caffeinated_spiderwebs.jpg) by R. Noever, J. Cronise and R. A. Relwani, 1995. Wikimedia Commons lists the NASA work as public domain in the United States. The original file is stored in `public/vault/orb-web.jpg`. CSS uses only the untreated web in the upper photograph as a luminance mask.

## Beam-mounted web shooters

The built-in imagegen tool produced the transparent sheet in `public/vault/shooters.webp`. Each mount uses a separate viewport of that sheet. The final prompt follows.

Create a photorealistic product photography sprite sheet with TRUE transparent background, wide landscape 3:1. Three separate finely detailed miniature mechanical web shooter devices, front elevation straight on camera, horizontal row spaced evenly with centers at 1/6, 1/2, 5/6 of the canvas width. Each device is a compact short wide wall-mounted mechanism shaped like a chunky rectangular belt buckle about twice as wide as tall. Each has a distinct short shiny steel cylindrical web dispensing nozzle pointing straight DOWN at the exact bottom center (never toward camera). Dark forged mounting flanges with side screw heads, subtle scratches, warm cinematic amber edge light from upper left, deep metal shading. Left unit has rich dark lacquer red curved enamel shell with fine raised silver radial wire ribs and blued steel trim. Middle is industrial, dark midnight blue machined metal, exposed pair of horizontal antique brass pressure cylinders, small central mechanical silver valve with ruby indicator. Right futuristic angular gunmetal black milled stepped plates with inset racing red ceramic armor segments and a single tiny ice blue light. Realistic tangible action film props. Keep ALL THREE fully visible, aligned on same baseline, generous transparent spacing between units, no overlap. No wires extending out, no web, no people, no arms, no straps, no characters, no emblems, no logos, NO text, no illustrated outlines or cartoon, no surface, no background.

## Mobile attic

The built-in imagegen tool used `public/vault/rafters.webp` as a style reference for `public/vault/attic-mobile.webp`. The final prompt follows.

Create a NEW vertical 9:16 full bleed environment background for a mobile comic book collection page. Match the reference's richly inked detailed sepia vintage comic illustration style, dark walnut attic wood grain, amber lighting and fine black crosshatching. Recompose for a tall phone screen. Full frontal elevation, straight on, flat vertical planked back wall in deep chocolate brown. Across the full width at 10–14 percent from the top a heavy carved weathered horizontal timber crossbeam with iron nails; dark rafters above it. Upper RIGHT edge has a narrow tall gothic arched attic window glowing golden sunset with fine muntins, dusty diagonal light shaft extending softly down to left. Small messy pile of old bound volumes and a little brass telescope on the far right windowsill. LOWER LEFT edge has a small vintage glowing brass oil lantern on a narrow bookshelf with leather-bound volumes, tight to the left margin. A few delicate dusty cobweb corners, restrained. Keep the middle 65% very quiet, dark empty vertical timber boards all the way down, suitable for laying out collectibles over it. The wall runs off the bottom with no floor. Details hug the two side edges. No text, no lettering, no characters, no floating objects, no framed art, no foreground posters, no UI. Professional moody hand-drawn graphic novel background art.
