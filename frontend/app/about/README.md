# Yuvaan: The Sound Room

The standalone /about experience is a real-time React Three Fiber studio. It keeps the existing site header and all unrelated pages intact. About is last in desktop and mobile navigation.

## Navigation

Select vinyl records on the right wall, cassette tapes on the left wall, floor and desk, or the notebook, turntable and concert pass. Each object performs a camera approach and opens a distinct, non-scrolling world. Back to studio reverses the camera. The collection button is an accessible alternative to direct 3D picking and tracks visits for the current page session. URLs such as /about#pink-floyd can be linked directly.

The original room concept render is served only during loading or when WebGL is unavailable. In fallback mode labelled hotspots and the collection remain functional. The live room uses procedural 3D meshes, textures and lighting, not a flat photo.

## Artwork and music

The six featured albums use cover artwork from their Apple Music listings, stored as 512 × 512 WebP images in `public/about/artwork`. The `artwork` field in `collection.ts` connects each file to its physical sleeve and collection thumbnail. The studio notebook, roots cassette and concert pass use original procedural textures.

| Album | Artwork source |
| --- | --- |
| Pink Floyd — The Dark Side of the Moon | [Apple Music](https://music.apple.com/us/album/the-dark-side-of-the-moon/1065973699) |
| Linkin Park — Meteora | [Apple Music](https://music.apple.com/us/album/meteora/528435845) |
| Bring Me the Horizon — Sempiternal | [Apple Music](https://music.apple.com/us/album/sempiternal/598282638) |
| Tame Impala — Currents | [Apple Music](https://music.apple.com/us/album/currents/1440838039) |
| Chase Atlantic — Chase Atlantic | [Apple Music](https://music.apple.com/us/album/chase-atlantic/1290755604) |
| The Weeknd — House of Balloons | [Apple Music](https://music.apple.com/us/album/house-of-balloons-original/1558941834) |

The original six starter instrumental loops are in public/about/audio. Replace these files with recordings that you have the rights to distribute and synchronize. Playback is opt-in, with volume and automatic chapter crossfades.

## Run

From frontend:

    npm ci
    npm run dev

Visit http://localhost:3000/about.

The Three.js scene is deliberately a lightweight stylized starter environment. Future production assets can replace the procedural props in StudioProps.tsx with optimized, licensed GLB models.
