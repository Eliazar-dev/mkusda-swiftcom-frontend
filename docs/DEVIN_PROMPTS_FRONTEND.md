# Prompts for Devin: frontend

Use together with the backend prompts. Paste Prompt F0 first in every new session.

## Prompt F0: context
This is "swiftcom-frontend": a Next.js 14 (App Router, plain JavaScript) app that is the whole interface of Swiftcom, a
church communication and approvals system (first customer: MKUSDA). It talks to the Django API in "swiftcom-backend"
(already live at <BACKEND_URL>). It is also the admin: there is no Django admin. It was written without being built, so
expect small errors; fix with the smallest change. Do not change the approval rules (they live in the backend). Read README.md.

## Prompt F1: install, build, fix
Run `npm install`, then `npm run build`. Fix every error and warning that stops the build. Then run `npm run dev` and open
every route: /, /login, /verify, /app, /app/new, /app/reports, /app/shared, /app/announcements, /app/admin, /app/staff.
List each fix and why.

## Prompt F2: connect to the backend
Copy .env.example to .env.local and set NEXT_PUBLIC_API_URL to the backend. In the backend set FRONTEND_ORIGINS and
FRONTEND_URL to http://localhost:3000. Sign in as harmony@demo.test (code is in the backend log), then test with Playwright:
(1) send a letter, (2) sign in as hod.music@demo.test and forward it, (3) as elder.gravin@demo.test approve it, (4) open
the stamped PDF, (5) open the public /verify page with the reference, (6) as the sender confirm no timer is shown, and as
the elder confirm the count-up timer is shown. Save the test as e2e/letter-flow.spec.js and show the results.

## Prompt F3: deploy
Create a Vercel project from the frontend repo. Add a Blob store and connect it. Set NEXT_PUBLIC_API_URL,
NEXT_PUBLIC_ORG_SLUG=mkusda and BLOB_READ_WRITE_TOKEN. Deploy, then set the backend's FRONTEND_ORIGINS and FRONTEND_URL
to the live frontend address and redeploy the backend. Open the live site, sign in as the administrator, and open
/app/admin and /app/staff. Confirm uploading a letter file works. Write docs/DEPLOYMENT_NOTES.md with the live addresses
and environment variable names (no values).

## Prompt F4: admin walkthrough
As administrator: rename the organisation, add a ministry under Music, import two units from CSV, assign a new person
to the Music HOD position, then confirm the old person can no longer sign in and a pending letter moved to the new
person. Add a loop rule and confirm it creates a delivery on the target department's "Shared with us" page. Report results.
