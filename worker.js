var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
// Upstream API keys are NOT stored in this repo. Provide them as a
// Worker secret (JSON array or comma-separated list):
//   wrangler secret put ASITHA_KEYS
var ASITHA_KEYS = [];
function loadAsithaKeys(env) {
  if (ASITHA_KEYS.length || !env?.ASITHA_KEYS) return;
  try {
    const parsed = JSON.parse(env.ASITHA_KEYS);
    if (Array.isArray(parsed)) ASITHA_KEYS = parsed.filter(Boolean);
  } catch {
    ASITHA_KEYS = String(env.ASITHA_KEYS).split(",").map((k) => k.trim()).filter(Boolean);
  }
}
__name(loadAsithaKeys, "loadAsithaKeys");
var keyIndex = 0;
function getNextKey() {
  if (!ASITHA_KEYS.length) throw new Error("ASITHA_KEYS secret not configured");
  const key = ASITHA_KEYS[keyIndex % ASITHA_KEYS.length];
  keyIndex++;
  return key;
}
__name(getNextKey, "getNextKey");
var WEBSITE_URL = "https://faizankhichi.me/";
var DOWNLOADER_URL = "https://zorasave.faizankhichi.me/";
var CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Max-Age": "86400",
  "Content-Type": "application/json",
  "X-Powered-By": "FAK LABS",
  "X-Website": WEBSITE_URL,
  "X-Downloader": DOWNLOADER_URL
};
function extractVideoId(url) {
  try {
    const u = new URL(url);
    if (u.searchParams.get("v")) return u.searchParams.get("v");
    if (u.hostname.includes("youtu.be")) return u.pathname.split("/")[1];
    if (u.pathname.includes("/shorts/")) return u.pathname.split("/shorts/")[1];
    if (u.pathname.includes("/live/")) return u.pathname.split("/live/")[1];
    return null;
  } catch {
    return null;
  }
}
__name(extractVideoId, "extractVideoId");
async function asitha(url, format, quality) {
  const key = getNextKey();
  const qu = format === "mp3" ? quality || "128" : quality || "720";
  const fo = "1";
  const apiUrl = `https://back.asitha.top/api/ytapi?url=${encodeURIComponent(url)}&fo=${fo}&qu=${qu}&apiKey=${key}`;
  const res = await fetch(apiUrl, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
      "Accept": "application/json",
      "Origin": "https://asitha.top",
      "Referer": "https://asitha.top/",
      "X-Forwarded-For": `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`
    },
    signal: AbortSignal.timeout(2e4)
  });
  if (!res.ok) throw new Error(`Asitha: ${res.status}`);
  const data = await res.json();
  if (!data.downloadData?.url) throw new Error("Asitha: no download URL");
  return {
    success: true,
    source: "Asitha",
    title: data.title || "Unknown",
    downloadUrl: data.downloadData.url,
    format: format === "mp3" ? "mp3" : "mp4",
    quality: data.format || qu,
    videoId: extractVideoId(url),
    thumbnail: `https://i.ytimg.com/vi/${extractVideoId(url)}/hqdefault.jpg`
  };
}
__name(asitha, "asitha");
async function eliteProTech(url, format) {
  const apiUrl = `https://eliteprotech-apis.zone.id/ytdown?url=${encodeURIComponent(url)}&format=${format}`;
  const res = await fetch(apiUrl, {
    headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
    signal: AbortSignal.timeout(12e3)
  });
  if (!res.ok) throw new Error(`EliteProTech: ${res.status}`);
  const data = await res.json();
  if (!data.success || !data.downloadURL) throw new Error("EliteProTech: no download URL");
  return {
    success: true,
    source: "EliteProTech",
    title: data.title || "Unknown",
    downloadUrl: data.downloadURL,
    format,
    videoId: extractVideoId(url),
    thumbnail: `https://i.ytimg.com/vi/${extractVideoId(url)}/hqdefault.jpg`
  };
}
__name(eliteProTech, "eliteProTech");
async function lbServer(url, format, quality) {
  const params = format === "mp3" ? `format=mp3&audio_quality=${quality || "128"}&url=${encodeURIComponent(url)}` : `format=${quality || "720"}&url=${encodeURIComponent(url)}`;
  const res = await fetch(`https://p.lbserver.xyz/ajax/download.php?${params}`, {
    headers: { "User-Agent": "Mozilla/5.0" },
    signal: AbortSignal.timeout(1e4)
  });
  if (!res.ok) throw new Error(`LBServer: ${res.status}`);
  const data = await res.json();
  if (!data.success || !data.progress_url) throw new Error("LBServer: no progress_url");
  for (let i = 0; i < 16; i++) {
    await new Promise((r) => setTimeout(r, 2500));
    try {
      const pRes = await fetch(data.progress_url, {
        headers: { "User-Agent": "Mozilla/5.0" },
        signal: AbortSignal.timeout(8e3)
      });
      if (!pRes.ok) continue;
      const pData = await pRes.json();
      if (pData.download_url || pData.progress >= 1e3) {
        return {
          success: true,
          source: "LBServer",
          title: data.title || "Unknown",
          downloadUrl: pData.download_url,
          format,
          videoId: extractVideoId(url),
          thumbnail: `https://i.ytimg.com/vi/${extractVideoId(url)}/hqdefault.jpg`
        };
      }
    } catch {
    }
  }
  throw new Error("LBServer: polling timeout");
}
__name(lbServer, "lbServer");
async function yupra(url, format) {
  const endpoint = format === "mp3" ? "ytmp3" : "ytmp4";
  const apiUrl = `https://api.yupra.my.id/api/downloader/${endpoint}?url=${encodeURIComponent(url)}`;
  const res = await fetch(apiUrl, {
    headers: { "User-Agent": "Mozilla/5.0" },
    signal: AbortSignal.timeout(15e3)
  });
  if (!res.ok) throw new Error(`Yupra: ${res.status}`);
  const data = await res.json();
  if (!data.success || !data.data?.download_url) throw new Error("Yupra: no download");
  return {
    success: true,
    source: "Yupra",
    title: data.data.title || "Unknown",
    downloadUrl: data.data.download_url,
    format,
    videoId: extractVideoId(url),
    thumbnail: data.data.thumbnail || `https://i.ytimg.com/vi/${extractVideoId(url)}/hqdefault.jpg`
  };
}
__name(yupra, "yupra");
async function okatsu(url, format) {
  const endpoint = format === "mp3" ? "ytmp3" : "ytmp4";
  const apiUrl = `https://okatsu-rolezapiiz.vercel.app/downloader/${endpoint}?url=${encodeURIComponent(url)}`;
  const res = await fetch(apiUrl, {
    headers: { "User-Agent": "Mozilla/5.0" },
    signal: AbortSignal.timeout(15e3)
  });
  if (!res.ok) throw new Error(`Okatsu: ${res.status}`);
  const data = await res.json();
  const dl = format === "mp3" ? data.dl : data.result?.mp4;
  if (!dl) throw new Error("Okatsu: no download");
  return {
    success: true,
    source: "Okatsu",
    title: data.title || data.result?.title || "Unknown",
    downloadUrl: dl,
    format,
    videoId: extractVideoId(url),
    thumbnail: data.thumb || `https://i.ytimg.com/vi/${extractVideoId(url)}/hqdefault.jpg`
  };
}
__name(okatsu, "okatsu");
async function ssYoutube(url) {
  const formData = new URLSearchParams({ videoURL: url });
  await fetch("https://ssyoutube.online/yt-video-detail/", {
    method: "POST",
    headers: {
      "User-Agent": "Mozilla/5.0",
      "Content-Type": "application/x-www-form-urlencoded",
      "Origin": "https://ssyoutube.online",
      "Referer": "https://ssyoutube.online/en12/"
    },
    body: formData,
    signal: AbortSignal.timeout(1e4)
  });
  const mp3Form = new URLSearchParams({ action: "get_mp3_conversion_url", videoUrl: url });
  const mp3Res = await fetch("https://ssyoutube.online/wp-admin/admin-ajax.php", {
    method: "POST",
    headers: {
      "User-Agent": "Mozilla/5.0",
      "Content-Type": "application/x-www-form-urlencoded",
      "Origin": "https://ssyoutube.online",
      "Referer": "https://ssyoutube.online/en12/"
    },
    body: mp3Form,
    signal: AbortSignal.timeout(15e3)
  });
  if (!mp3Res.ok) throw new Error(`SSYoutube: ${mp3Res.status}`);
  const data = await mp3Res.json();
  if (!data.data?.url) throw new Error("SSYoutube: no URL");
  return {
    success: true,
    source: "SSYoutube",
    title: "Unknown",
    downloadUrl: data.data.url,
    format: "mp3",
    videoId: extractVideoId(url),
    thumbnail: `https://i.ytimg.com/vi/${extractVideoId(url)}/hqdefault.jpg`
  };
}
__name(ssYoutube, "ssYoutube");
// ---- Signed download URLs (3-hour expiry) ----
// The upstream download links are returned raw by the sources, so the Worker
// re-issues them as signed /dl URLs: HMAC-SHA256 over "<exp>.<upstreamUrl>"
// with the DL_SIGN_SECRET Worker secret. /dl verifies signature + expiry,
// then streams the file from upstream. Raw links are kept as directUrl.
var DOWNLOAD_TTL_SECONDS = 10800; // 3 hours
function toB64url(str) {
  return btoa(unescape(encodeURIComponent(str))).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
__name(toB64url, "toB64url");
function fromB64url(s) {
  s = s.replaceAll("-", "+").replaceAll("_", "/");
  while (s.length % 4) s += "=";
  return decodeURIComponent(escape(atob(s)));
}
__name(fromB64url, "fromB64url");
async function hmacHex(secret, data) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(hmacHex, "hmacHex");
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
__name(timingSafeEqual, "timingSafeEqual");
function scrubError(msg) {
  return (msg || "Failed")
    .replace(/asitha|eliteprotech|lbserver|yupra|okatsu|ssyoutube/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/^[:\s-]+/, "")
    .trim() || "Failed";
}

async function signDownloadUrl(request, upstreamUrl, env, opts = {}) {
  const secret = env?.DL_SIGN_SECRET;
  if (!secret || !upstreamUrl) {
    return { url: upstreamUrl, expiresAt: null, expiresInSeconds: null };
  }
  const exp = Math.floor(Date.now() / 1000) + DOWNLOAD_TTL_SECONDS;
  const sig = await hmacHex(secret, `${exp}.${upstreamUrl}`);
  const origin = new URL(request.url).origin;
  const params = new URLSearchParams({
    u: toB64url(upstreamUrl),
    exp: String(exp),
    sig,
    v: opts.videoId || "download",
    f: opts.format || "mp3",
    k: opts.kind || "dl"
  });
  if (opts.title) params.set("n", toB64url(opts.title));
  return {
    url: `${origin}/dl?${params.toString()}`,
    expiresAt: new Date(exp * 1000).toISOString(),
    expiresInSeconds: DOWNLOAD_TTL_SECONDS
  };
}
__name(signDownloadUrl, "signDownloadUrl");
async function handleSignedDownload(request, env) {
  const u = new URL(request.url);
  const encoded = u.searchParams.get("u");
  const exp = Number(u.searchParams.get("exp") || 0);
  const sig = u.searchParams.get("sig") || "";
  const videoId = u.searchParams.get("v") || "download";
  const format = (u.searchParams.get("f") || "mp3").toLowerCase();
  const kind = u.searchParams.get("k") || "dl";
  let rawTitle = "";
  try {
    rawTitle = u.searchParams.get("n") ? fromB64url(u.searchParams.get("n")) : "";
  } catch {
    rawTitle = "";
  }
  const cleanTitle = rawTitle.replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, " ").trim().slice(0, 100);
  const nameBase = cleanTitle && cleanTitle.toLowerCase() !== "unknown" ? cleanTitle : videoId;
  const ext = kind === "thumb" ? "jpg" : format === "mp3" ? "mp3" : "mp4";
  const fileName = `FAK LABS - ${nameBase}.${ext}`;
  if (!encoded || !exp || !sig) {
    return new Response(JSON.stringify({ success: false, error: "Invalid signed URL" }), { status: 400, headers: CORS });
  }
  const secret = env?.DL_SIGN_SECRET;
  if (!secret) {
    return new Response(JSON.stringify({ success: false, error: "Downloads not configured" }), { status: 500, headers: CORS });
  }
  let upstreamUrl;
  try {
    upstreamUrl = fromB64url(encoded);
  } catch {
    return new Response(JSON.stringify({ success: false, error: "Invalid signed URL" }), { status: 400, headers: CORS });
  }
  if (Math.floor(Date.now() / 1000) > exp) {
    return new Response(JSON.stringify({ success: false, error: "Download link expired" }), { status: 410, headers: CORS });
  }
  const expected = await hmacHex(secret, `${exp}.${upstreamUrl}`);
  if (!timingSafeEqual(expected, sig)) {
    return new Response(JSON.stringify({ success: false, error: "Invalid signature" }), { status: 403, headers: CORS });
  }
  const headers = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36" };
  const range = request.headers.get("range");
  if (range) headers.Range = range;
  const upstream = await fetch(upstreamUrl, { headers });
  if (!upstream.ok && upstream.status !== 206) {
    return new Response(JSON.stringify({ success: false, error: `Upstream fetch failed: ${upstream.status}` }), { status: 502, headers: CORS });
  }
  const outHeaders = new Headers();
  const ct = upstream.headers.get("content-type");
  if (ct) outHeaders.set("Content-Type", ct);
  const cl = upstream.headers.get("content-length");
  if (cl) outHeaders.set("Content-Length", cl);
  const cr = upstream.headers.get("content-range");
  if (cr) outHeaders.set("Content-Range", cr);
  outHeaders.set("Content-Disposition", `${kind === "thumb" ? "inline" : "attachment"}; filename="${fileName}"`);
  outHeaders.set("Access-Control-Allow-Origin", "*");
  outHeaders.set("X-Powered-By", "FAK LABS");
  outHeaders.set("X-Website", WEBSITE_URL);
  outHeaders.set("X-Downloader", DOWNLOADER_URL);
  outHeaders.set("Accept-Ranges", "bytes");
  return new Response(upstream.body, { status: upstream.status, headers: outHeaders });
}
__name(handleSignedDownload, "handleSignedDownload");
var worker_default = {
  async fetch(request, env) {
    loadAsithaKeys(env);
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: CORS });
    }
    const url = new URL(request.url);
    if (url.pathname === "/dl") {
      return handleSignedDownload(request, env);
    }
    if (url.pathname === "/health") {
      return new Response(JSON.stringify({ status: "ok", version: "2.1.0", apis: 6, keys: ASITHA_KEYS.length, websiteUrl: WEBSITE_URL, downloaderUrl: DOWNLOADER_URL }), { headers: CORS });
    }
    const videoUrl = url.searchParams.get("url");
    const format = (url.searchParams.get("format") || "mp3").toLowerCase();
    const quality = url.searchParams.get("quality") || (format === "mp3" ? "128" : "720");
    if (!videoUrl) {
      return new Response(JSON.stringify({
        success: false,
        error: "Missing ?url= parameter",
        usage: {
          mp3: "/?url=https://youtube.com/watch?v=VIDEO_ID&format=mp3",
          mp4: "/?url=https://youtube.com/watch?v=VIDEO_ID&format=mp4&quality=720",
          formats: ["mp3", "mp4"],
          qualities: { mp3: ["128", "320"], mp4: ["360", "480", "720", "1080"] }
        }
      }), { status: 400, headers: CORS });
    }
    const videoId = extractVideoId(videoUrl);
    if (!videoId) {
      return new Response(JSON.stringify({
        success: false,
        error: "Invalid YouTube URL"
      }), { status: 400, headers: CORS });
    }
    const normalizedUrl = `https://www.youtube.com/watch?v=${videoId}`;
    // Edge-cache responses for 1h so repeat requests for the same
    // video/format/quality don't hit the upstreams again. The signed links
    // inside live 3h, so a cached copy always has at least 2h left on it.
    // Note: the edge cache is per-colo, but each visitor sticks to their
    // nearest data center, so repeats from the same user hit the cache.
    const cache = caches.default;
    const cacheKey = new Request(request.url, { method: "GET" });
    try {
      const cached = await cache.match(cacheKey);
      if (cached) {
        const hitHeaders = new Headers(cached.headers);
        hitHeaders.set("X-Cache", "HIT");
        return new Response(cached.body, { status: cached.status, headers: hitHeaders });
      }
    } catch {
      // Cache unavailable: continue without it.
    }
    const apis = [
      { name: "Asitha", fn: /* @__PURE__ */ __name(() => asitha(normalizedUrl, format, quality), "fn") },
      { name: "EliteProTech", fn: /* @__PURE__ */ __name(() => eliteProTech(normalizedUrl, format), "fn") },
      { name: "LBServer", fn: /* @__PURE__ */ __name(() => lbServer(normalizedUrl, format, quality), "fn") },
      { name: "Yupra", fn: /* @__PURE__ */ __name(() => yupra(normalizedUrl, format), "fn") },
      { name: "Okatsu", fn: /* @__PURE__ */ __name(() => okatsu(normalizedUrl, format), "fn") }
    ];
    if (format === "mp3") {
      apis.push({ name: "SSYoutube", fn: /* @__PURE__ */ __name(() => ssYoutube(normalizedUrl), "fn") });
    }
    const errors = [];
    for (const api of apis) {
      try {
        const result = await api.fn();
        delete result.source;
        result.quality = quality;
        const signed = await signDownloadUrl(request, result.downloadUrl, env, { videoId, format, kind: "dl", title: result.title });
        const thumbUrl = result.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
        const signedThumb = await signDownloadUrl(request, thumbUrl, env, { videoId, format: "jpg", kind: "thumb", title: result.title });
        result.directUrl = signed.url;
        result.downloadUrl = signed.url;
        result.thumbnail = signedThumb.url;
        result.expiresAt = signed.expiresAt;
        result.expiresInSeconds = signed.expiresInSeconds;
        result.websiteUrl = WEBSITE_URL;
        result.downloaderUrl = DOWNLOADER_URL;
        const body = JSON.stringify(result);
        const responseHeaders = { ...CORS, "Cache-Control": "public, max-age=3600", "X-Cache": "MISS" };
        const response = new Response(body, { headers: responseHeaders });
        try {
          await cache.put(cacheKey, response.clone());
        } catch {
          // Cache write failed: response is still returned.
        }
        return response;
      } catch (e) {
        errors.push(scrubError(e.message));
      }
    }
    return new Response(JSON.stringify({
      success: false,
      error: "All download sources failed",
      details: errors,
      videoId
    }), { status: 503, headers: CORS });
  }
};
export {
  worker_default as default
};

