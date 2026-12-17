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


