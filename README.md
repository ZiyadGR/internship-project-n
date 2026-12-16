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


## Plans left
The base: one new table, like a notebook. Each row says who did something, what they did, when, and from which IP, browser and operating system. No location.

Already in your database, nothing to build: the account creation date, the date a solution was given to a user, and the date a solution was added. The admin only needs a route to read them.

Version 1, backend only (my suggestion, you have not confirmed it yet): log signup, login, failed login, logout, and admin actions like role change or delete. Session duration is logout time minus login time. If the user never clicks logout, the session counts as "expired" after 30 minutes, and we mark it differently so the admin knows that number is a maximum. For this we also change /logout so it knows who is calling. We test everything in /docs.

Version 2, needs the frontend: clicks on solutions with their dates and the click count, page visits, and the recent activity list. The click count is just counting the click rows.

Last: the admin dashboard with AdminLTE, built after the data is being recorded.

Two decisions are still open. First, do you want the exact heartbeat for session time in version 2, or only the simple logout or expired version? Second, how a click on a solution should be recorded, which I will ask next.