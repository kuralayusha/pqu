const express = require("express");
const { HttpError, unwrap, page } = require("../http");

module.exports = ({ db }) => {
  const router = express.Router();
  const follows = () => db.from("spotify_user_follows");

  const count = async (column, id) =>
    unwrap(await follows().select("id", { count: "exact" }).eq(column, id)).count;

  const isFollowing = async (follower, following) =>
    Boolean(
      unwrap(await follows().select("id").eq("follower_id", follower).eq("following_id", following).maybeSingle()),
    );

  router.post("/toggleFollow", async (req, res) => {
    const { targetUserId } = req.body || {};
    if (typeof targetUserId !== "string" || !targetUserId) throw new HttpError(400, "Invalid request");
    if (targetUserId === req.userId) throw new HttpError(400, "You cannot follow yourself");
    const target = unwrap(
      await db.from("spotify_profile").select("user_name, display_name").eq("id", targetUserId).maybeSingle(),
    );
    if (!target) throw new HttpError(404, "User not found");

    const wasFollowing = await isFollowing(req.userId, targetUserId);
    unwrap(
      wasFollowing
        ? await follows().delete().eq("follower_id", req.userId).eq("following_id", targetUserId)
        : await follows().insert({ follower_id: req.userId, following_id: targetUserId }),
    );
    const name = target.display_name || target.user_name;

    res.json({
      success: true,
      message: wasFollowing ? `You unfollowed ${name}` : `You are now following ${name}`,
      data: {
        action: wasFollowing ? "unfollowed" : "followed",
        targetUserId,
        targetUserName: name,
        isFollowing: !wasFollowing,
        updatedCounts: {
          followers: await count("following_id", targetUserId),
          following: await count("follower_id", targetUserId),
        },
      },
    });
  });

  router.get("/checkFollowStatus", async (req, res) => {
    const targetUserId = String(req.query.targetUserId || "");
    if (!targetUserId) throw new HttpError(400, "Invalid request");
    const own = targetUserId === req.userId;
    res.json({
      success: true,
      data: {
        isFollowing: own ? false : await isFollowing(req.userId, targetUserId),
        canFollow: !own,
        targetUserId,
        ...(own && { reason: "own_profile" }),
      },
    });
  });

  /** `match` is the column holding userId, `show` the column of the listed people. */
  const list = (key, match, show) => async (req, res) => {
    const userId = String(req.query.userId || "");
    if (!userId) throw new HttpError(400, "Invalid request");
    const limit = page(req.query.limit, 20, 100);
    const skip = page(req.query.skip, 0, 100_000);

    const { data: rows, count: total } = unwrap(
      await follows()
        .select(`${show}, created_at`, { count: "exact" })
        .eq(match, userId)
        .order("created_at", { ascending: false })
        .range(skip, skip + limit - 1),
    );
    const people = rows.length
      ? unwrap(
          await db
            .from("spotify_profile")
            .select("id, user_name, display_name, profile_image_url, created_at")
            .in("id", rows.map((r) => r[show])),
        )
      : [];
    const byId = new Map(people.map((p) => [p.id, p]));
    const listed = rows
      .filter((row) => byId.has(row[show]))
      .map((row) => {
        const person = byId.get(row[show]);
        return { ...person, display_name: person.display_name || person.user_name, followed_at: row.created_at };
      });

    res.json({
      success: true,
      data: {
        userId,
        [key]: listed,
        pagination: { total, limit, skip, hasMore: skip + limit < total, returned: listed.length },
      },
    });
  };

  router.get("/getFollowers", list("followers", "following_id", "follower_id"));
  router.get("/getFollowing", list("following", "follower_id", "following_id"));

  return router;
};
