"use strict";

/* Business rules shared by the admin and dealer routes. */

const STATUSES = ["New", "Called", "Quoted", "Closed"];
const ENQUIRY_TYPES = ["Quote", "Dealer", "Distributor", "Enquiry"];

/* Catalogues made before approvals existed have no status and count as live. */
const catalogueStatus = (catalogue) => catalogue.status || "approved";
const isLive = (catalogue) => catalogueStatus(catalogue) === "approved";

/*
 * An enquiry belongs to the dealer it was assigned to. If nobody assigned it,
 * it belongs to the dealer the customer's location matched.
 */
function inquiriesFor(db, dealer) {
  return db.inquiries.filter((inquiry) =>
    inquiry.assignedTo
      ? inquiry.assignedTo === dealer.id
      : (inquiry.dealer || "").toLowerCase() === dealer.n.toLowerCase(),
  );
}

function buildStats(db, ai) {
  const countBy = (list, key) =>
    list.reduce((counts, item) => {
      counts[item[key] || "Unknown"] = (counts[item[key] || "Unknown"] || 0) + 1;
      return counts;
    }, {});

  const daily = [];
  for (let daysAgo = 13; daysAgo >= 0; daysAgo--) {
    const day = new Date(Date.now() - daysAgo * 864e5).toISOString().slice(0, 10);
    daily.push({ day, count: db.inquiries.filter((i) => i.createdAt.slice(0, 10) === day).length });
  }

  const dealerCounts = countBy(db.inquiries, "dealer");
  const topDealers = Object.entries(dealerCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    totals: {
      inquiries: db.inquiries.length,
      newInquiries: db.inquiries.filter((i) => i.status === "New").length,
      today: daily[daily.length - 1].count,
      dealers: db.dealers.filter((d) => d.active !== false).length,
      pendingCatalogues: db.catalogs.filter((c) => catalogueStatus(c) === "pending").length,
      designs: db.catalogs.reduce((sum, c) => sum + c.items.length, 0),
    },
    byStatus: countBy(db.inquiries, "status"),
    byType: countBy(db.inquiries, "type"),
    daily,
    topDealers,
    ai,
    recent: db.inquiries.slice(0, 6),
  };
}

module.exports = { STATUSES, ENQUIRY_TYPES, catalogueStatus, isLive, inquiriesFor, buildStats };
