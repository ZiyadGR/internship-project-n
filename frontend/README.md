# Model Marketplace | OCP Group

This Next.js frontend uses the existing FastAPI service for authentication, authorization and data. It has no server API routes or database. The employee catalog is at `/`. Administrators also have `/admin`, `/admin/users`, `/admin/solutions` and `/admin/access`.

## Run locally

1. Start FastAPI following the repository README. Check the frontend origin in the backend CORS list. Use the same hostname for both services.
2. From `frontend/`, use Node.js 24 and npm. Copy `.env.example` to `.env.local` if the local file is missing. This checkout allows `http://localhost:3000`, so set `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000` and visit [localhost:3000](http://localhost:3000). The example uses `127.0.0.1` for environments that allow that origin.
3. Run the following commands.

```sh
npm ci
npm run dev
```

Register, then sign in. New accounts have the `Default` role. An existing administrator can assign tools or change another user's role. Follow the backend README for the first administrator.

## How the code fits together

- `src/app` defines the routes and layouts. The workspace shell is shared across signed-in pages.
- `src/components/session.tsx` verifies the HttpOnly cookie via `GET /api/users/me` before showing protected pages. It clears private queries on expiry, logout and account changes. FastAPI checks permissions on each request.
- `src/lib/api.ts` contains all 18 typed requests. `models.ts` defines the response shapes and form validation. `queries.ts` groups cache keys for refreshing lists after writes.
- `src/lib/replay.ts` loads the browser SDK after sign-in. With either public setting missing, it does nothing. It masks the DOM by default, suppresses automatic network, console and exception capture, and reports browser errors as a generic event. No identity is sent in custom events.

## OpenReplay check

Use only the exact self-hosted ingestion endpoint and the **public project key** in `NEXT_PUBLIC_OPENREPLAY_INGEST_POINT` and `NEXT_PUBLIC_OPENREPLAY_PROJECT_KEY`. Never use the organization API key. Restart development or rebuild after changing public settings. Use HTTPS for deployment.

With two synthetic accounts, verify the configured host in browser Network. Check the dashboard for one replay across client-side navigation and a separate replay after switching accounts. Compare a fresh login with session restoration. Verify no login or signup fields, personal details, credentials, raw network or console data, or solution URLs appear. Check the launch and confirmed mutation events, then test logout and expiry.

## Verify and serve the production build

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

## Branding

- [OCP Group logo](https://commons.wikimedia.org/wiki/File:OCP_Group.svg), authored by OCP Group.
- [Terraced fields photograph](https://ocpsiteprodsa.blob.core.windows.net/media/2021-06/Rapport%20annuel%20OCP%202018_UK.pdf#page=21), cropped from OCP Group's 2018 Annual Report, page 21. The report does not identify an individual photographer on that page.
