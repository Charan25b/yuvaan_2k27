# Yuvaan: The Sound Room

The standalone /about experience is a real-time React Three Fiber studio. It keeps the existing site header and all unrelated pages intact. About is last in desktop and mobile navigation.

## Navigation

Select illuminated records, cassette tapes, CDs, the notebook, the turntable or concert pass. Each object performs a camera approach and opens a distinct, non-scrolling world. Back to studio reverses the camera. The collection button is an accessible alternative to direct 3D picking and tracks visits for the current page session. URLs such as /about#pink-floyd can be linked directly.

The original room concept render is served only during loading or when WebGL is unavailable. In fallback mode labelled hotspots and the collection remain functional. The live room uses procedural 3D meshes, textures and lighting, not a flat photo.

## Artwork and music

Real-world album and artist names are references. The default textures are original illustrative placeholders, not reproduced album covers. No artist portraits are used. To supply rights-cleared assets, set an album's optional artwork path in collection.ts (for example, /about/artwork/pink-floyd.webp) and add the file in public/about/artwork. The texture loads onto the physical album sleeve.

The original six starter instrumental loops are in public/about/audio. Replace these files with recordings that you have the rights to distribute and synchronize. Playback is opt-in, with volume and automatic chapter crossfades.

## Run

From frontend:

    npm ci
    npm run dev

Visit http://localhost:3000/about.

The Three.js scene is deliberately a lightweight stylized starter environment. Future production assets can replace the procedural props in StudioProps.tsx with optimized, licensed GLB models.
