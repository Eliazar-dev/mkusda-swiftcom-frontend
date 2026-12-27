# Swiftcom frontend

React (Next.js 14, App Router) app for Swiftcom, first used as the **MKUSDA Communication Desk**.
It is the screen for every desk **and** the admin: there is no Django admin. Plain JavaScript, no UI libraries.

## Screens
- Public: home with announcements, **verify a letter** (`/verify`, also the QR link), sign-in with password and 6-digit code.
- Signed in (menu changes with the person's role):
  - Dashboard: stats, "needs your decision" with live count-up timers (approvers only), all requests.
  - New request: letter (upload the sent letter, theme), speaker, poster request (late warning under 7 days),
    treasury ticket (HODs), finished poster upload (Multimedia).
  - Request page: timeline, attachments, stamped PDF, decision buttons (the backend says which are allowed).
  - Reports: weekly and monthly, pie charts and rankings. Shared with us (loop deliveries, acknowledge). Announcements.
  - **Admin:** organisation name, logo and timers; departments and ministries (add, rename, switch off, import);
    people and positions (assign, acting, end term); loop rules.
  - **Swiftcom staff:** create and manage customer organisations, plans and status.

## Run locally
```bash
npm install
cp .env.example .env.local     # set NEXT_PUBLIC_API_URL to the backend address
npm run dev                    # http://localhost:3000
```
The backend must allow this address: set `FRONTEND_ORIGINS=http://localhost:3000` and `FRONTEND_URL` there.
Demo sign-in (from `seed_mkusda --demo`): `harmony@demo.test` / `ChangeMe123!`; the code is printed in the backend console.

## Deploy on Vercel
1. Import this repo as a separate Vercel project (framework: Next.js).
2. Environment variables: `NEXT_PUBLIC_API_URL` (live backend), `NEXT_PUBLIC_ORG_SLUG`, and `BLOB_READ_WRITE_TOKEN`
   (Storage > Blob > create store, connect it to the project).
3. In the **backend** project set `FRONTEND_ORIGINS` and `FRONTEND_URL` to the live frontend address and redeploy it.
4. Open the site, sign in, send a test letter.

## SaaS notes
One deployment serves one organisation's branding via `NEXT_PUBLIC_ORG_SLUG`. Add a custom domain per customer by
deploying the same code as another Vercel project with that customer's slug; data stays separated by the backend.

## Known limits
- Written without being built here (no network): run `npm run build` first and fix anything it reports.
- Rename uses a simple browser prompt. Uploads are limited to 4 MB and links to files are public but unguessable.
- Tokens are kept in the browser (localStorage). Sign-in codes are required, and sessions refresh automatically.
