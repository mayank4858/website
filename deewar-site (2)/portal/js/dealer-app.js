/* Dealer dashboard: sets up the menu and the pages. */
(function () {
  UI.api("/api/dealer/me").then(function (dealer) {
    var shell = UI.shell({
      portal: "Partner portal",
      user: { name: dealer.n, role: dealer.ci },
      logout: "/api/dealer/logout",
      nav: [
        { id: "overview", label: "Overview", icon: "dashboard" },
        { id: "enquiries", label: "Enquiries", icon: "inbox" },
        { id: "catalogues", label: "My catalogues", icon: "folder" },
        { id: "account", label: "My account", icon: "user" },
        { id: "help", label: "Help", icon: "book" },
      ],
      views: DealerViews,
    });

    /* Show how many new enquiries are waiting. */
    function refreshBadge() {
      UI.api("/api/dealer/inquiries")
        .then(function (inquiries) {
          shell.setBadge(
            "enquiries",
            inquiries.filter(function (i) {
              return i.status === "New";
            }).length,
          );
        })
        .catch(function () {});
    }

    refreshBadge();
    setInterval(refreshBadge, 60000);
  });
})();
