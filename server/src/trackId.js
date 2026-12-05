const SHORT_HOSTS = ["spotify.link", "spotify.app.link"];
const TRACK_URL = /open\.spotify\.com\/(?:intl-[a-z]{2}\/)?track\/([A-Za-z0-9]+)/;

function hostOf(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? parsed.hostname : null;
  } catch {
    return null;
  }
}

/**
 * Follows a spotify.link short URL. Every hop must stay on a Spotify host so the
 * server cannot be used to request arbitrary addresses.
 */
async function resolveShortLink(url, fetchImpl = fetch) {
  let current = url;
  for (let hop = 0; hop < 5; hop += 1) {
    const host = hostOf(current);
    if (!SHORT_HOSTS.includes(host)) return null;
    const response = await fetchImpl(current, { redirect: "manual", signal: AbortSignal.timeout(8000) });
    const location = response.headers.get("location");
    const target = location ? new URL(location, current).toString() : (await response.text());
    const match = target.match(TRACK_URL);
    if (match) return { id: match[1], finalUrl: `https://open.spotify.com/track/${match[1]}` };
    if (!location) return null;
    current = target;
  }
  return null;
}

/** Accepts a track id, a spotify: URI, a track URL or a short link. */
async function extractTrackId(input, fetchImpl = fetch) {
  const value = String(input || "").trim();
  if (/^[A-Za-z0-9]{22}$/.test(value)) return value;
  const uri = value.match(/^spotify:track:([A-Za-z0-9]+)$/);
  if (uri) return uri[1];
  const host = hostOf(value);
  if (host === "open.spotify.com") return value.match(TRACK_URL)?.[1] || null;
  if (SHORT_HOSTS.includes(host)) return (await resolveShortLink(value, fetchImpl))?.id || null;
  return null;
}

module.exports = { extractTrackId, resolveShortLink };
