"use strict";
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const SESSION_DAYS = 7;
const ADMIN_COOKIE = "dw_admin";
const DEALER_COOKIE = "dw_dealer";

/*
 * Logins, sessions and request limits.
 * Sessions are signed cookies, so nothing needs to be stored on the server.
 */
function createAuth({ dataDir, db, adminPassword }) {
  let secret = process.env.SESSION_SECRET;
  if (!secret) {
    const secretFile = path.join(dataDir, "secret.key");
    try {
      secret = fs.readFileSync(secretFile, "utf8");
    } catch (err) {
      secret = crypto.randomBytes(32).toString("hex");
      fs.writeFileSync(secretFile, secret, { mode: 0o600 });
    }
  }

  const sign = (value) => crypto.createHmac("sha256", secret).update(value).digest("hex");
  const digest = (value) => crypto.createHash("sha256").update(String(value)).digest();

  /* ----- passwords ----- */

  function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    return salt + ":" + crypto.scryptSync(String(password), salt, 32).toString("hex");
  }

  function verifyPassword(password, stored) {
    if (!stored) return false;
    const [salt, hex] = stored.split(":");
    const attempt = crypto.scryptSync(String(password), salt, 32);
    const expected = Buffer.from(hex, "hex");
    return attempt.length === expected.length && crypto.timingSafeEqual(attempt, expected);
  }

  /* The admin password is the ADMIN_PASSWORD setting until it is changed in the dashboard. */
  function adminPasswordOk(candidate) {
    const stored = db.settings.adminPasswordHash;
    if (stored) return verifyPassword(candidate, stored);
    return crypto.timingSafeEqual(digest(candidate), digest(adminPassword));
  }

  function setAdminPassword(password) {
    db.settings.adminPasswordHash = hashPassword(password);
  }

  /* ----- sessions ----- */

  function readCookie(req, name) {
    const entry = (req.headers.cookie || "")
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(name + "="));
    return entry ? decodeURIComponent(entry.slice(name.length + 1)) : "";
  }

  function startSession(req, res, cookieName, id) {
    const expires = Date.now() + SESSION_DAYS * 864e5;
    const body = id + "." + expires;
    res.cookie(cookieName, body + "." + sign(body), {
      httpOnly: true,
      sameSite: "strict",
      secure: req.secure,
      maxAge: SESSION_DAYS * 864e5,
    });
  }

  function readSession(req, cookieName) {
    const parts = readCookie(req, cookieName).split(".");
    if (parts.length !== 3) return null;
    const [id, expires, signature] = parts;
    if (Number(expires) < Date.now()) return null;
    const expected = Buffer.from(sign(id + "." + expires));
    const given = Buffer.from(signature);
    if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
    return id;
  }

  const isAdmin = (req) => readSession(req, ADMIN_COOKIE) === "admin";

  function dealerFromReq(req) {
    const id = readSession(req, DEALER_COOKIE);
    const dealer = id && db.dealers.find((d) => d.id === id);
    return dealer && dealer.active !== false ? dealer : null;
  }

  const needAdmin = (req, res, next) =>
    isAdmin(req) ? next() : res.status(401).json({ error: "Not logged in" });

  const needDealer = (req, res, next) => {
    const dealer = dealerFromReq(req);
    if (!dealer) return res.status(401).json({ error: "Not logged in" });
    req.dealer = dealer;
    next();
  };

  /* ----- request limits ----- */

  const hits = new Map();

  function limit(key, max, windowMs) {
    const now = Date.now();
    const recent = (hits.get(key) || []).filter((time) => now - time < windowMs);
    if (recent.length >= max) {
      hits.set(key, recent);
      return false;
    }
    recent.push(now);
    hits.set(key, recent);
    return true;
  }
  setInterval(() => {
    const now = Date.now();
    for (const [key, times] of hits) {
      if (!times.some((time) => now - time < 36e5)) hits.delete(key);
    }
  }, 36e5);

  return {
    ADMIN_COOKIE,
    DEALER_COOKIE,
    hashPassword,
    verifyPassword,
    adminPasswordOk,
    setAdminPassword,
    startSession,
    isAdmin,
    dealerFromReq,
    needAdmin,
    needDealer,
    limit,
  };
}

module.exports = { createAuth };
