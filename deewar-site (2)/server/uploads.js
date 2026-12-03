"use strict";
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const { clean, uid, isHexColor } = require("./utils");

const IMAGE_SIGNATURES = [
  [/^\xff\xd8\xff/, ".jpg"],
  [/^\x89PNG/, ".png"],
  [/^RIFF[\s\S]{4}WEBP/, ".webp"],
];

/* Saving catalogue design images to disk. Used by both the admin and the dealers. */
function createUploads(dataDir) {
  const dir = path.join(dataDir, "uploads");
  fs.mkdirSync(dir, { recursive: true });

  const middleware = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 8 * 1024 * 1024, files: 40 },
  });

  function removeFile(url) {
    try {
      fs.unlinkSync(path.join(dir, path.basename(url)));
    } catch (err) {
      /* already gone */
    }
  }

  function removeCatalogueFiles(catalogue) {
    catalogue.items.forEach((item) => removeFile(item.url));
  }

  /* Adds every valid image in req.files to the catalogue. */
  function addDesigns(catalogue, req) {
    const color = isHexColor(req.body.color) ? req.body.color : "#a0522d";
    const prefix = clean(req.body.prefix, 20);

    /* The browser measures each image's average colour so the AI designer can match rooms. */
    let tones = [];
    try {
      tones = JSON.parse(req.body.tones || "[]");
    } catch (err) {
      /* tones are optional */
    }

    let added = 0;
    const skipped = [];

    (req.files || []).forEach((file, position) => {
      const head = file.buffer.slice(0, 16).toString("latin1");
      const type = IMAGE_SIGNATURES.find(([signature]) => signature.test(head));
      if (!type) {
        skipped.push(file.originalname);
        return;
      }
      const fileName = crypto.randomBytes(10).toString("hex") + type[1];
      fs.writeFileSync(path.join(dir, fileName), file.buffer);

      const baseName =
        clean(path.basename(file.originalname, path.extname(file.originalname)), 40) ||
        "Design " + (catalogue.items.length + 1);
      catalogue.items.push({
        id: uid(),
        code: (prefix ? prefix + " " : "") + baseName,
        url: "/uploads/" + fileName,
        k: color,
        t: isHexColor(tones[position]) ? tones[position] : color,
      });
      added++;
    });

    return { added, skipped };
  }

  return { dir, middleware, removeFile, removeCatalogueFiles, addDesigns };
}

module.exports = { createUploads };
