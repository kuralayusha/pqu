const express = require("express");
const { HttpError, unwrap, page } = require("../http");
const { extractTrackId, resolveShortLink } = require("../trackId");
const { groupBySong, sortSongs, withReactions } = require("../songs");
const { currentStreak, streakAfterShare } = require("../streak");

function duration(ms) {
  const seconds = Math.floor((ms || 0) / 1000);
  const pad = (n) => String(n).padStart(2, "0");
  return `00:${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

module.exports = ({ db, spotify, playlistId }) => {
  const router = express.Router();

  router.get("/search-tracks", async (req, res) => {
    const query = String(req.query.q || "").trim();
    if (!query) throw new HttpError(400, "Search query required");
    const tracks = await spotify.searchTracks(query, page(req.query.limit, 5, 10) || 5);
    res.json({
      success: true,
      query,
      total_results: tracks.total,
      returned_results: tracks.items.length,
      data: tracks.items.map((track) => ({
        id: track.id,
        name: track.name,
        artists: track.artists.map((a) => a.name).join(", "),
        album: track.album.name,
        image: track.album.images?.at(-1)?.url || null,
        spotify_url: track.external_urls.spotify,
        preview_url: track.preview_url,
        duration_ms: track.duration_ms,
        explicit: track.explicit,
      })),
    });
  });

  router.get("/resolve-short", async (req, res) => {
    const resolved = await resolveShortLink(String(req.query.url || ""));
    if (!resolved) throw new HttpError(400, "Not a Spotify short link to a track");
    res.json({ success: true, ...resolved });
  });

  router.get("/get-song-info", async (req, res) => {
    const trackId = await extractTrackId(req.query.songId);
    if (!trackId) throw new HttpError(400, "Invalid Spotify track link");
    res.json({
      success: true,
      data: await spotify.getTrack(trackId),
      normalized_url: `https://open.spotify.com/track/${trackId}`,
    });
  });

  router.post("/add-song", async (req, res) => {
    const { songId, comment = "", isAnonim = false } = req.body || {};
    if (typeof comment !== "string" || comment.length > 500) {
      throw new HttpError(400, "Comment must be at most 500 characters");
    }
    const trackId = await extractTrackId(songId);
    if (!trackId) throw new HttpError(400, "Invalid Spotify track link");

    const track = await spotify.getTrack(trackId);
    const profile = unwrap(
      await db.from("spotify_profile").select("*").eq("id", req.userId).single(),
    );
    const saved = unwrap(
      await db
        .from("spotify_songs")
        .insert({
          user_id: req.userId,
          user_name: profile.user_name,
          song_id: track.id,
          song_name: track.name,
          artist: track.artists.map((a) => a.name).join(", "),
          img_url: track.album?.images?.[0]?.url || null,
          time: duration(track.duration_ms),
          comment: comment.trim(),
          isAnonim: Boolean(isAnonim),
        })
        .select()
        .single(),
    );
    unwrap(await db.from("spotify_profile").update(streakAfterShare(profile)).eq("id", req.userId));

    // The entry is already saved, so a playlist failure is reported, not thrown.
    let playlistAdded = false;
    let playlistSkippedDuplicate = false;
    let note = "";
    if (playlistId) {
      try {
        if (await spotify.isInPlaylist(playlistId, trackId)) {
          playlistSkippedDuplicate = true;
          note = " It was already on the playlist.";
        } else {
          await spotify.addToPlaylist(playlistId, trackId);
          playlistAdded = true;
          note = " Added to the top of the playlist.";
        }
      } catch (error) {
        console.error("Playlist update failed:", error.message);
        note = " The Spotify playlist could not be updated.";
      }
    }

    res.json({
      success: true,
      message: `Song shared.${note}`,
      playlistAdded,
      playlistSkippedDuplicate,
      songInfo: {
        id: saved.uniq_id,
        name: saved.song_name,
        artist: saved.artist,
        album: track.album?.name,
        image: saved.img_url,
        spotify_url: `https://open.spotify.com/track/${trackId}`,
        preview_url: track.preview_url,
        duration: saved.time,
        created_at: saved.created_at,
        isAnonim: saved.isAnonim,
      },
    });
  });

  router.post("/get-songs-grouped", async (req, res) => {
    const { sortBy = "comments_count", sortOrder = "desc" } = req.body || {};
    const limit = page(req.body?.limit, 20, 100);
    const skip = page(req.body?.skip, 0, 100_000);

    const rows = unwrap(await db.from("spotify_songs").select("*"));
    const authors = [...new Set(rows.filter((r) => !r.isAnonim && r.user_id).map((r) => r.user_id))];
    const profiles = authors.length
      ? unwrap(
          await db
            .from("spotify_profile")
            .select("id, current_streak, best_streak, last_activity_date")
            .in("id", authors),
        )
      : [];
    const streaks = new Map(
      profiles.map((p) => [p.id, { current_streak: currentStreak(p), best_streak: p.best_streak || 0 }]),
    );

    const all = sortSongs(
      groupBySong(rows, (row) => ({
        uniq_id: row.uniq_id,
        // Anonymous entries never reveal their author.
        user_id: row.isAnonim ? "" : row.user_id,
        user_name: row.isAnonim ? "Unknown User" : row.user_name,
        user_streak: row.isAnonim ? undefined : streaks.get(row.user_id),
        comment: row.comment,
        likes: row.likes || 0,
        dislikes: row.dislikes || 0,
        created_at: row.created_at,
        can_react: row.user_id !== req.userId,
      })),
      sortBy,
      sortOrder,
    );

    res.json({
      success: true,
      data: await withReactions(db, req.userId, all.slice(skip, skip + limit)),
      pagination: { total: all.length, limit, skip, hasMore: skip + limit < all.length },
      sorting: { sortBy, sortOrder },
    });
  });

  router.post("/comment-reaction", async (req, res) => {
    const { commentId, reactionType } = req.body || {};
    if (!commentId || !["like", "dislike"].includes(reactionType)) {
      throw new HttpError(400, "Invalid request");
    }
    const entry = unwrap(
      await db.from("spotify_songs").select("uniq_id, user_id").eq("uniq_id", commentId).maybeSingle(),
    );
    if (!entry) throw new HttpError(404, "Comment not found");
    if (entry.user_id === req.userId) throw new HttpError(400, "You cannot react to your own comment");

    const reactions = () => db.from("comment_reactions");
    const existing = unwrap(
      await reactions().select("reaction_type").eq("user_id", req.userId).eq("comment_id", commentId).maybeSingle(),
    );

    let operation = "new";
    if (existing?.reaction_type === reactionType) {
      operation = "delete";
      unwrap(await reactions().delete().eq("user_id", req.userId).eq("comment_id", commentId));
    } else if (existing) {
      operation = "update";
      unwrap(await reactions().update({ reaction_type: reactionType }).eq("user_id", req.userId).eq("comment_id", commentId));
    } else {
      unwrap(await reactions().insert({ user_id: req.userId, comment_id: commentId, reaction_type: reactionType }));
    }

    // Recount from the reactions so the totals cannot drift.
    const all = unwrap(await reactions().select("reaction_type").eq("comment_id", commentId));
    const counts = {
      likes: all.filter((r) => r.reaction_type === "like").length,
      dislikes: all.filter((r) => r.reaction_type === "dislike").length,
    };
    unwrap(await db.from("spotify_songs").update(counts).eq("uniq_id", commentId));

    res.json({
      success: true,
      message: "Reaction updated",
      data: {
        operation,
        current_reaction: operation === "delete" ? null : reactionType,
        updated_comment: { uniq_id: commentId, ...counts },
      },
    });
  });

  router.post("/get-user-comment-reactions", async (req, res) => {
    const { commentIds } = req.body || {};
    if (!Array.isArray(commentIds)) throw new HttpError(400, "commentIds must be an array");
    const rows = unwrap(
      await db
        .from("comment_reactions")
        .select("comment_id, reaction_type")
        .eq("user_id", req.userId)
        .in("comment_id", commentIds.slice(0, 500)),
    );
    res.json({ success: true, data: Object.fromEntries(rows.map((r) => [r.comment_id, r.reaction_type])) });
  });

  return router;
};
