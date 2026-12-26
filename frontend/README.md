This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Schedule and merchandise assets

`public/schedule` holds the race track's surfaces, all Poly Haven CC0: tree renders (Island Tree 01 and 02, Jacaranda Tree, Tree Small 02) packed into one five-cell atlas, Asphalt Pit Lane, Aerial Grass Rock as a greyscale detail map, and Kloofendal 48d Partly Cloudy (Pure Sky) for the background and reflections. Trees are three crossed cards per instance and their shader keeps the upward normal on both faces. The sun's shadow map is rendered once per circuit; the car carries its own soft shadow.

The Lightning McQueen model is by Tri.Core.Teamworks, CC BY 4.0, credited in the schedule footer. The shirt in `public/merchandise/coming-soon.jpg` is "Ringflash Tshirt Blank Template" by THOR, CC BY 2.0, tinted and printed.

## 3D shadows

The studio on `/about` and the track on `/schedule` share `components/three`.

- `softShadows.ts` replaces the basic shadow filter in three.js with one that measures how far each shadow is from the object casting it, so shadows are sharp at the contact point and soften with distance. It matches text inside `ShaderChunk.shadowmap_pars_fragment`; if a three.js update changes that text, both scenes fall back to standard PCF shadows. Check the shadows after upgrading three.js.
- `ContactShading.tsx` darkens creases and contact points with N8AO (`n8ao`, which needs `postprocessing` installed).
- If the frame rate stays below 28, the resolution drops first and the contact shading is then switched off. On the track this also stops the live car shadow. Phones load neither.
- The studio only draws when something changes: a pointer move, a drag, an item playing in, or a slow heartbeat that catches late textures. Anything new that animates there must call `invalidate()` each frame.
- `Merged.tsx` joins the static furniture into a few meshes when it mounts, so nothing inside it can move or be clicked. `Painter.tsx` waits for the models, compiles the shaders in the background and then draws the first frame.
- Shader error checks are off in production because reading the logs blocked the page for seconds. They stay on in development.
- Any new lit mesh in the studio needs `receiveShadow`, otherwise the sun lights it through the wall.
