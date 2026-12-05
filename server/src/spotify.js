const { HttpError } = require("./http");

const API = "https://api.spotify.com/v1";

/**
 * Minimal Spotify Web API client for one account, the owner of the shared
 * playlist. App users never connect their own Spotify accounts.
 */
function createSpotify({ clientId, clientSecret, refreshToken, fetchImpl = fetch }) {
  let cached = { token: null, expiresAt: 0 };

  async function accessToken() {
    if (cached.token && Date.now() < cached.expiresAt) return cached.token;
    const response = await fetchImpl("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      },
      body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshToken }),
    });
    if (!response.ok) throw new Error(`Spotify token request failed (${response.status})`);
    const body = await response.json();
    cached = { token: body.access_token, expiresAt: Date.now() + (body.expires_in - 60) * 1000 };
    return cached.token;
  }

  async function call(path, options = {}) {
    const response = await fetchImpl(`${API}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${await accessToken()}`,
        "Content-Type": "application/json",
      },
    });
    const text = await response.text();
    if (!response.ok) {
      if (response.status === 404 || response.status === 400) throw new HttpError(404, "Track not found");
      throw new HttpError(502, `Spotify request failed (${response.status})`);
    }
    return text ? JSON.parse(text) : {};
  }

  return {
    getTrack: (id) => call(`/tracks/${encodeURIComponent(id)}`),

    async searchTracks(query, limit) {
      const params = new URLSearchParams({ q: query, type: "track", limit: String(limit) });
      return (await call(`/search?${params}`)).tracks;
    },

    async isInPlaylist(playlistId, trackId) {
      for (let offset = 0; ; offset += 100) {
        const { items = [] } = await call(
          `/playlists/${encodeURIComponent(playlistId)}/items?limit=100&offset=${offset}`,
        );
        // Spotify has returned the entry as both `track` and `item`.
        if (items.some((entry) => (entry.item || entry.track)?.id === trackId)) return true;
        if (items.length < 100) return false;
      }
    },

    addToPlaylist: (playlistId, trackId) =>
      call(`/playlists/${encodeURIComponent(playlistId)}/items`, {
        method: "POST",
        body: JSON.stringify({ uris: [`spotify:track:${trackId}`], position: 0 }),
      }),
  };
}

module.exports = { createSpotify };
