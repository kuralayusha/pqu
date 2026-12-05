// In-memory stand-ins for Supabase and Spotify, so tests need no network.
const { createApp } = require("../src/app");

function fakeDb(tables) {
  let ids = 0;
  class Query {
    constructor(name) {
      this.rows = (tables[name] ||= []);
      this.name = name;
      this.filters = [];
      this.action = "select";
    }
    select(columns, options) {
      this.counting = options?.count === "exact";
      return this;
    }
    insert(row) {
      this.action = "insert";
      this.payload = row;
      return this;
    }
    update(patch) {
      this.action = "update";
      this.payload = patch;
      return this;
    }
    delete() {
      this.action = "delete";
      return this;
    }
    eq(column, value) {
      this.filters.push((row) => row[column] === value);
      return this;
    }
    in(column, values) {
      this.filters.push((row) => values.includes(row[column]));
      return this;
    }
    order() {
      return this;
    }
    range(from, to) {
      this.slice = [from, to + 1];
      return this;
    }
    single() {
      this.one = true;
      return this;
    }
    maybeSingle() {
      return this.single();
    }
    run() {
      let found;
      if (this.action === "insert") {
        found = [{ uniq_id: `id-${++ids}`, likes: 0, dislikes: 0, created_at: new Date().toISOString(), ...this.payload }];
        this.rows.push(...found);
      } else {
        found = this.rows.filter((row) => this.filters.every((match) => match(row)));
        if (this.action === "update") found.forEach((row) => Object.assign(row, this.payload));
        if (this.action === "delete") found.forEach((row) => this.rows.splice(this.rows.indexOf(row), 1));
      }
      const copy = structuredClone(found);
      const result = { data: this.one ? copy[0] || null : this.slice ? copy.slice(...this.slice) : copy, error: null };
      if (this.counting) result.count = copy.length;
      return result;
    }
    then(resolve, reject) {
      return Promise.resolve(this.run()).then(resolve, reject);
    }
  }
  return {
    tables,
    from: (name) => new Query(name),
    // A token is valid only if it is "token-<known user id>".
    auth: {
      async getUser(token) {
        const user = tables.spotify_profile.find((p) => `token-${p.id}` === token);
        return user ? { data: { user }, error: null } : { data: null, error: new Error("invalid") };
      },
    },
  };
}

const TRACK_ID = "4uLU6hMCjMI75M1A2tKUQC";

function fakeSpotify() {
  const playlist = [];
  return {
    playlist,
    async getTrack(id) {
      return {
        id,
        name: "Test Song",
        duration_ms: 215_000,
        artists: [{ name: "Test Artist" }],
        album: { name: "Test Album", images: [{ url: "https://example.com/cover.jpg" }] },
      };
    },
    async isInPlaylist(_, id) {
      return playlist.includes(id);
    },
    async addToPlaylist(_, id) {
      playlist.unshift(id);
    },
  };
}

async function startApp(overrides = {}) {
  const db = fakeDb({
    spotify_profile: [
      { id: "alice", user_name: "alice" },
      { id: "bob", user_name: "bob" },
    ],
  });
  const spotify = overrides.spotify || fakeSpotify();
  const app = createApp({ db, spotify, playlistId: "playlist", clientUrl: "http://localhost:3000" });
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://127.0.0.1:${server.address().port}/api`;

  async function call(user, path, body) {
    const response = await fetch(base + path, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json", ...(user && { Authorization: `Bearer token-${user}` }) },
      body: body && JSON.stringify(body),
    });
    return { status: response.status, body: await response.json() };
  }

  return { db, spotify, call, close: () => server.close() };
}

module.exports = { startApp, fakeSpotify, TRACK_ID };
