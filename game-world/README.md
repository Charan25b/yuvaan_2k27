# Yuvaan 2027 — The Game World

A standalone, responsive browser arcade for IIIT Guwahati, built with React, Vinext and a Cloudflare Worker. A D1 database stores the player, game and inventory records. The festival frontend and API continue to run independently.

## Run from a fresh checkout

Use Node 22.13 or newer. Run these commands inside the game-world directory.

```sh
npm run install:ci
npm run build
npm run db:local
npm run dev -- --hostname 127.0.0.1
```

The local URL is http://127.0.0.1:5173/. Run db:local once for a new local database. It applies both migrations to ignored Wrangler state. If you already have the original database, run `npm run db:avatars` once instead. This adds the avatars table without changing existing players, scores or inventory. Subsequent launches only need the dev command. Use npm start for a built worker preview. Only the development server simulates ChatGPT sign-in on loopback. This test account is shared across local browser sessions.

To test festival entry, run npm run dev in the sibling frontend directory on port 3000. Both Game Site Entry buttons open port 5173 in development. To connect a deployed game host, set NEXT_PUBLIC_GAME_WORLD_URL on the festival frontend to the complete game URL before building. Without that variable the original announcement remains in public builds. The festival and game sites can be released separately.

## Verification

```sh
npm test
npm run typecheck
npm run lint
npm run build
```

In development, join via My Profile, then open Campus Quest. The demo poster link for the first level is http://127.0.0.1:5173/#checkpoint=DEMO-1. Alternatively enter DEMO-1 in the form. Each subsequent level requires reaching the preceding official cap and using a new poster code. Each game accepts taps, clicks and Space. Playing for a credit charges at round start, including abandoned rounds. A practice round only affects personal statistics. Signed-out bests stay on the current device.

## Content and configuration

- The Yuvaan brochure supplies the three playable titles. The accompanying concept document uses CyberStack as a working title and leaves the third game open. The brochure's TowerStack and Campus Cricket fill those slots.
- lib/festival.json contains copies of the ten events, merchandise and factions from frontend/lib/data/festivalData.ts. The data travels with this standalone app. Refresh it when the festival changes. Registration links go to the existing festival. The logo and footer return to the hosted intro.
- lib/rules.ts controls provisional credit amounts, multipliers, official caps, characters, and preview rewards. lib/engine.ts contains the tick-based simulation used in the browser and on the server. app/Arcade.tsx draws the games, app/Portal.tsx handles the dashboard and dialogs, app/globals.css sets breakpoints and colors, and ART.md describes the original artwork.
- app/api/world/route.ts calculates scores by replaying input events for one-use sessions. The wallet sums credited point awards minus spending. Official points use the cap at round start and are independent of the wallet. Rankings include ties. Statistics count completed server rounds. Signed-out practice is local only.
- The production runtime requires a trusted identity gateway that injects the authenticated ChatGPT headers. Use the Sites runtime or replace this adapter with verified server sessions before hosting elsewhere. The existing festival backend uses a different account and credit model. The preview has its own accounts and database.
- Add new DB migrations with npm run db:generate. Never change applied migrations. The hosting manifest declares the DB binding. A hosted deployment uses a database separate from the local one. Apply `drizzle/0001_avatars.sql` to existing hosted databases before rolling out profile pictures.

## Before a public competition

Use a fresh competition database with confirmed game rules. By default the preview starts credit accrual on first registration, enables sample poster codes and issues clearly marked preview inventory entries. Set LAUNCH_IST to the agreed YYYY-MM-DD date and set the secret QUEST_CODES to six unique comma-separated codes in level order. The launch date disables demo codes and preview redemptions. Use QR links with the fragment #checkpoint= followed by the URL-encoded code. Never commit production poster codes. QR links can be forwarded and do not prove physical presence.

Confirm the eligible reward catalogue, sponsor and festival ticket inventory, prices, official caps and prize terms with the organizers. No real payment, coupon fulfillment, email delivery or venue QR pass is issued. Razorpay and ticket issuance need a verified merchant account, signed payment confirmation, mail delivery and a gate-verification service. Before a prize-bearing rollout, add operational monitoring, rate limits, anti-automation checks and a privacy/retention policy. Server replay verifies the outcome of inputs and cannot distinguish all automated play.
