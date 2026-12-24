# Deploy the Yuvaan festival site

## Public website on Netlify

`netlify.toml` builds `frontend/` with Node 24. The website works without the backend described further down.

1. In Netlify, check **Project configuration > Build & deploy** for the repository and branch that publish the site.
2. Add `SITE_DATABASE_URL` and `ADMIN_SETUP_CODE`, as described in `frontend/docs/admin-panel.md`. Without them the contact form cannot save messages and `/admin` stays closed.
3. Deploy, then open `/admin` and create the owner account straight away.
4. Check `/`, `/intro`, `/schedule` and `/contact`. Send a test message and find it in the panel.

Netlify's `URL` setting supplies the address used in share links and the sitemap, so a custom domain needs no code change. To undo a bad release, publish an earlier deploy from the Deploys page.

## Festival backend on a Linux machine

This guide brings up a database-backed festival site on a Linux machine. Visitors and staff use the same address, `http://localhost:3000`. The gateway sends public pages to the current Next.js release and sends `/admin` and `/api/v1` to Express.

## First installation

Install Node.js 24 or newer, npm, Docker and the Docker Compose plugin. From the repository root, run the following commands.

```sh
cd backend
node scripts/init-local-env.mjs
docker compose up -d --wait
npm ci
npm --prefix ../frontend ci
npx --no-install prisma generate --config prisma7.config.ts
npx --no-install prisma migrate deploy --config prisma7.config.ts
npm run build
npm run bootstrap:superadmin
```

The initializer creates `backend/.env` on the first run. Keep that file private. The first staff login uses its `SUPERADMIN_EMAIL` and `SUPERADMIN_PASSWORD`. If you are reconnecting an existing PostgreSQL volume, use the password that created it. For real email delivery, set `RESEND_API_KEY` and `EMAIL_FROM` to your sending account and address.

Import the festival listings once you know the date of day one. The example uses February 1 in Asia/Kolkata. Imported events start as drafts. Running the importer again picks up new entries and preserves staff edits and deletions.

```sh
FESTIVAL_DAY_ONE=2027-02-01 npm run import:festival
```

## Start the site

Open two terminals in `backend/`. Run `npm start` in the first and `npm run gateway` in the second. Keep both running. Once the gateway reports that it is listening, use a third terminal in `backend/` to publish the first public release.

```sh
npm run publish:site
curl -fsS http://localhost:3000/api/v1/health
```

Open [the public site](http://localhost:3000/) and [the staff desk](http://localhost:3000/admin). A successful health check reports that the database is connected. To see a public event detail page on a fresh install, open a future event in the desk, change its status to Published and click Publish. The public release needs at least one race schedule slot on each of the two festival days.

## Updates, rollback and shutdown

Before updating an existing installation, back up PostgreSQL, the environment file and the release directory. Install dependencies from both lockfiles, generate the Prisma client, apply pending migrations and rebuild the API with the commands above. Restart the API and gateway. The gateway reads `backend/.preview/releases.json` and serves the last active release. Use Publish when you are ready to release new public content or frontend code. The CLI command `npm run publish:site` can rebuild after a code-only update.

If a publish fails, the previous site stays online. If a successful release needs to be withdrawn, choose **Roll back** in the desk. This switches the public build and keeps the edits in PostgreSQL. If you override `PREVIEW_ROOT`, give the API, CLI and gateway the same persistent directory.

Stop the API and gateway with Ctrl+C in their terminals. Run `docker compose stop` in `backend/` to stop PostgreSQL and Redis and keep their data volumes.

## Hosting and verification

The supplied gateway accepts a loopback HTTP origin. For a remote test, run `ssh -L 3000:127.0.0.1:3000 user@host` on your computer and open localhost:3000 there. A public domain requires gateway support for the external HTTPS origin, TLS termination, and Express proxy settings that allow secure session cookies behind that proxy. Verify sign-in, CSRF-protected writes and the live stream through the public URL before opening access. The GitHub workflow verifies builds and browser behavior. Publishing a release is a separate operator action.

For a full rehearsal, follow the [local testing notes](backend/LOCAL.md).
