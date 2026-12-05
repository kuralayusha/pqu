const { test } = require("node:test");
const assert = require("node:assert/strict");
const { extractTrackId, resolveShortLink } = require("../src/trackId");
const { currentStreak, streakAfterShare } = require("../src/streak");
const { createSpotify } = require("../src/spotify");

const ID = "4uLU6hMCjMI75M1A2tKUQC";
const reply = (location) => ({ headers: new Headers(location ? { location } : {}), text: async () => "" });

test("extracts track ids from the supported formats", async () => {
  for (const input of [ID, `spotify:track:${ID}`, `https://open.spotify.com/intl-de/track/${ID}?si=1`]) {
    assert.equal(await extractTrackId(input), ID, input);
  }
  for (const input of ["", "hello", `https://evil.example/open.spotify.com/track/${ID}`]) {
    assert.equal(await extractTrackId(input), null, input);
  }
});

test("short links are followed only on Spotify hosts", async () => {
  const seen = [];
  const redirect = (to) => async (url) => {
    seen.push(url);
    return reply(to);
  };
  const found = await resolveShortLink("https://spotify.link/abc", redirect(`https://open.spotify.com/track/${ID}`));
  assert.equal(found.id, ID);
  seen.length = 0;
  assert.equal(await resolveShortLink("https://spotify.link/abc", redirect("http://169.254.169.254/")), null);
  assert.equal(seen.length, 1);
});

test("streak grows on consecutive days and lapses after a missed day", () => {
  const now = new Date("2026-03-10T12:00:00Z");
  const yesterday = { current_streak: 3, best_streak: 3, last_activity_date: "2026-03-09" };
  assert.equal(streakAfterShare(yesterday, now).current_streak, 4);
  assert.equal(streakAfterShare({ ...yesterday, last_activity_date: "2026-03-10" }, now).current_streak, 3);
  const old = { ...yesterday, last_activity_date: "2026-03-07" };
  assert.equal(currentStreak(old, now), 0);
  assert.deepEqual(streakAfterShare(old, now), { current_streak: 1, best_streak: 3, last_activity_date: "2026-03-10" });
});

test("the Spotify client reuses its token and reads both playlist formats", async () => {
  const calls = [];
  const json = (body) => ({ ok: true, json: async () => body, text: async () => JSON.stringify(body) });
  const spotify = createSpotify({
    clientId: "a",
    clientSecret: "b",
    refreshToken: "c",
    fetchImpl: async (url) => {
      calls.push(url);
      if (url.includes("/api/token")) return json({ access_token: "t", expires_in: 3600 });
      return json({ items: [{ track: { id: "one" } }, { item: { id: "two" } }] });
    },
  });
  assert.equal(await spotify.isInPlaylist("p", "one"), true);
  assert.equal(await spotify.isInPlaylist("p", "two"), true);
  assert.equal(await spotify.isInPlaylist("p", "three"), false);
  assert.equal(calls.filter((url) => url.includes("/api/token")).length, 1);
});
