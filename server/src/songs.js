const { unwrap } = require("./http");

/** One song can have several entries (one per person who shared it). */
function groupBySong(rows, toComment) {
  const songs = new Map();
  for (const row of rows) {
    if (!songs.has(row.song_id)) {
      const { song_id, song_name, img_url, time, artist } = row;
      songs.set(row.song_id, { song_id, song_name, img_url, time, artist, comments: [] });
    }
    songs.get(row.song_id).comments.push(toComment(row));
  }
  return [...songs.values()].map((song) => {
    song.comments.sort((a, b) => b.created_at.localeCompare(a.created_at));
    const total = (field) => song.comments.reduce((sum, c) => sum + c[field], 0);
    return {
      ...song,
      comments_count: song.comments.length,
      total_likes: total("likes"),
      total_dislikes: total("dislikes"),
      net_likes: total("likes") - total("dislikes"),
      latest_comment_date: song.comments[0].created_at,
    };
  });
}

function sortSongs(songs, sortBy, sortOrder) {
  const keys = {
    song_name: (s) => (s.song_name || "").toLowerCase(),
    total_likes: (s) => s.total_likes,
    comments_count: (s) => s.comments_count,
    latest_comment: (s) => s.latest_comment_date,
    created_at: (s) => s.latest_comment_date,
  };
  const key = keys[sortBy] || keys.latest_comment;
  const direction = sortOrder === "asc" ? 1 : -1;
  return songs.sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0) * direction);
}

/** Adds the viewer's own like/dislike to each comment of the given songs. */
async function withReactions(db, userId, songs) {
  const ids = songs.flatMap((song) => song.comments.map((c) => c.uniq_id));
  const rows = ids.length
    ? unwrap(
        await db
          .from("comment_reactions")
          .select("comment_id, reaction_type")
          .eq("user_id", userId)
          .in("comment_id", ids),
      )
    : [];
  const mine = new Map(rows.map((r) => [r.comment_id, r.reaction_type]));
  return songs.map((song) => ({
    ...song,
    comments: song.comments.map((c) => ({ ...c, user_reaction: mine.get(c.uniq_id) || null })),
  }));
}

module.exports = { groupBySong, sortSongs, withReactions };
