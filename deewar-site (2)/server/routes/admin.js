"use strict";
const { clean, uid, isDay, publicDealer } = require("../utils");
const { STATUSES, catalogueStatus, inquiriesFor, buildStats } = require("../domain");

const BUILT_IN = require("../builtin.json");
const CATALOGUE_STATUSES = ["approved", "pending", "rejected"];

/* Everything the admin dashboard can do. */
module.exports = function registerAdminRoutes(app, { db, save, logActivity, auth, uploads, ai }) {
  const needAdmin = auth.needAdmin;
  const findInquiry = (id) => db.inquiries.find((i) => i.id === id);
  const findCatalogue = (id) => db.catalogs.find((c) => c.id === id);
  const findDealer = (id) => db.dealers.find((d) => d.id === id);
  const dealerName = (id) => (findDealer(id) ? findDealer(id).n : "");

  /* ----- overview ----- */

  app.get("/api/admin/stats", needAdmin, (req, res) => res.json(buildStats(db, ai.getUsage())));
  app.get("/api/admin/activity", needAdmin, (req, res) => res.json(db.activity));

  app.get("/api/admin/backup", needAdmin, (req, res) => {
    res.set(
      "Content-Disposition",
      'attachment; filename="deewar-backup-' + new Date().toISOString().slice(0, 10) + '.json"',
    );
    res.type("application/json").send(JSON.stringify(db, null, 2));
  });

  /* ----- enquiries ----- */

  app.get("/api/admin/inquiries", needAdmin, (req, res) => res.json(db.inquiries));

  app.patch("/api/admin/inquiries/:id", needAdmin, (req, res) => {
    const inquiry = findInquiry(req.params.id);
    if (!inquiry) return res.sendStatus(404);
    const { status, note, assignedTo, followUp } = req.body;

    if (STATUSES.includes(status) && status !== inquiry.status) {
      inquiry.status = status;
      logActivity("Admin", inquiry.name + ": marked " + status);
    }
    if (typeof note === "string") inquiry.note = clean(note, 500);
    if (assignedTo !== undefined) {
      const dealerId = findDealer(assignedTo) ? assignedTo : "";
      if (dealerId !== inquiry.assignedTo) {
        inquiry.assignedTo = dealerId;
        logActivity("Admin", inquiry.name + ": assigned to " + (dealerName(dealerId) || "head office"));
      }
    }
    if (followUp !== undefined) inquiry.followUp = isDay(followUp) ? followUp : "";
    inquiry.updatedAt = new Date().toISOString();
    save();
    res.json(inquiry);
  });

  app.delete("/api/admin/inquiries/:id", needAdmin, (req, res) => {
    db.inquiries = db.inquiries.filter((i) => i.id !== req.params.id);
    save();
    res.json({ ok: true });
  });

  app.get("/api/admin/inquiries.csv", needAdmin, (req, res) => {
    const cell = (value) => {
      let text = String(value == null ? "" : value);
      if (/^[=+\-@]/.test(text)) text = "'" + text; // stops spreadsheet formulas
      return '"' + text.replace(/"/g, '""') + '"';
    };
    const rows = [
      [
        "Date",
        "Type",
        "Name",
        "Phone",
        "Items",
        "Place",
        "Dealer chosen",
        "Assigned to",
        "Status",
        "Follow-up",
        "Note",
      ],
    ].concat(
      db.inquiries.map((i) => [
        i.createdAt.replace("T", " ").slice(0, 16),
        i.type,
        i.name,
        i.phone,
        i.item,
        i.place,
        i.dealer,
        dealerName(i.assignedTo),
        i.status,
        i.followUp,
        i.note,
      ]),
    );
    res
      .set({
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="deewar-enquiries.csv"',
      })
      .send("\ufeff" + rows.map((row) => row.map(cell).join(",")).join("\r\n"));
  });

  /* ----- catalogues ----- */

  app.get("/api/admin/catalogs", needAdmin, (req, res) => {
    res.json({
      catalogs: db.catalogs.map((c) => ({
        ...c,
        status: catalogueStatus(c),
        ownerName: dealerName(c.owner),
      })),
      hidden: db.hidden,
      builtin: BUILT_IN,
    });
  });

  app.post("/api/admin/catalogs", needAdmin, (req, res) => {
    const name = clean(req.body.name, 80);
    if (!name) return res.status(400).json({ error: "Name required" });
    const catalogue = {
      id: "x" + uid(),
      name,
      fam: clean(req.body.fam, 60) || "New Arrivals",
      status: "approved",
      items: [],
    };
    db.catalogs.push(catalogue);
    logActivity("Admin", "Created catalogue " + name);
    res.json(catalogue);
  });

  app.patch("/api/admin/catalogs/:id", needAdmin, (req, res) => {
    const catalogue = findCatalogue(req.params.id);
    if (!catalogue) return res.sendStatus(404);
    if (req.body.name) catalogue.name = clean(req.body.name, 80);
    if (req.body.fam) catalogue.fam = clean(req.body.fam, 60);
    if (CATALOGUE_STATUSES.includes(req.body.status) && req.body.status !== catalogueStatus(catalogue)) {
      catalogue.status = req.body.status;
      catalogue.rejectNote = req.body.status === "rejected" ? clean(req.body.rejectNote, 300) : "";
      logActivity("Admin", "Catalogue " + catalogue.name + ": " + req.body.status);
    }
    save();
    res.json(catalogue);
  });

  app.delete("/api/admin/catalogs/:id", needAdmin, (req, res) => {
    const catalogue = findCatalogue(req.params.id);
    if (!catalogue) return res.sendStatus(404);
    uploads.removeCatalogueFiles(catalogue);
    db.catalogs = db.catalogs.filter((c) => c !== catalogue);
    logActivity("Admin", "Deleted catalogue " + catalogue.name);
    res.json({ ok: true });
  });

  app.post(
    "/api/admin/catalogs/:id/designs",
    needAdmin,
    uploads.middleware.array("images", 40),
    (req, res) => {
      const catalogue = findCatalogue(req.params.id);
      if (!catalogue) return res.sendStatus(404);
      const result = uploads.addDesigns(catalogue, req);
      logActivity("Admin", "Added " + result.added + " designs to " + catalogue.name);
      res.json(result);
    },
  );

  app.delete("/api/admin/catalogs/:id/designs/:designId", needAdmin, (req, res) => {
    const catalogue = findCatalogue(req.params.id);
    const design = catalogue && catalogue.items.find((i) => i.id === req.params.designId);
    if (!design) return res.sendStatus(404);
    uploads.removeFile(design.url);
    catalogue.items = catalogue.items.filter((i) => i !== design);
    save();
    res.json({ ok: true });
  });

  /* Hide or show one of the original catalogues on the website. */
  app.post("/api/admin/hidden", needAdmin, (req, res) => {
    const id = clean(req.body.id, 20);
    const original = BUILT_IN.find((b) => b.id === id);
    if (!original || original.core) return res.status(400).json({ error: "This catalogue cannot be hidden" });
    db.hidden = db.hidden.filter((h) => h !== id);
    if (req.body.hidden) db.hidden.push(id);
    logActivity("Admin", (req.body.hidden ? "Hid " : "Showed ") + original.name);
    res.json(db.hidden);
  });

  /* ----- dealers ----- */

  const validLogin = (username, password) =>
    /^[a-z0-9._-]{3,40}$/.test(username) && String(password || "").length >= 6;
  const loginTaken = (username, except) => db.dealers.some((d) => d.u === username && d !== except);

  app.get("/api/admin/dealers", needAdmin, (req, res) => {
    res.json(
      db.dealers.map((dealer) => {
        const enquiries = inquiriesFor(db, dealer);
        const catalogues = db.catalogs.filter((c) => c.owner === dealer.id);
        return {
          ...publicDealer(dealer),
          stats: {
            enquiries: enquiries.length,
            newEnquiries: enquiries.filter((i) => i.status === "New").length,
            catalogues: catalogues.length,
            pendingCatalogues: catalogues.filter((c) => catalogueStatus(c) === "pending").length,
          },
        };
      }),
    );
  });

  app.post("/api/admin/dealers", needAdmin, (req, res) => {
    const dealer = {
      id: uid(),
      n: clean(req.body.n, 100),
      ph: clean(req.body.ph, 20),
      email: clean(req.body.email, 100),
      s: clean(req.body.s, 60),
      ci: clean(req.body.ci, 60),
      active: true,
      createdAt: new Date().toISOString(),
    };
    if (!dealer.n || !dealer.s || !dealer.ci)
      return res.status(400).json({ error: "Name, state and city are required" });

    const username = clean(req.body.u, 40).toLowerCase();
    if (!validLogin(username, req.body.p)) {
      return res
        .status(400)
        .json({ error: "Username (3+ letters or numbers) and password (6+ characters) are required" });
    }
    if (loginTaken(username)) return res.status(400).json({ error: "That username is already taken" });
    dealer.u = username;
    dealer.pw = auth.hashPassword(req.body.p);

    db.dealers.push(dealer);
    logActivity("Admin", "Added dealer " + dealer.n);
    res.json(publicDealer(dealer));
  });

  app.patch("/api/admin/dealers/:id", needAdmin, (req, res) => {
    const dealer = findDealer(req.params.id);
    if (!dealer) return res.sendStatus(404);
    ["n", "ph", "email", "s", "ci"].forEach((field) => {
      if (typeof req.body[field] === "string") dealer[field] = clean(req.body[field], 100);
    });
    if (typeof req.body.active === "boolean" && req.body.active !== (dealer.active !== false)) {
      dealer.active = req.body.active;
      logActivity("Admin", (dealer.active ? "Switched on " : "Switched off ") + dealer.n);
    }
    save();
    res.json(publicDealer(dealer));
  });

  app.patch("/api/admin/dealers/:id/login", needAdmin, (req, res) => {
    const dealer = findDealer(req.params.id);
    if (!dealer) return res.sendStatus(404);
    const username = clean(req.body.u, 40).toLowerCase();
    if (!validLogin(username, req.body.p)) {
      return res
        .status(400)
        .json({ error: "Username (3+ letters or numbers) and password (6+ characters) are required" });
    }
    if (loginTaken(username, dealer))
      return res.status(400).json({ error: "That username is already taken" });
    dealer.u = username;
    dealer.pw = auth.hashPassword(req.body.p);
    logActivity("Admin", "Reset login for " + dealer.n);
    res.json({ ok: true });
  });

  app.delete("/api/admin/dealers/:id", needAdmin, (req, res) => {
    const dealer = findDealer(req.params.id);
    if (!dealer) return res.sendStatus(404);
    db.catalogs.filter((c) => c.owner === dealer.id).forEach(uploads.removeCatalogueFiles);
    db.catalogs = db.catalogs.filter((c) => c.owner !== dealer.id);
    db.inquiries.forEach((i) => {
      if (i.assignedTo === dealer.id) i.assignedTo = "";
    });
    db.dealers = db.dealers.filter((d) => d !== dealer);
    logActivity("Admin", "Removed dealer " + dealer.n);
    res.json({ ok: true });
  });
};
