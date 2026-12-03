/* Admin: every customer enquiry, with filters, assignment and follow-up. */
window.AdminViews = window.AdminViews || {};

AdminViews.enquiries = {
  title: "Enquiries",

  render: function (container) {
    var h = UI.h;
    var STATUSES = ["New", "Called", "Quoted", "Closed"];

    return Promise.all([UI.api("/api/admin/inquiries"), UI.api("/api/admin/dealers")]).then(
      function (results) {
        var inquiries = results[0];
        var dealers = results[1];
        var filters = { search: "", status: "", type: "", assigned: "" };
        var listArea = h("div", { class: "card card-flush" });
        var count = h("span", { class: "muted small" });

        function dealerName(id) {
          var dealer = dealers.filter(function (d) {
            return d.id === id;
          })[0];
          return dealer ? dealer.n : "";
        }

        function matches(inquiry) {
          var text = (
            inquiry.name +
            " " +
            inquiry.phone +
            " " +
            inquiry.item +
            " " +
            inquiry.place
          ).toLowerCase();
          if (filters.search && text.indexOf(filters.search) === -1) return false;
          if (filters.status && inquiry.status !== filters.status) return false;
          if (filters.type && inquiry.type !== filters.type) return false;
          if (filters.assigned === "none") return !inquiry.assignedTo;
          if (filters.assigned && inquiry.assignedTo !== filters.assigned) return false;
          return true;
        }

        function save(inquiry, changes) {
          return UI.api("/api/admin/inquiries/" + inquiry.id, "PATCH", changes).then(function (updated) {
            Object.assign(inquiry, updated);
            draw();
          });
        }

        function openDetails(inquiry) {
          var status = UI.select(STATUSES, inquiry.status);
          var assigned = UI.select(
            [{ value: "", label: "Head office (not assigned)" }].concat(
              dealers.map(function (d) {
                return { value: d.id, label: d.n + " – " + d.ci };
              }),
            ),
            inquiry.assignedTo || "",
          );
          var followUp = h("input", { type: "date", value: inquiry.followUp || "" });
          var note = h("textarea", {
            rows: 3,
            maxlength: 500,
            placeholder: "Add a note for your team",
            value: inquiry.note || "",
          });

          UI.modal({
            title: inquiry.name,
            wide: true,
            content: [
              h("dl", { class: "detail-grid" }, [
                h("div", {}, [
                  h("dt", { text: "Received" }),
                  h("dd", { text: UI.dateTime(inquiry.createdAt) }),
                ]),
                h("div", {}, [h("dt", { text: "Type" }), h("dd", { text: inquiry.type })]),
                h("div", {}, [
                  h("dt", { text: "Phone" }),
                  h("dd", {}, [inquiry.phone + " ", UI.phoneLinks(inquiry.phone)]),
                ]),
                h("div", {}, [h("dt", { text: "Place" }), h("dd", { text: inquiry.place || "–" })]),
                h("div", {}, [
                  h("dt", { text: "Dealer for this place" }),
                  h("dd", { text: inquiry.dealer || "–" }),
                ]),
                h("div", {}, [h("dt", { text: "Items asked for" }), h("dd", { text: inquiry.item || "–" })]),
              ]),
              UI.field("Status", status),
              UI.field(
                "Assigned to",
                assigned,
                "The dealer you pick will see this enquiry in their dashboard.",
              ),
              UI.field("Follow-up date", followUp),
              UI.field("Note", note),
            ],
            actions: [
              {
                label: "Cancel",
                onClick: function (close) {
                  close();
                },
              },
              {
                label: "Save",
                kind: "primary",
                onClick: function (close) {
                  return save(inquiry, {
                    status: status.value,
                    assignedTo: assigned.value,
                    followUp: followUp.value,
                    note: note.value,
                  }).then(function () {
                    UI.toast("Enquiry saved");
                    close();
                  });
                },
              },
            ],
          });
        }

        function row(inquiry) {
          var statusSelect = UI.select(STATUSES, inquiry.status, {
            class: "status-select",
            onchange: function (event) {
              save(inquiry, { status: event.target.value }).then(function () {
                UI.toast("Status updated");
              });
            },
          });
          var overdue = inquiry.followUp && inquiry.followUp < UI.today() && inquiry.status !== "Closed";

          return h("tr", {}, [
            h("td", {}, [
              h("div", { text: UI.date(inquiry.createdAt) }),
              h("div", { class: "cell-sub", text: UI.relative(inquiry.createdAt) }),
            ]),
            h("td", {}, [
              h("div", { class: "cell-title", text: inquiry.name }),
              h("div", { class: "cell-sub" }, [inquiry.phone + " ", UI.phoneLinks(inquiry.phone)]),
            ]),
            h("td", { style: "max-width:300px" }, [
              h("div", {}, [UI.pill(inquiry.type === "Quote" ? "Quote" : inquiry.type)]),
              h("div", { class: "cell-sub", text: (inquiry.item || "").slice(0, 120) }),
              h("div", { class: "cell-sub", text: inquiry.place }),
            ]),
            h("td", {}, [
              h("div", { text: dealerName(inquiry.assignedTo) || "Head office" }),
              inquiry.followUp
                ? h(
                    "div",
                    { class: "cell-sub", style: overdue ? "color:var(--danger)" : "" },
                    (overdue ? "Overdue: " : "Follow up: ") + UI.date(inquiry.followUp),
                  )
                : null,
            ]),
            h("td", {}, statusSelect),
            h("td", {}, [
              UI.button("Open", "secondary small", function () {
                openDetails(inquiry);
              }),
              h(
                "button",
                {
                  class: "icon-btn",
                  type: "button",
                  title: "Delete",
                  onclick: function () {
                    UI.confirm(
                      "Delete enquiry",
                      "Delete the enquiry from " + inquiry.name + "? This cannot be undone.",
                      "Delete",
                    ).then(function (yes) {
                      if (!yes) return;
                      UI.api("/api/admin/inquiries/" + inquiry.id, "DELETE").then(function () {
                        inquiries = inquiries.filter(function (i) {
                          return i !== inquiry;
                        });
                        draw();
                      });
                    });
                  },
                },
                UI.icon("trash"),
              ),
            ]),
          ]);
        }

        function draw() {
          var shown = inquiries.filter(matches);
          count.textContent = "Showing " + shown.length + " of " + inquiries.length;
          UI.clear(listArea).append(
            UI.table(
              ["Received", "Customer", "Enquiry", "Handled by", "Status", ""],
              shown.map(row),
              UI.emptyState(
                "inbox",
                inquiries.length ? "No enquiries match" : "No enquiries yet",
                inquiries.length
                  ? "Try clearing the filters."
                  : "Enquiries from the website will appear here.",
              ),
            ),
          );
        }

        function filterControl(key, control) {
          var event = control.tagName === "SELECT" ? "change" : "input";
          control.addEventListener(event, function () {
            filters[key] = key === "search" ? control.value.trim().toLowerCase() : control.value;
            draw();
          });
          return control;
        }

        container.append(
          h("div", { class: "toolbar" }, [
            filterControl(
              "search",
              h("input", { type: "search", placeholder: "Search name, phone, item or place" }),
            ),
            filterControl(
              "status",
              UI.select(
                [{ value: "", label: "All statuses" }].concat(
                  STATUSES.map(function (s) {
                    return { value: s, label: s };
                  }),
                ),
                "",
              ),
            ),
            filterControl(
              "type",
              UI.select([{ value: "", label: "All types" }, "Quote", "Dealer", "Distributor", "Enquiry"], ""),
            ),
            filterControl(
              "assigned",
              UI.select(
                [
                  { value: "", label: "All handlers" },
                  { value: "none", label: "Head office" },
                ].concat(
                  dealers.map(function (d) {
                    return { value: d.id, label: d.n };
                  }),
                ),
                "",
              ),
            ),
            h("span", { class: "spacer" }),
            count,
            h("a", { class: "btn btn-secondary", href: "/api/admin/inquiries.csv" }, [
              UI.icon("download"),
              "Download Excel",
            ]),
          ]),
          listArea,
        );
        draw();
      },
    );
  },
};
