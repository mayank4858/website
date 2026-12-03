"use strict";
const fs = require("fs");
const path = require("path");

/*
 * A small JSON-file database. Everything lives in one object (db.data) that the
 * routes read and change directly, then call save().
 */
function createDatabase(dataDir) {
  fs.mkdirSync(dataDir, { recursive: true });
  const file = path.join(dataDir, "db.json");

  const data = {
    inquiries: [],
    catalogs: [],
    dealers: [],
    hidden: [],
    activity: [],
    settings: {},
  };
  try {
    Object.assign(data, JSON.parse(fs.readFileSync(file, "utf8")));
  } catch (err) {
    /* first run: start empty */
  }

  let saving = false;
  let saveAgain = false;

  function save() {
    if (saving) {
      saveAgain = true;
      return;
    }
    saving = true;
    const temp = file + ".tmp";
    fs.writeFile(temp, JSON.stringify(data), (err) => {
      if (!err) {
        try {
          fs.renameSync(temp, file);
        } catch (renameError) {
          console.error(renameError);
        }
      }
      saving = false;
      if (saveAgain) {
        saveAgain = false;
        save();
      }
    });
  }

  /* Keep a copy of the database for each day, last 14 days. */
  function backup() {
    try {
      const folder = path.join(dataDir, "backups");
      fs.mkdirSync(folder, { recursive: true });
      fs.copyFileSync(file, path.join(folder, "db-" + new Date().toISOString().slice(0, 10) + ".json"));
      fs.readdirSync(folder)
        .sort()
        .slice(0, -14)
        .forEach((name) => fs.unlinkSync(path.join(folder, name)));
    } catch (err) {
      /* nothing to back up yet */
    }
  }
  setInterval(backup, 6 * 3600 * 1000);
  setTimeout(backup, 5000);

  function logActivity(actor, text) {
    data.activity.unshift({ at: new Date().toISOString(), actor, text });
    data.activity.length = Math.min(data.activity.length, 300);
    save();
  }

  return { data, file, save, logActivity };
}

module.exports = { createDatabase };
