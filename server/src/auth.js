/** Verifies the Supabase access token with Supabase before trusting the user id. */
function requireUser(db) {
  return async (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (token) {
      const { data, error } = await db.auth.getUser(token);
      if (!error && data?.user) {
        req.userId = data.user.id;
        return next();
      }
    }
    res.status(401).json({ success: false, error: "Authentication required", requiresReauth: true });
  };
}

module.exports = { requireUser };
