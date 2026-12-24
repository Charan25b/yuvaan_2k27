# Working studio

## Visual research
- https://www.youtube.com/watch?v=UsL4i05mt9M | Home recording setup, equipment on reachable surfaces
- https://www.maxim.com/entertainment/tame-impalas-kevin-parker-talks-new-album-new-sound-and-being-control/ | Domestic two-room studio
- https://polyhaven.com/a/cassette_player | metal fasteners, molded case and tactile controls

## Content and interaction
Desk note: annual cultural festival and student expression. https://www.iiitg.ac.in/campus-life.html

Drive folders supplied but restricted; public sources checked, no rights-cleared archive media obtained.

## Storyboard and composition
Physical object focuses → camera follows medium → playable device.

Wide room with media on separate furniture; grouped collection on phone.

## Component and asset candidates
- [Three.js](https://github.com/mrdoob/three.js), MIT, existing package; physically grounded mesh and camera interpolation, no new package.
- [Drei](https://github.com/pmndrs/drei), MIT, existing package; GLTF loading and HTML focus UI, low integration cost.
- [Poly Haven](https://polyhaven.com/license), CC0; local material maps or physical props, medium integration cost.

## Assets
wood_table_001.jpg and cassette model, CC0; obtained.
Reference imagery inspected for art direction only; existing sleeves retained.

Additional acquired local models, all CC0 from Poly Haven: [Television 02](https://polyhaven.com/a/television_02) (Benny Weimer, worn CRT with push-buttons and metal grille), [Mid Century Lounge Chair](https://polyhaven.com/a/mid_century_lounge_chair) (Kuutti Siitonen, leather and wood shell), [Cassette Player](https://polyhaven.com/a/cassette_player) (Oday Abuzaeed, brushed-metal portable device). Each uses a local 1K glTF plus texture set. Wood texture is [Wood Table 001](https://polyhaven.com/a/wood_table_001). Actual meshes are displayed in the room with normalized physical placement.

## Final archive selection
Three media playback formats use actual mesh transfer, physical transport and camera interpolation. Poly Haven room assets are local CC0 glTF models and HDRI.
See [media manifest](drive-media-manifest.json) and the runtime archive registry for acquired filenames, captions and provenance.

Acquired and used additional CC0 materials from Poly Haven: [Wood Floor Worn](https://polyhaven.com/a/wood_floor_worn) as the worn plank flooring, and [Painted Plaster Wall](https://polyhaven.com/a/painted_plaster_wall) as the actual wall surface. Subtle simulated device UI surfaces are original.

Original short procedural mechanical sound cues are stored as transport-*.wav, played only when studio sound has been explicitly enabled. Each medium has separate click/transport timing; the original instrumental loops in the repository supply the soundtrack.
