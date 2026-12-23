# Model Marketplace — backend

Frontend setup: see [frontend/README.md](frontend/README.md).

## Run locally

Use Python 3.12 (tested), then run these commands from `backend/`:

```sh
python -m venv .venv
```

Activate the environment (`.venv\Scripts\activate` on Windows or
`source .venv/bin/activate` on macOS/Linux), then:

```sh
python -m pip install -r requirements.txt
python -c "import secrets; print(secrets.token_hex(32))"
```

Copy `backend/.env.example` to `backend/.env` and replace `SECRET_KEY` with
your generated secret. Keep `.env` private. The example enables HTTP cookies
for local testing only; use secure cookies and HTTPS in deployment.
Existing secrets shorter than 32 characters must be replaced (doing so
invalidates old JWTs).

```sh
uvicorn app.main:app --reload
```

Open http://127.0.0.1:8000/docs. Create a user via `POST /api/users/signup`,
then log in using `POST /api/users/token` (the `username` form field is the
email address). It sets an HttpOnly cookie, which the browser will send on
subsequent requests. The endpoint returns the user profile, not a bearer token.
The first administrator is still promoted manually in the local database.

### OpenReplay configuration (optional)

Once OpenReplay is deployed, set `OPENREPLAY_BASE_URL` to the instance's API
base URL, `OPENREPLAY_API_KEY` to its organization API key, and
`OPENREPLAY_PORTAL_PROJECT_KEY` to the portal's tracking project key in
`backend/.env`. Keep the organization API key server-side and never expose it
to the browser or commit it to Git. The backend can start without these settings.
The base URL must match the version of the deployed OpenReplay API.

### Existing database

Before upgrading, back up `backend/app/database.db` if you already have data.
On startup, the backend adds the new `department` column to older SQLite
databases if it is missing. Existing users receive `Unspecified` as a
placeholder, and all existing rows and access assignments are kept.
New registrations require a department.

### Run automated tests

From `backend/`, run:

```sh
python -m pip install -r requirements.txt
python -m unittest discover -s tests -v
```

The tests create temporary SQLite databases; they do not touch your real database.

## Deployment note: client IP and rate limiting

The login and signup rate limits use the client's IP address
(get_remote_address). If the app runs behind a proxy or load
balancer (nginx, Docker, a cloud service), every request looks like
it comes from the proxy's IP, so all users would share one limit.

To fix it:
1. The proxy must send the X-Forwarded-For header
   (most proxies do this by default or with one setting).
2. Start uvicorn with the proxy IP it should trust:

   uvicorn app.main:app --proxy-headers --forwarded-allow-ips="PROXY_IP"

Replace PROXY_IP with the real IP of the proxy. Use "*" only if
nobody except the proxy can reach the app directly.


