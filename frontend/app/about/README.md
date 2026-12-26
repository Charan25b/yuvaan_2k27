# Yuvaan — The Sound Room

Standalone /about experience built with React Three Fiber. About remains the final ordinary header link. The room preserves the three approved vinyl-display positions, with separate cassette/CD cabinets, portable media beside the lounge chair, a radio shelf, CRT stand, desk notebook and hanging pass.

## Chapters and playback

`Ledge.tsx` is the collection: a wooden shelf along the bottom of the room, open on arrival, holding every item in its physical format. Clicking a device in the room filters the shelf to that format. `Deck.tsx` is the player; on phones it is a full-width bar and `studio.module.css` ends every world above it. The collection retains the original hash IDs and supports direct links, Back to Studio, Escape, skip, reduced motion, history and a non-WebGL fallback. Vinyl, cassette, CD, player screens, radio and CRT have physical playback mechanisms in the same scene. The separate album worlds are loaded on demand and use individual compositions, historical content and controls.

Music starts by default at 50% volume, or on the visitor's first click or key press when the browser blocks autoplay. `songs.ts` holds the songs: "Harvey" by Her's in the studio, notebook, CRT and encore, and one song per album and radio station. They are Apple's 30-second previews, streamed from Apple; if a preview URL expires, `useSoundtrack.ts` looks up a new one by song ID. The Spotify button opens the official embed for full tracks (`SpotifyPlayer.tsx`, IDs in `spotify.ts`).

On portrait screens the camera sits close to the room and dragging sideways looks along it. `Props3D.tsx` loads the instruments and other scanned props. The room's shadow maps refresh only when a model loads in, and every frame while an item is playing in. `NightLights.tsx` holds the night setting: the window view, hanging lamp, string lights, desk lamp and screen glow. Only the hanging lamp and the moonlight cast shadows. On portrait phones a bar under the header shows where the view is in the room, and a bar on the shelf shows how far the collection is scrolled. The shelf also scrolls with its round arrows, the mouse wheel or a mouse drag. `studio-preview.webp` is a still of this room; retake it after changing the lighting.

`playback.ts` holds the timing curves for every insert animation; `Playback3D.tsx` turns them into poses. The return trip plays the same clock backwards.

`motion.ts` is the shared GSAP layer. `useStage` runs a world's entrance and its switch timeline and carries the outgoing content; `data-rise` marks blocks revealed by ScrollTrigger on scrolling layouts. All of it is skipped under reduced motion.

The site header overlays the studio and hides with a transform only, so the 3D canvas never resizes.

## Worlds

Each file in worlds/ has its own CSS module and layout. kit.tsx holds the few shared pieces (Sources sheet, photo dialog, cut-out images), fonts.ts the display fonts, archive.tsx the photo registry and evidence.tsx the sources. Phone layouts start at 800px. Prism.tsx draws its light on a 2D canvas over a ray-traced glass still; positions come from landmarks printed by design-research/pink-floyd/prism.c, so re-render and update both together.

Avoid putting a CSS filter on an element that contains text and an image background. Chromium dropped the text in testing; put the filter on a pseudo-element.

## Content and asset provenance

- Historical content is grounded in official IIIT Guwahati reports, campus life and user-confirmed corrections. The 2025 archive includes images captured on 1 and 2 March. The user confirmed that the main 2026 festival did not take place.
- The public/about/archive directory contains selected, locally optimised, organiser-approved photographs from IIITG reports and the three supplied Drive ZIPs. Every visible photo has an edition/date, factual caption and source credit. The local source manifest and independent design notes are in design-research/ at the repository root.
- The public/about/materials directory contains Poly Haven CC0 glTF assets (cassette player by Oday Abuzaeed, Television 02 by Benny Weimer, Mid Century Lounge Chair by Kuutti Siitonen), Wood Table 001, Concrete Wall 008, Metal Plate and Studio Small 03 HDRI.
- public/about/models: Poly Haven CC0 (Boombox, Desk Lamp Arm 01, Potted Plant 02 and 04, Binder Notebook) and Sketchfab CC BY 4.0, credited in the room's Sources sheet: Marshall Guitar Amp by D3, Guitar amplifier by Víctor Hernández, Drum Kit by AlpacPoly, Old Acoustic Guitar by Raphael Escamilla, Guitar Gretsch by alekseyraysh, Black Guitar "Befucci" by KonstantinAg. All were resized and compressed.
- kit/sky-dusk.webp is Belfast Sunset (Pure Sky), Poly Haven, CC0. artwork/songs holds the cover art for the studio and radio songs.
- Existing local album sleeve artwork remains in the collection. Archive photographs are authenticated festival imagery. Stage diagrams and original illustrations are editorial interpretations.

Run from frontend with the existing npm run dev and open /about.
