# yt-dl-api

YouTube download API on Cloudflare Workers — mp3/mp4 with signed download links.

**Live:** https://yt-dl-api.faizankhichi.me/
**By:** [FAK LABS](https://faizankhichi.me/) · Downloader UI: [ZoraSave](https://zorasave.faizankhichi.me/)

A single Worker (`worker.js`, no build step, no dependencies) that resolves a
YouTube URL to a downloadable mp3/mp4 through several upstream sources with
automatic fallback, then hands back a short-lived signed download link instead
of the raw upstream URL.

## Endpoints

### `GET /?url=<youtube-url>&format=mp3|mp4&quality=<q>`

Resolve a video to a download.

| Param | Values | Default |
|---|---|---|
| `url` | YouTube watch / youtu.be / shorts / live URL | — (required) |
| `format` | `mp3`, `mp4` | `mp3` |
| `quality` | mp3: `128`, `320` · mp4: `360`, `480`, `720`, `1080` | `128` / `720` |

```bash
curl "https://yt-dl-api.faizankhichi.me/?url=https://youtube.com/watch?v=VIDEO_ID&format=mp3"
curl "https://yt-dl-api.faizankhichi.me/?url=https://youtube.com/watch?v=VIDEO_ID&format=mp4&quality=720"
```

Returns JSON with title, thumbnail, and `downloadUrl` / `directUrl` — a signed
`/dl` link (see below) plus `expiresAt`. Responses are edge-cached for 1 hour;
signed links live 3 hours, so a cached response always has at least 2 hours of
link validity left.

### `GET /dl?...` (signed)

Streams the file. Links are HMAC-signed with the `DL_SIGN_SECRET` Worker
secret and carry an expiry — unsigned, tampered, or expired links are refused.
Supports range requests, so downloads can resume / seek.

### `GET /health`

```json
{ "status": "ok", "version": "2.1.0", "apis": 6, "keys": 0 }
```

CORS is open (`Access-Control-Allow-Origin: *`, GET/POST/OPTIONS), so browser
apps can call the API directly. There is no rate limiting — if you deploy your
own copy, consider adding some before sharing it widely.

## Deploy your own

Requirements: a Cloudflare account and [Wrangler](https://developers.cloudflare.com/workers/wrangler/).

```bash
git clone https://github.com/faizanahmadkhichi/yt-dl-api.git
cd yt-dl-api

# Required secrets (never commit these):
wrangler secret put DL_SIGN_SECRET   # any long random string; signs /dl links
wrangler secret put ASITHA_KEYS      # JSON array or comma-separated upstream API keys

wrangler deploy
```

- `DL_SIGN_SECRET` — without it, signed links cannot be issued/verified.
- `ASITHA_KEYS` — keys for the Asitha upstream, rotated round-robin. Without
  it that one source is skipped and the remaining upstreams still serve.
  Example value: `["key1","key2"]` or `key1,key2`.

Edit `wrangler.toml` to change the Worker name or route (the shipped route is
the `yt-dl-api.faizankhichi.me` custom domain).

## Notes

- Upstream sources are third-party services; availability and quality vary,
  which is why the Worker tries several in order and returns the first success.
- Use responsibly and respect YouTube's Terms of Service and creators' rights.
  Download only content you have the right to download.

---

Built by **FAK LABS** — more at [faizankhichi.me](https://faizankhichi.me/).
