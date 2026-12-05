const { createClient } = require("@supabase/supabase-js");
const { createApp } = require("./app");
const { createSpotify } = require("./spotify");

const required = [
  "SUPABASE_URL",
  "SUPABASE_SERVICE_KEY",
  "SPOTIFY_CLIENT_ID",
  "SPOTIFY_CLIENT_SECRET",
  "SPOTIFY_REFRESH_TOKEN",
];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(", ")}`);
  process.exit(1);
}

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const spotify = createSpotify({
  clientId: process.env.SPOTIFY_CLIENT_ID,
  clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
  refreshToken: process.env.SPOTIFY_REFRESH_TOKEN,
});

const app = createApp({
  db,
  spotify,
  playlistId: process.env.SPOTIFY_PLAYLIST_ID,
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
});

const port = process.env.PORT || 4242;
app.listen(port, () => console.log(`PQU API listening on http://localhost:${port}`));
