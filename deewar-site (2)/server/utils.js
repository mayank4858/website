"use strict";
const crypto = require("crypto");

/* Small helpers used across the server. */

const clean = (value, max) =>
  String(value == null ? "" : value)
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .trim()
    .slice(0, max);

const uid = () => crypto.randomBytes(6).toString("hex");
const isHexColor = (value) => /^#[0-9a-fA-F]{6}$/.test(value || "");
const isDay = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value || "");

/* The dealer record without its password hash, shaped for the dashboards. */
function publicDealer(dealer) {
  return {
    id: dealer.id,
    n: dealer.n,
    ph: dealer.ph || "",
    email: dealer.email || "",
    s: dealer.s,
    ci: dealer.ci,
    u: dealer.u || "",
    active: dealer.active !== false,
    createdAt: dealer.createdAt || "",
    lastLogin: dealer.lastLogin || "",
  };
}

module.exports = { clean, uid, isHexColor, isDay, publicDealer };
