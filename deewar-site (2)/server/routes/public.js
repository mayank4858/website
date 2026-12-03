"use strict";
const { clean, uid } = require("../utils");
const { ENQUIRY_TYPES, isLive } = require("../domain");

/* Routes the website itself uses: its live data and the enquiry forms. */
module.exports = function registerPublicRoutes(app, { db, save, auth }) {
  /* Catalogues, hidden catalogues and dealers shown on the website. */
  app.get("/api/site.js", (req, res) => {
    const site = {
      hidden: db.hidden,
      catalogs: db.catalogs
        .filter(isLive)
        .map((catalogue) => ({
          id: catalogue.id,
          name: catalogue.name,
          fam: catalogue.fam,
          items: catalogue.items.map((item) => ({
            c: item.code,
            g: "url(" + item.url + ") center/cover",
            k: item.k,
          })),
        }))
        .filter((catalogue) => catalogue.items.length),
      dealers: db.dealers
        .filter((dealer) => dealer.active !== false)
        .map((dealer) => ({ n: dealer.n, ph: dealer.ph, c: "India", s: dealer.s, ci: dealer.ci })),
    };
    res
      .type("application/javascript")
      .set("Cache-Control", "no-store")
      .send("window.DW=" + JSON.stringify(site).replace(/</g, "\\u003c") + ";");
  });

  /* A customer quote request or a dealer/distributor application. */
  app.post("/api/inquiries", (req, res) => {
    if (!auth.limit("inquiry:" + req.ip, 20, 36e5)) {
      return res.status(429).json({ error: "Too many requests" });
    }
    const body = req.body || {};
    const name = clean(body.name, 100);
    const phone = clean(body.phone, 20);
    if (!name || !/^[0-9+\-() ]{6,20}$/.test(phone)) {
      return res.status(400).json({ error: "Name and a valid phone are required" });
    }

    /* The browser may resend an enquiry it was unsure about; ignore the repeat. */
    const clientId = clean(body.id, 30);
    if (clientId && db.inquiries.some((i) => i.cid === clientId && i.phone === phone)) {
      return res.json({ ok: true, dup: true });
    }

    db.inquiries.unshift({
      id: uid(),
      cid: clientId,
      createdAt: new Date().toISOString(),
      type: ENQUIRY_TYPES.includes(body.type) ? body.type : "Enquiry",
      name,
      phone,
      item: clean(body.item, 1000),
      place: clean(body.place, 200),
      dealer: clean(body.dealer, 120),
      status: "New",
      note: "",
      assignedTo: "",
      followUp: "",
    });
    save();
    res.json({ ok: true });
  });
};
