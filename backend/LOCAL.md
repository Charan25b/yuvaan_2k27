# Using the festival desk

Open [the staff desk](http://localhost:3000/admin) and sign in. For the first local superadmin, use the email and password in `backend/.env`. If this is a fresh checkout, start with the [deployment guide](../deployment_guide.md).

## Try an edit in two tabs

Open Events in two desk tabs and wait for **Live** in both. Edit an event title in the first tab and save it. The second tab should show the new title without a refresh. Search and pagination stay in place. If you are already editing that record, the desk keeps your input and tells you that the record changed.

Saving updates the database immediately. To put an event on the public site, it needs Published status and an active category. Click **Publish**, wait for the public revision to update, then open the event from the [events page](http://localhost:3000/events). Edits saved during the build stay pending for the next release.

## Follow an inquiry

Send a message from the published [contact page](http://localhost:3000/contact). In the desk, open Inquiries and search for the sender’s email. Staff can mark the inquiry in progress or resolved. The form shows success after the server confirms receipt. A retry with the same submission key records the message once.

The public event registration link also opens the contact form. Staff can check attendance for existing registrations under Registrations. Merchandise sizes on the public site are for browsing and desk pickup.

## Working with festival records

The home schedule and the race schedule have separate programme entries. Check which view you are editing before changing a slot. Staff can also manage teams, sponsors, gallery items, games and points. To correct a score, enter a signed points adjustment and a reason. Standings follow the ledger. Superadmins can change eligible user roles under Users.

If a tab disconnects, it requests changes since its last update. After a long gap it reloads the current records. Losing staff access ends the live session.

## Run the checks

From `backend/`, run `TEST_VIA_GATEWAY=1 npm test` with the local services running to check routing and sign-in. A full browser rehearsal also needs Chromium, Bash, psql, jq, a compiled API, both apps’ dependencies and a PostgreSQL user allowed to create databases.

```sh
CHROME_PATH=/path/to/chromium npm run rehearse
```

The rehearsal creates its own database and preview directory and removes both when it finishes. It uses Redis database 13 and ports 3030 and 8081. Set `REHEARSAL_GATEWAY_PORT` and `REHEARSAL_API_PORT` if those ports are busy. It checks a two-tab edit, publication, a visitor inquiry, access revocation, rollback and recovery from a failed build.
