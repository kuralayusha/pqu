const express = require("express");
const cors = require("cors");
const { requireUser } = require("./auth");
const { HttpError } = require("./http");
const songRoutes = require("./routes/songs");
const profileRoutes = require("./routes/profile");
const followRoutes = require("./routes/follow");

/** Dependencies are passed in so tests can replace the database and Spotify. */
function createApp({ db, spotify, playlistId, clientUrl }) {
  const app = express();
  app.use(cors({ origin: clientUrl }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/health", (req, res) => res.json({ status: "ok" }));

  const auth = requireUser(db);
  app.use("/api/spotify", auth, songRoutes({ db, spotify, playlistId }));
  app.use("/api/profile", auth, profileRoutes({ db }));
  app.use("/api/follow", auth, followRoutes({ db }));

  app.use((req, res) => res.status(404).json({ success: false, error: "Not found" }));

  app.use((error, req, res, next) => {
    const status = error instanceof HttpError ? error.status : error.status || 500;
    if (status >= 500) console.error(error);
    res.status(status).json({
      success: false,
      error: status >= 500 ? "Something went wrong" : error.message,
    });
  });

  return app;
}

module.exports = { createApp };
