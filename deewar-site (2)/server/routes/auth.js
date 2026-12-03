"use strict";
const { clean, publicDealer } = require("../utils");

/* Sign in, sign out and change password for both the admin and the dealers. */
module.exports = function registerAuthRoutes(app, { db, save, logActivity, auth }) {
  const tooMany = (res) =>
    res.status(429).json({ error: "Too many attempts. Please try again in a few minutes." });

  /* ----- admin ----- */

  app.post("/api/admin/login", (req, res) => {
    if (!auth.limit("admin-login:" + req.ip, 10, 15 * 60e3)) return tooMany(res);
    if (!auth.adminPasswordOk((req.body || {}).password)) {
      return res.status(401).json({ error: "Wrong password" });
    }
    auth.startSession(req, res, auth.ADMIN_COOKIE, "admin");
    logActivity("Admin", "Signed in");
    res.json({ ok: true });
  });

  app.post("/api/admin/logout", (req, res) => {
    res.clearCookie(auth.ADMIN_COOKIE);
    res.json({ ok: true });
  });

  app.get("/api/admin/me", auth.needAdmin, (req, res) => res.json({ ok: true, role: "admin" }));

  app.post("/api/admin/password", auth.needAdmin, (req, res) => {
    const { current, next } = req.body || {};
    if (!auth.adminPasswordOk(current))
      return res.status(400).json({ error: "Your current password is wrong" });
    if (String(next || "").length < 8)
      return res.status(400).json({ error: "New password needs at least 8 characters" });
    auth.setAdminPassword(next);
    logActivity("Admin", "Changed the admin password");
    res.json({ ok: true });
  });

  /* ----- dealers ----- */

  app.post("/api/dealer/login", (req, res) => {
    if (!auth.limit("dealer-login:" + req.ip, 10, 15 * 60e3)) return tooMany(res);
    const username = clean((req.body || {}).u, 40).toLowerCase();
    const dealer = db.dealers.find((d) => d.u && d.u === username);
    if (!dealer || !auth.verifyPassword((req.body || {}).p, dealer.pw)) {
      return res.status(401).json({ error: "Wrong username or password" });
    }
    if (dealer.active === false) {
      return res.status(403).json({ error: "This account is switched off. Please contact Deewar." });
    }
    dealer.lastLogin = new Date().toISOString();
    save();
    auth.startSession(req, res, auth.DEALER_COOKIE, dealer.id);
    res.json({ ok: true, name: dealer.n });
  });

  app.post("/api/dealer/logout", (req, res) => {
    res.clearCookie(auth.DEALER_COOKIE);
    res.json({ ok: true });
  });

  app.get("/api/dealer/me", auth.needDealer, (req, res) => res.json(publicDealer(req.dealer)));

  app.patch("/api/dealer/me", auth.needDealer, (req, res) => {
    const phone = clean((req.body || {}).ph, 20);
    const email = clean((req.body || {}).email, 100);
    if (phone && !/^[0-9+\-() ]{6,20}$/.test(phone))
      return res.status(400).json({ error: "Enter a valid phone number" });
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
      return res.status(400).json({ error: "Enter a valid email address" });
    req.dealer.ph = phone;
    req.dealer.email = email;
    save();
    res.json(publicDealer(req.dealer));
  });

  app.post("/api/dealer/password", auth.needDealer, (req, res) => {
    const { current, next } = req.body || {};
    if (!auth.verifyPassword(current, req.dealer.pw))
      return res.status(400).json({ error: "Your current password is wrong" });
    if (String(next || "").length < 6)
      return res.status(400).json({ error: "New password needs at least 6 characters" });
    req.dealer.pw = auth.hashPassword(next);
    save();
    logActivity(req.dealer.n, "Changed their password");
    res.json({ ok: true });
  });
};
