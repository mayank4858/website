"use strict";
const express = require("express");
const path = require("path");

/* Web pages and static files. Only the folders listed here are public. */
module.exports = function registerPageRoutes(app, { root, auth, uploads }) {
  const page = (name) => path.join(root, "portal", "pages", name + ".html");
  const noStore = (res) => res.set("Cache-Control", "no-store");

  /* The login page sends people who are already signed in to their dashboard. */
  app.get("/login", (req, res) => {
    if (auth.isAdmin(req)) return res.redirect("/admin");
    if (auth.dealerFromReq(req)) return res.redirect("/dealer");
    noStore(res).sendFile(page("login"));
  });

  app.get(["/admin", "/admin/"], (req, res) => {
    if (!auth.isAdmin(req)) return res.redirect("/login?role=admin");
    noStore(res).set("X-Frame-Options", "DENY").sendFile(page("admin"));
  });

  app.get(["/dealer", "/dealer/"], (req, res) => {
    if (!auth.dealerFromReq(req)) return res.redirect("/login?role=dealer");
    noStore(res).set("X-Frame-Options", "DENY").sendFile(page("dealer"));
  });

  const assets = { maxAge: "5m", dotfiles: "deny", index: false };
  app.get(["/", "/index.html"], (req, res) => res.sendFile(path.join(root, "index.html")));
  ["css", "js"].forEach((folder) => app.use("/" + folder, express.static(path.join(root, folder), assets)));
  ["css", "js"].forEach((folder) =>
    app.use("/portal/" + folder, express.static(path.join(root, "portal", folder), assets)),
  );
  app.use(
    "/uploads",
    express.static(uploads.dir, { maxAge: "30d", immutable: true, index: false, dotfiles: "deny" }),
  );
};
