// One-time helper: sign in with the Spotify account that owns the playlist and
// print its refresh token. Add http://127.0.0.1:8888/callback as a redirect URI
// in your Spotify app first.
const http = require("node:http");
const crypto = require("node:crypto");

const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env;
if (!id || !secret) {
  console.error("Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET first.");
  process.exit(1);
}

const redirectUri = "http://127.0.0.1:8888/callback";
const state = crypto.randomBytes(16).toString("hex");

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, redirectUri);
  if (url.pathname !== "/callback" || url.searchParams.get("state") !== state) {
    res.writeHead(400).end("Invalid request");
    return;
  }
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code: url.searchParams.get("code") || "",
      redirect_uri: redirectUri,
    }),
  });
  const body = await response.json();
  res.end(response.ok ? "Done. Return to the terminal." : "Failed. Check the terminal.");
  console.log(response.ok ? `\nSPOTIFY_REFRESH_TOKEN=${body.refresh_token}` : body);
  server.close();
});

server.listen(8888, "127.0.0.1", () => {
  const params = new URLSearchParams({
    client_id: id,
    response_type: "code",
    redirect_uri: redirectUri,
    state,
    scope: "playlist-read-private playlist-modify-public playlist-modify-private",
  });
  console.log(`Open this URL:\nhttps://accounts.spotify.com/authorize?${params}`);
});
