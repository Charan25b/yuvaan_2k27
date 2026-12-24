# Admin panel

`/admin` edits the website. The content in `lib/data/` and `lib/content/aboutCopy.ts` is the built-in version. The panel stores only what differs from it, so with no database, or no edits, the site shows the built-in content.

It is separate from the festival backend in `../backend`. Do not point it at the game database.

## Try it locally

Run `npm run dev` and open `/admin`. Without `SITE_DATABASE_URL` it keeps its data in `.data/site-panel`, which git ignores.

## Put it online

1. Create a Postgres database for the website, for example a free Supabase project. Copy the connection string of its transaction pooler.
2. In the hosting settings (Vercel, Render or Netlify), add these environment variables, available to both builds and functions:
   - `SITE_DATABASE_URL`: the connection string
   - `ADMIN_SETUP_CODE`: a long random phrase
3. Deploy, open `/admin`, and create the owner account with the setup code. Do this straight after the deploy.
4. Add other staff under Staff and account. Editors change content and read messages. Owners also manage staff.

Tables are created on first use in a schema named `site_panel`.

## Changing the code

- After editing text in `app/about/worlds`, run `node scripts/about-copy.mjs`. A test fails if the list is out of date.
- New editable lists and fields go in `app/admin/sections.ts`.
- The game button uses the address in Page text, then `NEXT_PUBLIC_GAME_WORLD_URL`, then the default in `lib/gameWorld.ts`.
