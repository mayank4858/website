"use strict";
const { clean, uid, isDay } = require("../utils");
const { STATUSES, catalogueStatus, inquiriesFor } = require("../domain");

const MAX_CATALOGUES_PER_DEALER = 20;
const MAX_DESIGNS_PER_CATALOGUE = 300;

/*
 * What a dealer can do: work their own enquiries and manage their own catalogues.
 * A dealer's catalogue only goes live on the website after the admin approves it.
 */
module.exports = function registerDealerRoutes(app, { db, save, logActivity, auth, uploads }) {
  const needDealer = auth.needDealer;

  /* ----- enquiries ----- */

  app.get("/api/dealer/inquiries", needDealer, (req, res) => res.json(inquiriesFor(db, req.dealer)));

  app.patch("/api/dealer/inquiries/:id", needDealer, (req, res) => {
    const inquiry = inquiriesFor(db, req.dealer).find((i) => i.id === req.params.id);
    if (!inquiry) return res.sendStatus(404);
    const { status, note, followUp } = req.body;
    if (STATUSES.includes(status)) inquiry.status = status;
    if (typeof note === "string") inquiry.note = clean(note, 500);
    if (followUp !== undefined) inquiry.followUp = isDay(followUp) ? followUp : "";
    inquiry.updatedAt = new Date().toISOString();
    save();
    res.json(inquiry);
  });

  /* ----- catalogues ----- */

  const ownCatalogues = (dealer) => db.catalogs.filter((c) => c.owner === dealer.id);
  const ownCatalogue = (req) => ownCatalogues(req.dealer).find((c) => c.id === req.params.id);

  /* Any change sends a live catalogue back to the admin for review. */
  function needsReview(catalogue) {
    catalogue.status = "pending";
    catalogue.rejectNote = "";
  }

  app.get("/api/dealer/catalogs", needDealer, (req, res) => {
    res.json(ownCatalogues(req.dealer).map((c) => ({ ...c, status: catalogueStatus(c) })));
  });

  app.post("/api/dealer/catalogs", needDealer, (req, res) => {
    const name = clean(req.body.name, 80);
    if (!name) return res.status(400).json({ error: "Give the catalogue a name" });
    if (ownCatalogues(req.dealer).length >= MAX_CATALOGUES_PER_DEALER) {
      return res.status(400).json({ error: "You have reached the catalogue limit" });
    }
    const catalogue = {
      id: "x" + uid(),
      name,
      fam: clean(req.body.fam, 60) || "New Arrivals",
      owner: req.dealer.id,
      status: "pending",
      items: [],
    };
    db.catalogs.push(catalogue);
    logActivity(req.dealer.n, "Created catalogue " + name);
    res.json(catalogue);
  });

  app.patch("/api/dealer/catalogs/:id", needDealer, (req, res) => {
    const catalogue = ownCatalogue(req);
    if (!catalogue) return res.sendStatus(404);
    if (req.body.name) catalogue.name = clean(req.body.name, 80);
    if (req.body.fam) catalogue.fam = clean(req.body.fam, 60);
    needsReview(catalogue);
    save();
    res.json(catalogue);
  });

  app.delete("/api/dealer/catalogs/:id", needDealer, (req, res) => {
    const catalogue = ownCatalogue(req);
    if (!catalogue) return res.sendStatus(404);
    uploads.removeCatalogueFiles(catalogue);
    db.catalogs = db.catalogs.filter((c) => c !== catalogue);
    logActivity(req.dealer.n, "Deleted catalogue " + catalogue.name);
    res.json({ ok: true });
  });

  app.post(
    "/api/dealer/catalogs/:id/designs",
    needDealer,
    uploads.middleware.array("images", 40),
    (req, res) => {
      const catalogue = ownCatalogue(req);
      if (!catalogue) return res.sendStatus(404);
      if (catalogue.items.length + (req.files || []).length > MAX_DESIGNS_PER_CATALOGUE) {
        return res
          .status(400)
          .json({ error: "A catalogue can hold up to " + MAX_DESIGNS_PER_CATALOGUE + " designs" });
      }
      const result = uploads.addDesigns(catalogue, req);
      if (result.added) needsReview(catalogue);
      logActivity(req.dealer.n, "Uploaded " + result.added + " designs to " + catalogue.name);
      res.json(result);
    },
  );

  app.delete("/api/dealer/catalogs/:id/designs/:designId", needDealer, (req, res) => {
    const catalogue = ownCatalogue(req);
    const design = catalogue && catalogue.items.find((i) => i.id === req.params.designId);
    if (!design) return res.sendStatus(404);
    uploads.removeFile(design.url);
    catalogue.items = catalogue.items.filter((i) => i !== design);
    needsReview(catalogue);
    save();
    res.json({ ok: true });
  });
};
