# kassa-relay

CoinRemitter API relay for Kassa.

Kassa's backend runs on Cloudflare Workers, and CoinRemitter's edge blocks
Cloudflare Workers' IPs (HTTP 403 / error 1020). This tiny relay runs on a normal
(non-Cloudflare) host and forwards Kassa's Worker requests to CoinRemitter.

## Run
- Start command: `node coinremitter-proxy.js`
- Env var: `PROXY_SECRET` — a shared secret; must match the Worker's
  `COINREMITTER_PROXY_SECRET`.
- Health check: `GET /health` → `{"ok":true,"relay":"coinremitter"}`

Only forwards to `api.coinremitter.com/v1` and requires the `x-proxy-secret`
header, so it is not an open proxy.
