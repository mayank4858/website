/* Dealer: the first page after signing in. */
window.DealerViews = window.DealerViews || {};

DealerViews.overview = {
  title: "Overview",

  render: function (container) {
    var h = UI.h;

    return Promise.all([
      UI.api("/api/dealer/me"),
      UI.api("/api/dealer/inquiries"),
      UI.api("/api/dealer/catalogs"),
    ]).then(function (results) {
      var dealer = results[0];
      var inquiries = results[1];
      var catalogues = results[2];
      var today = UI.today();

      function count(test) {
        return inquiries.filter(test).length;
      }
      var due = inquiries.filter(function (i) {
        return i.followUp && i.followUp <= today && i.status !== "Closed";
      });

      container.append(
        h("p", {
          class: "muted",
          style: "margin-bottom:16px",
          text: "Welcome back, " + dealer.n + ". Here is what needs your attention.",
        }),
        h("div", { class: "kpis" }, [
          UI.kpi(
            "New enquiries",
            count(function (i) {
              return i.status === "New";
            }),
            "Not contacted yet",
            count(function (i) {
              return i.status === "New";
            })
              ? "alert"
              : "",
          ),
          UI.kpi(
            "In progress",
            count(function (i) {
              return i.status === "Called" || i.status === "Quoted";
            }),
            "Called or quoted",
          ),
          UI.kpi(
            "Closed",
            count(function (i) {
              return i.status === "Closed";
            }),
          ),
          UI.kpi("Follow-ups due", due.length, "Today or overdue", due.length ? "alert" : ""),
        ]),
      );

      var dueRows = due.map(function (inquiry) {
        return h("tr", {}, [
          h("td", {}, [
            h("div", { class: "cell-title", text: inquiry.name }),
            h("div", { class: "cell-sub", text: inquiry.phone }),
          ]),
          h("td", { text: UI.date(inquiry.followUp) }),
          h("td", {}, UI.phoneLinks(inquiry.phone)),
        ]);
      });

      var latestRows = inquiries.slice(0, 6).map(function (inquiry) {
        return h("tr", {}, [
          h("td", {}, [
            h("div", { class: "cell-title", text: inquiry.name }),
            h("div", { class: "cell-sub", text: inquiry.place }),
          ]),
          h("td", { text: UI.relative(inquiry.createdAt) }),
          h("td", {}, UI.pill(inquiry.status)),
        ]);
      });

      var catalogueRows = catalogues.map(function (catalogue) {
        return h("tr", {}, [
          h("td", { class: "cell-title", text: catalogue.name }),
          h("td", { text: catalogue.items.length + " designs" }),
          h("td", {}, UI.pill(catalogue.status)),
        ]);
      });

      container.append(
        h("div", { class: "grid grid-even" }, [
          h("div", { class: "card card-flush" }, [
            h("header", { class: "card-head" }, h("h2", { text: "Call these customers" })),
            h(
              "div",
              { class: "card-body" },
              UI.table(
                ["Customer", "Follow up on", ""],
                dueRows,
                UI.emptyState(
                  "check",
                  "You are all caught up",
                  "Follow-ups you set will show here on the day.",
                ),
              ),
            ),
          ]),
          h("div", { class: "card card-flush" }, [
            h("header", { class: "card-head" }, [
              h("h2", { text: "Latest enquiries" }),
              h("a", { href: "#/enquiries", text: "View all" }),
            ]),
            h(
              "div",
              { class: "card-body" },
              UI.table(
                ["Customer", "Received", "Status"],
                latestRows,
                UI.emptyState("inbox", "No enquiries yet", "Customers from your area will appear here."),
              ),
            ),
          ]),
        ]),
        h("div", { class: "card card-flush" }, [
          h("header", { class: "card-head" }, [
            h("h2", { text: "Your catalogues" }),
            h("a", { href: "#/catalogues", text: "Manage" }),
          ]),
          h(
            "div",
            { class: "card-body" },
            UI.table(
              ["Catalogue", "Designs", "Status"],
              catalogueRows,
              UI.emptyState(
                "folder",
                "No catalogues yet",
                "Upload your own designs and we will publish them after review.",
                h("a", { class: "btn btn-primary", href: "#/catalogues" }, "Add a catalogue"),
              ),
            ),
          ),
        ]),
      );
    });
  },
};
