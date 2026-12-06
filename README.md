# PQU

A shared playlist with a story behind every song. People add a Spotify track with a short comment,
openly or anonymously; the track goes to the top of one common playlist, and others can read, like and follow.

🎧 **[Press play on the PQU playlist](https://open.spotify.com/playlist/3mEUeOMTlAlPnJAABwJSNV)**:
a mixed, worldwide playlist built with this app. Adding songs may be on pause, but listening isn't.
Hit shuffle and see whose taste surprises you.

> **Note on Spotify:** Spotify has restricted access to its Developer APIs. With a new or
> development-mode app, search, track lookup and playlist changes may be refused, which stops
> adding songs. Check the current rules in Spotify's developer documentation before relying on it.

## Features

- Add songs by search or link (including `spotify.link` short links), with a comment
- Optional anonymous posting, switchable later
- Shared feed sorted by recency or popularity, with likes and dislikes on comments
- Profiles with statistics, daily streaks and following
- One playlist, owned by a single Spotify account; users never connect their own

## Architecture

```mermaid
flowchart LR
    B[Next.js client] -- sign in --> A[(Supabase Auth)]
    B -- bearer token --> S[Express API]
    S -- verify token, read, write --> D[(Supabase Postgres)]
    S -- one refresh token --> P[Spotify Web API]
```

| Folder | Contents |
|---|---|
| `client/` | Next.js, React, TypeScript, Tailwind CSS |
| `server/` | Express API and tests |
| `supabase/schema.sql` | Tables, row level security, sign-up trigger |

## Setup

Requires Node.js 22+, a Supabase project and a Spotify app.

1. **Database:** run `supabase/schema.sql` in the SQL Editor of a new Supabase project.
2. **Spotify:** in your Spotify app add `http://127.0.0.1:8888/callback` as a redirect URI.
3. **Server:**
   ```bash
   cd server
   npm install
   cp .env.example .env          # fill in Supabase and the Spotify client id and secret
   npm run spotify:token         # sign in once, copy SPOTIFY_REFRESH_TOKEN into .env
   npm run dev
   ```
4. **Client:**
   ```bash
   cd client
   npm install
   cp .env.example .env.local
   npm run dev                   # http://localhost:3000
   ```

## Tests

```bash
cd server && npm test
```

API tests cover the add-song workflow (save, playlist update, duplicates, playlist failure),
anonymity, reactions, following and authentication. The database and Spotify are replaced with
in-memory fakes, so they do not prove that the live Spotify API accepts the requests.
The client has no automated tests.

## Data stored

Email, username, shared songs and comments (anonymous entries keep their author internally),
reactions, follows and streaks. There is no activity tracking.

## Known limitations

- The feed is grouped and sorted in the API, which reads all entries; fine for a small community only.
- There is no rate limiting or moderation.
- The legal pages are examples; replace them for a real deployment.

## License

[MIT](LICENSE)
