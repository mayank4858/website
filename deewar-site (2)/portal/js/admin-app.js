/* Admin dashboard: sets up the menu and the pages. */
(function () {
  var shell = UI.shell({
    portal: "Admin",
    user: { name: "Administrator", role: "Deewar team" },
    logout: "/api/admin/logout",
    nav: [
      { id: "dashboard", label: "Dashboard", icon: "dashboard" },
      { id: "enquiries", label: "Enquiries", icon: "inbox" },
      { id: "catalogues", label: "Catalogues", icon: "folder" },
      { id: "dealers", label: "Dealers", icon: "users" },
      { id: "activity", label: "Activity", icon: "activity" },
      { id: "settings", label: "Settings", icon: "settings" },
    ],
    views: AdminViews,
  });

  /* Menu counters for things that need attention. */
  function refreshBadges() {
    UI.api("/api/admin/stats")
      .then(function (stats) {
        shell.setBadge("enquiries", stats.totals.newInquiries);
        shell.setBadge("catalogues", stats.totals.pendingCatalogues);
      })
      .catch(function () {});
  }

  refreshBadges();
  setInterval(refreshBadges, 60000);
})();
