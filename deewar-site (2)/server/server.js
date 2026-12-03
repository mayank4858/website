"use strict";
const express = require("express");
const compression = require("compression");
const path = require("path");

const { createDatabase } = require("./database");
const { createAuth } = require("./auth");
const { createUploads } = require("./uploads");
const { registerAiRoutes } = require("./ai");

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, "..");
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, "data");
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
  console.error("\nSet ADMIN_PASSWORD (at least 8 characters) before starting. Example:");
  console.error('  ADMIN_PASSWORD="YourStrongPass" node server/server.js\n');
  process.exit(1);
}

/* ----- shared parts ----- */
const database = createDatabase(DATA_DIR);
const db = database.data;
const auth = createAuth({ dataDir: DATA_DIR, db, adminPassword: ADMIN_PASSWORD });
const uploads = createUploads(DATA_DIR);

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(compression());
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "same-origin");
  next();
});
app.use(express.json({ limit: "100kb" }));

/* Everything a route file needs. Saving after a change is the route's job unless it logs activity. */
const context = {
  db,
  auth,
  uploads,
  save: database.save,
  logActivity: database.logActivity,
  ai: registerAiRoutes(app, { getDb: () => db, limit: auth.limit }),
};

require("./routes/public")(app, context);
require("./routes/auth")(app, context);
require("./routes/admin")(app, context);
require("./routes/dealer")(app, context);
require("./routes/pages")(app, { root: ROOT, auth, uploads });

/* ----- errors ----- */
app.use((err, req, res, next) => {
  console.error(err.message);
  const tooBig = err.code === "LIMIT_FILE_SIZE";
  res.status(tooBig ? 413 : 500).json({ error: tooBig ? "Image too large (max 8 MB)" : "Server error" });
});

app.listen(PORT, () =>
  console.log("Deewar is running on http://localhost:" + PORT + "  (dealer/admin login: /login)"),
);
