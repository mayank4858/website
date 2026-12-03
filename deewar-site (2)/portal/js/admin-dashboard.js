/* Admin: the overview page with the numbers and charts. */
window.AdminViews = window.AdminViews || {};

AdminViews.dashboard = {
  title: "Dashboard",

  render: function (container) {
    var h = UI.h;

    return UI.api("/api/admin/stats").then(function (stats) {
      var totals = stats.totals;
      var ai = stats.ai;

      container.append(
        h("div", { class: "kpis" }, [
          UI.kpi(
            "New enquiries",
            totals.newInquiries,
            "Waiting for a first call",
            totals.newInquiries ? "alert" : "",
          ),
          UI.kpi("Received today", totals.today),
          UI.kpi("All enquiries", totals.inquiries),
          UI.kpi("Active dealers", totals.dealers),
          UI.kpi(
            "Catalogues to review",
            totals.pendingCatalogues,
            "Sent in by dealers",
            totals.pendingCatalogues ? "alert" : "",
          ),
          UI.kpi(
            "AI designs today",
            ai.used + " / " + ai.limit,
            ai.enabled ? "AI designer is on" : "AI designer is off",
          ),
        ]),
      );

      if (totals.pendingCatalogues) {
        container.append(
          h(
            "div",
            { class: "card" },
            h("div", { class: "card-body toolbar", style: "margin:0" }, [
              h("span", {
                text: totals.pendingCatalogues + " catalogue(s) from dealers are waiting for your approval.",
              }),
              h("span", { class: "spacer" }),
              h("a", { class: "btn btn-primary btn-small", href: "#/catalogues" }, "Review now"),
            ]),
          ),
        );
      }

      var chartPoints = stats.daily.map(function (entry) {
        return {
          label: new Date(entry.day).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
          value: entry.count,
        };
      });

      container.append(
        h("div", { class: "grid grid-2" }, [
          UI.card("Enquiries, last 14 days", UI.barChart(chartPoints)),
          h("div", {}, [
            UI.card("By status", UI.breakdown(stats.byStatus, ["New", "Called", "Quoted", "Closed"])),
            UI.card("By type", UI.breakdown(stats.byType, ["Quote", "Dealer", "Distributor", "Enquiry"])),
          ]),
        ]),
      );

      var recentRows = stats.recent.map(function (inquiry) {
        return h("tr", {}, [
          h("td", {}, [
            h("div", { class: "cell-title", text: inquiry.name }),
            h("div", { class: "cell-sub", text: inquiry.phone }),
          ]),
          h("td", { text: inquiry.type }),
          h("td", { text: UI.relative(inquiry.createdAt) }),
          h("td", {}, UI.pill(inquiry.status)),
        ]);
      });

      var dealerRows = stats.topDealers.map(function (dealer) {
        return h("tr", {}, [h("td", { text: dealer.name }), h("td", { text: dealer.count })]);
      });

      container.append(
        h("div", { class: "grid grid-2" }, [
          h("div", { class: "card card-flush" }, [
            h("header", { class: "card-head" }, [
              h("h2", { text: "Latest enquiries" }),
              h("a", { href: "#/enquiries", text: "View all" }),
            ]),
            h(
              "div",
              { class: "card-body" },
              UI.table(
                ["Customer", "Type", "Received", "Status"],
                recentRows,
                UI.emptyState(
                  "inbox",
                  "No enquiries yet",
                  "New enquiries from the website will appear here.",
                ),
              ),
            ),
          ]),
          h("div", { class: "card card-flush" }, [
            h("header", { class: "card-head" }, h("h2", { text: "Enquiries by dealer" })),
            h(
              "div",
              { class: "card-body" },
              UI.table(
                ["Dealer", "Enquiries"],
                dealerRows,
                UI.emptyState("users", "Nothing yet", "Dealer numbers will show here."),
              ),
            ),
          ]),
        ]),
      );
    });
  },
};
