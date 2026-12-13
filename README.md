# yt-dl-api

A public YouTube download API for fetching **MP3** and **MP4** streams via short-lived, signed download links.

- **Base URL:** `https://yt-dl-api.faizankhichi.me`
- **Provided by:** [FAK LABS](https://faizankhichi.me/)
- **Web UI:** [ZoraSave](https://zorasave.faizankhichi.me/)

---

## Endpoint

### `GET /`

Resolves a YouTube URL into a downloadable MP3 or MP4 link.

#### Query Parameters

| Parameter | Description | Accepted Values | Default |
|---|---|---|---|
| `url` | YouTube video URL (`watch`, `youtu.be`, `shorts`, or `live`) | Valid YouTube URL | **Required** |
| `format` | Output format | `mp3`, `mp4` | `mp3` |
| `quality` | Audio bitrate (kbps) or video resolution | `mp3`: `128`, `320`<br>`mp4`: `360`, `480`, `720`, `1080` | `128` (for `mp3`)<br>`720` (for `mp4`) |

#### Response Fields

The API returns a JSON payload containing:
- `title` — Video title
- `thumbnail` — Video thumbnail URL
- `downloadUrl` / `directUrl` — Temporary signed download URL (`/dl?...`)
- `expiresAt` — Expiration timestamp for the download link

> **Link Validity & Streaming:** Returned download links stay valid for at least 2–3 hours and support HTTP range requests (allowing resumable downloads and media seeking).

---

## Usage Examples

### cURL

```bash
# Download MP3 (default 128kbps)
curl "https://yt-dl-api.faizankhichi.me/?url=https://youtube.com/watch?v=VIDEO_ID&format=mp3"

# Download MP4 (720p)
curl "https://yt-dl-api.faizankhichi.me/?url=https://youtube.com/watch?v=VIDEO_ID&format=mp4&quality=720"
```

### JavaScript / Node.js (`fetch`)

```javascript
const videoUrl = "https://youtube.com/watch?v=VIDEO_ID";
const params = new URLSearchParams({
  url: videoUrl,
  format: "mp4",
  quality: "720",
});

const response = await fetch(`https://yt-dl-api.faizankhichi.me/?${params}`);
const data = await response.json();

console.log(data.title);
console.log(data.downloadUrl);
console.log("Expires at:", data.expiresAt);
```

### Python (`requests`)

```python
import requests

response = requests.get(
    "https://yt-dl-api.faizankhichi.me/",
    params={
        "url": "https://youtube.com/watch?v=VIDEO_ID",
        "format": "mp3",
        "quality": "320",
    },
)
data = response.json()

print(data["title"])
print(data["downloadUrl"])
print("Expires at:", data["expiresAt"])
```

---

## Health Check

### `GET /health`

Check if the API service is online and operational:

```bash
curl "https://yt-dl-api.faizankhichi.me/health"
```

---

## CORS Support

CORS is enabled (`Access-Control-Allow-Origin: *` for `GET`, `POST`, and `OPTIONS`), so you can call this API directly from frontend web applications as well as backend servers.

## Responsible Use

Please use this API responsibly and respect YouTube's Terms of Service and creators' rights. Only download content you have permission to access and save.

---

Provided by **FAK LABS** — explore more tools at [faizankhichi.me](https://faizankhichi.me/).
```
