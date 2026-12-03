/* Dealer: the customers sent to this dealer, with quick editing. */
window.DealerViews = window.DealerViews || {};

DealerViews.enquiries = {
  title: "Enquiries",

  render: function (container) {
    var h = UI.h;
    var STATUSES = ["New", "Called", "Quoted", "Closed"];

    return UI.api("/api/dealer/inquiries").then(function (inquiries) {
      var filters = { search: "", status: "" };
      var listArea = h("div", { class: "card card-flush" });
      var count = h("span", { class: "muted small" });

      function save(inquiry, changes) {
        return UI.api("/api/dealer/inquiries/" + inquiry.id, "PATCH", changes)
          .then(function (updated) {
            Object.assign(inquiry, updated);
            UI.toast("Saved");
          })
          .catch(function (error) {
            UI.toast(error.message, "error");
          });
      }

      function row(inquiry) {
        var status = UI.select(STATUSES, inquiry.status, {
          class: "status-select",
          onchange: function (event) {
            save(inquiry, { status: event.target.value });
          },
        });
        var followUp = h("input", {
          type: "date",
          value: inquiry.followUp || "",
          class: "inline-input",
          onchange: function (event) {
            save(inquiry, { followUp: event.target.value });
          },
        });
        var note = h("input", {
          type: "text",
          value: inquiry.note || "",
          maxlength: 500,
          placeholder: "Add a note",
          class: "inline-input",
          onchange: function (event) {
            save(inquiry, { note: event.target.value });
          },
        });

        return h("tr", {}, [
          h("td", {}, [
            h("div", { text: UI.date(inquiry.createdAt) }),
            h("div", { class: "cell-sub", text: UI.relative(inquiry.createdAt) }),
          ]),
          h("td", {}, [
            h("div", { class: "cell-title", text: inquiry.name }),
            h("div", { class: "cell-sub" }, [inquiry.phone + " ", UI.phoneLinks(inquiry.phone)]),
          ]),
          h("td", { style: "max-width:280px" }, [
            h("div", { class: "cell-sub", text: inquiry.type }),
            h("div", { text: (inquiry.item || "").slice(0, 140) }),
            h("div", { class: "cell-sub", text: inquiry.place }),
          ]),
          h("td", {}, status),
          h("td", {}, followUp),
          h("td", {}, note),
        ]);
      }

      function draw() {
        var shown = inquiries.filter(function (inquiry) {
          var text = (
            inquiry.name +
            " " +
            inquiry.phone +
            " " +
            inquiry.item +
            " " +
            inquiry.place
          ).toLowerCase();
          return (
            (!filters.search || text.indexOf(filters.search) > -1) &&
            (!filters.status || inquiry.status === filters.status)
          );
        });
        count.textContent = "Showing " + shown.length + " of " + inquiries.length;
        UI.clear(listArea).append(
          UI.table(
            ["Received", "Customer", "Enquiry", "Status", "Follow up", "Note"],
            shown.map(row),
            UI.emptyState(
              "inbox",
              inquiries.length ? "No enquiries match" : "No enquiries yet",
              inquiries.length ? "Try clearing the filters." : "Customers from your area will appear here.",
            ),
          ),
        );
      }

      var search = h("input", { type: "search", placeholder: "Search name, phone or place" });
      var status = UI.select(
        [{ value: "", label: "All statuses" }].concat(
          STATUSES.map(function (s) {
            return { value: s, label: s };
          }),
        ),
        "",
      );
      search.addEventListener("input", function () {
        filters.search = search.value.trim().toLowerCase();
        draw();
      });
      status.addEventListener("change", function () {
        filters.status = status.value;
        draw();
      });

      container.append(
        h("div", { class: "toolbar" }, [search, status, h("span", { class: "spacer" }), count]),
        listArea,
      );
      draw();
    });
  },
};
