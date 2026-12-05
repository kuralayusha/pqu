const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { startApp, fakeSpotify, TRACK_ID } = require("./helpers");

let app;
beforeEach(async () => (app = await startApp()));
afterEach(() => app.close());

const link = `https://open.spotify.com/track/${TRACK_ID}?si=abc`;
const share = (user, extra = {}) => app.call(user, "/spotify/add-song", { songId: link, comment: "hi", ...extra });

test("a shared song is saved, added to the playlist and listed", async () => {
  const added = await share("alice");
  assert.equal(added.status, 200);
  assert.equal(added.body.playlistAdded, true);
  assert.equal(added.body.songInfo.duration, "00:03:35");
  assert.deepEqual(app.spotify.playlist, [TRACK_ID]);

  const list = await app.call("bob", "/spotify/get-songs-grouped", {});
  assert.equal(list.body.data[0].song_name, "Test Song");
  assert.equal(list.body.data[0].comments[0].user_name, "alice");
  assert.equal(app.db.tables.spotify_profile[0].current_streak, 1);
});

test("sharing the same song twice keeps one playlist entry and two comments", async () => {
  await share("alice");
  const second = await share("bob");
  assert.equal(second.body.playlistSkippedDuplicate, true);
  assert.equal(app.spotify.playlist.length, 1);
  const list = await app.call("bob", "/spotify/get-songs-grouped", {});
  assert.equal(list.body.data.length, 1);
  assert.equal(list.body.data[0].comments.length, 2);
});

test("anonymous entries hide the author, also on their profile", async () => {
  await share("alice", { isAnonim: true });
  const list = await app.call("bob", "/spotify/get-songs-grouped", {});
  const [comment] = list.body.data[0].comments;
  assert.equal(comment.user_id, "");
  assert.equal(comment.user_name, "Unknown User");
  const profile = await app.call("bob", "/profile/getProfileSongs", { profileId: "alice" });
  assert.equal(profile.body.data.songs.length, 0);
});

test("the entry is kept when the playlist cannot be updated", async () => {
  app.close();
  const spotify = fakeSpotify();
  spotify.addToPlaylist = async () => {
    throw new Error("403");
  };
  app = await startApp({ spotify });
  const added = await share("alice");
  assert.equal(added.status, 200);
  assert.equal(added.body.playlistAdded, false);
  assert.equal(app.db.tables.spotify_songs.length, 1);
});

test("rejects bad links, long comments and unverified tokens", async () => {
  assert.equal((await share("alice", { songId: "https://example.com/track/x" })).status, 400);
  assert.equal((await share("alice", { comment: "x".repeat(501) })).status, 400);
  assert.equal((await share("mallory")).status, 401);
  assert.equal((await share(null)).status, 401);
  assert.equal(app.db.tables.spotify_songs?.length || 0, 0);
});

test("reactions toggle, and nobody can react to their own comment", async () => {
  const { body } = await share("alice");
  const react = (user) =>
    app.call(user, "/spotify/comment-reaction", { commentId: body.songInfo.id, reactionType: "like" });
  assert.equal((await react("alice")).status, 400);
  assert.equal((await react("bob")).body.data.updated_comment.likes, 1);
  assert.equal((await react("bob")).body.data.updated_comment.likes, 0);
});

test("follow toggles and updates the counts", async () => {
  const follow = () => app.call("alice", "/follow/toggleFollow", { targetUserId: "bob" });
  assert.equal((await follow()).body.data.updatedCounts.followers, 1);
  const followers = await app.call("alice", "/follow/getFollowers?userId=bob");
  assert.equal(followers.body.data.followers[0].user_name, "alice");
  assert.equal((await follow()).body.data.isFollowing, false);
});
