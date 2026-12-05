const express = require("express");
const { HttpError, unwrap, page } = require("../http");
const { groupBySong, sortSongs, withReactions } = require("../songs");
const { currentStreak } = require("../streak");

const RENAME_COOLDOWN_DAYS = 7;
const DAY_MS = 86_400_000;

module.exports = ({ db }) => {
  const router = express.Router();

  const countFollows = async (column, id) =>
    unwrap(await db.from("spotify_user_follows").select("id", { count: "exact" }).eq(column, id)).count;

  /** A user's entries; other people never see the anonymous ones. */
  async function entriesOf(profileId, isOwn) {
    let query = db.from("spotify_songs").select("*").eq("user_id", profileId);
    if (!isOwn) query = query.eq("isAnonim", false);
    return unwrap(await query);
  }

  function profileIdFrom(source) {
    if (!source?.profileId) throw new HttpError(400, "profileId is required");
    return String(source.profileId);
  }

  router.get("/getProfileById", async (req, res) => {
    const profileId = profileIdFrom(req.query);
    const isOwn = profileId === req.userId;
    const profile = unwrap(await db.from("spotify_profile").select("*").eq("id", profileId).maybeSingle());
    if (!profile) throw new HttpError(404, "User not found");

    const entries = await entriesOf(profileId, isOwn);
    const likes = entries.reduce((sum, e) => sum + (e.likes || 0), 0);
    const dislikes = entries.reduce((sum, e) => sum + (e.dislikes || 0), 0);
    const lastChange = profile.last_name_change && new Date(profile.last_name_change);

    res.json({
      success: true,
      isOwnProfile: isOwn,
      profileData: {
        id: profile.id,
        display_name: profile.display_name || profile.user_name,
        created_at: profile.created_at,
        current_streak: currentStreak(profile),
        best_streak: profile.best_streak || 0,
        last_activity_date: profile.last_activity_date,
        followers_count: await countFollows("following_id", profileId),
        following_count: await countFollows("follower_id", profileId),
        stats: {
          total_unique_songs: new Set(entries.map((e) => e.song_id)).size,
          total_entries: entries.length,
          total_likes: likes,
          total_dislikes: dislikes,
          net_likes: likes - dislikes,
        },
        ...(isOwn && {
          email: profile.email,
          profile_image_url: profile.profile_image_url,
          last_name_change: profile.last_name_change,
          can_change_username: !lastChange || Date.now() - lastChange >= RENAME_COOLDOWN_DAYS * DAY_MS,
        }),
      },
    });
  });

  router.post("/getProfileSongs", async (req, res) => {
    const profileId = profileIdFrom(req.body);
    const isOwn = profileId === req.userId;
    const { sortBy = "latest_comment", sortOrder = "desc" } = req.body;
    const limit = page(req.body.limit, 10, 100);
    const skip = page(req.body.skip, 0, 100_000);

    const songs = sortSongs(
      groupBySong(await entriesOf(profileId, isOwn), (row) => ({
        uniq_id: row.uniq_id,
        user_id: row.user_id,
        user_name: row.user_name,
        display_user_name: row.user_name,
        isAnonim: row.isAnonim,
        comment: row.comment,
        likes: row.likes || 0,
        dislikes: row.dislikes || 0,
        created_at: row.created_at,
        can_react: row.user_id !== req.userId,
      })),
      sortBy,
      sortOrder,
    );
    const shown = await withReactions(db, req.userId, songs.slice(skip, skip + limit));

    res.json({
      success: true,
      data: {
        profileId,
        isOwnProfile: isOwn,
        songs: shown,
        pagination: { total: songs.length, limit, skip, hasMore: skip + limit < songs.length, returned: shown.length },
        sorting: { sortBy, sortOrder },
      },
    });
  });

  router.post("/getProfileComments", async (req, res) => {
    const profileId = profileIdFrom(req.body);
    const isOwn = profileId === req.userId;
    const { sortBy = "created_at", sortOrder = "desc" } = req.body;
    const limit = page(req.body.limit, 10, 100);
    const skip = page(req.body.skip, 0, 100_000);
    const column = ["created_at", "likes", "song_name"].includes(sortBy) ? sortBy : "created_at";

    const direction = sortOrder === "asc" ? 1 : -1;
    const entries = (await entriesOf(profileId, isOwn))
      .filter((e) => e.comment)
      .sort((a, b) => (a[column] < b[column] ? -1 : a[column] > b[column] ? 1 : 0) * direction);

    const comments = entries.slice(skip, skip + limit).map((e) => ({
      uniq_id: e.uniq_id,
      comment: e.comment,
      likes: e.likes || 0,
      dislikes: e.dislikes || 0,
      net_likes: (e.likes || 0) - (e.dislikes || 0),
      created_at: e.created_at,
      is_anonymous: e.isAnonim,
      user_name: e.user_name,
      display_user_name: e.user_name,
      song_info: { song_id: e.song_id, song_name: e.song_name, artist: e.artist, img_url: e.img_url, time: e.time },
    }));

    res.json({
      success: true,
      data: {
        profileId,
        isOwnProfile: isOwn,
        comments,
        pagination: {
          total: entries.length,
          limit,
          skip,
          hasMore: skip + limit < entries.length,
          returned: comments.length,
        },
        sorting: { sortBy: column, sortOrder },
      },
    });
  });

  router.post("/updateUsername", async (req, res) => {
    const { newUsername } = req.body || {};
    if (typeof newUsername !== "string" || !/^[a-zA-Z0-9_-]{3,20}$/.test(newUsername)) {
      throw new HttpError(400, "Use 3-20 letters, numbers, underscores or hyphens");
    }
    const profile = unwrap(await db.from("spotify_profile").select("*").eq("id", req.userId).single());
    if (profile.user_name === newUsername) throw new HttpError(400, "That is already your username");

    if (profile.last_name_change) {
      const days = (Date.now() - new Date(profile.last_name_change)) / DAY_MS;
      if (days < RENAME_COOLDOWN_DAYS) {
        const left = Math.ceil(RENAME_COOLDOWN_DAYS - days);
        throw new HttpError(429, `You can change your username again in ${left} day(s)`);
      }
    }
    const taken = unwrap(
      await db.from("spotify_profile").select("id").eq("user_name", newUsername).maybeSingle(),
    );
    if (taken) throw new HttpError(409, "That username is taken");

    const now = new Date().toISOString();
    unwrap(
      await db
        .from("spotify_profile")
        .update({ user_name: newUsername, display_name: newUsername, last_name_change: now })
        .eq("id", req.userId),
    );
    unwrap(await db.from("spotify_songs").update({ user_name: newUsername }).eq("user_id", req.userId));

    res.json({
      success: true,
      message: "Username updated",
      data: { old_username: profile.user_name, new_username: newUsername, updated_at: now },
    });
  });

  router.post("/toggleAnonymous", async (req, res) => {
    const { commentId, isAnonymous } = req.body || {};
    if (!commentId || typeof isAnonymous !== "boolean") throw new HttpError(400, "Invalid request");
    const entry = unwrap(
      await db.from("spotify_songs").select("user_id, song_name").eq("uniq_id", commentId).maybeSingle(),
    );
    if (!entry) throw new HttpError(404, "Comment not found");
    if (entry.user_id !== req.userId) throw new HttpError(403, "You can only change your own comments");
    unwrap(await db.from("spotify_songs").update({ isAnonim: isAnonymous }).eq("uniq_id", commentId));

    res.json({
      success: true,
      message: isAnonymous ? "Your comment is now anonymous" : "Your comment is now public",
      data: { commentId, isAnonymous, song_name: entry.song_name },
    });
  });

  return router;
};
