/* Admin: all catalogues, including the ones dealers send in for approval. */
window.AdminViews = window.AdminViews || {};

AdminViews.catalogues = {
  title: "Catalogues",

  render: function (container) {
    var h = UI.h;
    var FAMILIES = ["UV Sheets & Film", "PVC Panels", "Fluted Panels", "WPC Louvers"];

    return UI.api("/api/admin/catalogs").then(function (data) {
      var tab = data.catalogs.some(function (c) {
        return c.status === "pending";
      })
        ? "pending"
        : "uploaded";
      var expanded = {};
      var body = h("div");

      function reload() {
        return UI.api("/api/admin/catalogs").then(function (fresh) {
          data = fresh;
          draw();
        });
      }

      function run(request, message) {
        return request
          .then(function () {
            if (message) UI.toast(message);
            return reload();
          })
          .catch(function (error) {
            UI.toast(error.message, "error");
          });
      }

      /* ----- popups ----- */

      function openCreate() {
        var name = h("input", { type: "text", maxlength: 80, placeholder: "e.g. Walnut Fluted Series" });
        var family = h("input", { type: "text", list: "families", value: FAMILIES[1] });
        UI.modal({
          title: "New catalogue",
          content: [
            UI.field("Catalogue name", name),
            UI.field("Family", family, "Pick one of the suggestions or type a new one."),
            h(
              "datalist",
              { id: "families" },
              FAMILIES.map(function (f) {
                return h("option", { value: f });
              }),
            ),
          ],
          actions: [
            {
              label: "Cancel",
              onClick: function (close) {
                close();
              },
            },
            {
              label: "Create",
              kind: "primary",
              onClick: function (close) {
                return run(
                  UI.api("/api/admin/catalogs", "POST", { name: name.value, fam: family.value }),
                  "Catalogue created",
                ).then(close);
              },
            },
          ],
        });
      }

      function openUpload(catalogue) {
        var files = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp", multiple: true });
        var prefix = h("input", { type: "text", maxlength: 20, placeholder: "optional, e.g. DW" });
        var color = h("input", { type: "color", value: "#a0522d" });
        UI.modal({
          title: "Upload designs to " + catalogue.name,
          content: [
            UI.field(
              "Design images",
              files,
              "JPG, PNG or WebP, up to 8 MB each. The file name becomes the design code, so name them like DW 101.jpg.",
            ),
            UI.field("Code prefix", prefix),
            UI.field("Card colour", color),
          ],
          actions: [
            {
              label: "Cancel",
              onClick: function (close) {
                close();
              },
            },
            {
              label: "Upload",
              kind: "primary",
              onClick: function (close) {
                if (!files.files.length) {
                  UI.toast("Choose at least one image", "error");
                  return;
                }
                return buildDesignForm(files.files, color.value, prefix.value)
                  .then(function (form) {
                    return UI.api("/api/admin/catalogs/" + catalogue.id + "/designs", "POST", form);
                  })
                  .then(function (result) {
                    UI.toast(
                      result.added +
                        " designs added" +
                        (result.skipped.length ? ", " + result.skipped.length + " skipped" : ""),
                    );
                    expanded[catalogue.id] = true;
                    close();
                    return reload();
                  })
                  .catch(function (error) {
                    UI.toast(error.message, "error");
                  });
              },
            },
          ],
        });
      }

      function openRename(catalogue) {
        var name = h("input", { type: "text", value: catalogue.name, maxlength: 80 });
        UI.modal({
          title: "Rename catalogue",
          content: UI.field("Catalogue name", name),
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
                return run(
                  UI.api("/api/admin/catalogs/" + catalogue.id, "PATCH", { name: name.value }),
                  "Renamed",
                ).then(close);
              },
            },
          ],
        });
      }

      function openReject(catalogue) {
        var reason = h("textarea", { rows: 3, maxlength: 300, placeholder: "Tell the dealer what to fix" });
        UI.modal({
          title: "Do not approve this catalogue",
          content: UI.field("Reason (the dealer will see this)", reason),
          actions: [
            {
              label: "Cancel",
              onClick: function (close) {
                close();
              },
            },
            {
              label: "Send back",
              kind: "danger",
              onClick: function (close) {
                return run(
                  UI.api("/api/admin/catalogs/" + catalogue.id, "PATCH", {
                    status: "rejected",
                    rejectNote: reason.value,
                  }),
                  "Sent back to the dealer",
                ).then(close);
              },
            },
          ],
        });
      }

      function confirmDelete(catalogue) {
        UI.confirm(
          "Delete catalogue",
          "Delete " + catalogue.name + " and all of its " + catalogue.items.length + " designs?",
          "Delete",
        ).then(function (yes) {
          if (yes) run(UI.api("/api/admin/catalogs/" + catalogue.id, "DELETE"), "Catalogue deleted");
        });
      }

      /* ----- one catalogue ----- */

      function catalogueCard(catalogue) {
        var isOpen = expanded[catalogue.id] || tab === "pending";
        var actions = [];

        if (catalogue.status !== "approved")
          actions.push(
            UI.button(
              "Approve",
              "primary small",
              function () {
                run(
                  UI.api("/api/admin/catalogs/" + catalogue.id, "PATCH", { status: "approved" }),
                  "Catalogue is now live on the website",
                );
              },
              "check",
            ),
          );
        if (catalogue.status === "pending")
          actions.push(
            UI.button("Send back", "secondary small", function () {
              openReject(catalogue);
            }),
          );
        actions.push(
          UI.button(
            "Upload designs",
            "secondary small",
            function () {
              openUpload(catalogue);
            },
            "upload",
          ),
        );
        actions.push(
          h(
            "button",
            {
              class: "icon-btn",
              type: "button",
              title: "Rename",
              onclick: function () {
                openRename(catalogue);
              },
            },
            UI.icon("edit"),
          ),
        );
        actions.push(
          h(
            "button",
            {
              class: "icon-btn",
              type: "button",
              title: "Delete",
              onclick: function () {
                confirmDelete(catalogue);
              },
            },
            UI.icon("trash"),
          ),
        );

        var thumbs = catalogue.items.map(function (design) {
          return h("div", { class: "thumb" }, [
            h("img", { src: design.url, alt: design.code, loading: "lazy" }),
            h(
              "button",
              {
                type: "button",
                title: "Delete design",
                onclick: function () {
                  run(
                    UI.api("/api/admin/catalogs/" + catalogue.id + "/designs/" + design.id, "DELETE"),
                    "Design deleted",
                  );
                },
              },
              UI.icon("x"),
            ),
            h("div", { text: design.code }),
          ]);
        });

        return h("section", { class: "card catalogue" }, [
          h("div", { class: "catalogue-head" }, [
            h("div", {}, [
              h("div", { class: "catalogue-title", text: catalogue.name }),
              h("div", {
                class: "cell-sub",
                text:
                  catalogue.fam +
                  " · " +
                  catalogue.items.length +
                  " designs · " +
                  (catalogue.ownerName ? "From " + catalogue.ownerName : "Added by Deewar"),
              }),
            ]),
            UI.pill(catalogue.status),
            h("span", { style: "flex:1" }),
            UI.button(
              isOpen ? "Hide designs" : "Show designs",
              "secondary small",
              function () {
                expanded[catalogue.id] = !isOpen;
                draw();
              },
              "eye",
            ),
            actions,
          ]),
          catalogue.status === "rejected" && catalogue.rejectNote
            ? h("div", { class: "notice notice-danger", text: "Sent back: " + catalogue.rejectNote })
            : null,
          isOpen && thumbs.length ? h("div", { class: "thumbs" }, thumbs) : null,
          isOpen && !thumbs.length
            ? h("div", { class: "notice", text: "No designs yet. Use Upload designs to add some." })
            : null,
        ]);
      }

      /* ----- original catalogues ----- */

      function originalTable() {
        var rows = data.builtin.map(function (original) {
          var hidden = data.hidden.indexOf(original.id) > -1;
          return h("tr", {}, [
            h("td", { class: "cell-title", text: original.name }),
            h("td", { text: original.fam }),
            h("td", {}, original.core ? UI.pill("Live") : UI.pill(hidden ? "Off" : "Active")),
            h(
              "td",
              {},
              original.core
                ? h("span", { class: "muted small", text: "Used on the home page" })
                : UI.button(hidden ? "Show on website" : "Hide from website", "secondary small", function () {
                    run(
                      UI.api("/api/admin/hidden", "POST", { id: original.id, hidden: !hidden }),
                      hidden ? "Now visible" : "Now hidden",
                    );
                  }),
            ),
          ]);
        });
        return h(
          "div",
          { class: "card card-flush" },
          h("div", { class: "card-body" }, UI.table(["Catalogue", "Family", "Status", ""], rows)),
        );
      }

      /* ----- page ----- */

      function draw() {
        var pending = data.catalogs.filter(function (c) {
          return c.status === "pending";
        });
        var order = { pending: 0, rejected: 1, approved: 2 };
        var list = (tab === "pending" ? pending : data.catalogs).slice().sort(function (a, b) {
          return order[a.status] - order[b.status];
        });

        function tabButton(id, label) {
          return h(
            "button",
            {
              class: "tab" + (tab === id ? " active" : ""),
              type: "button",
              onclick: function () {
                tab = id;
                draw();
              },
            },
            label,
          );
        }

        UI.clear(body).append(
          h("div", { class: "toolbar" }, [
            h("div", { class: "tabs" }, [
              tabButton("uploaded", "Uploaded (" + data.catalogs.length + ")"),
              tabButton("pending", "Awaiting approval (" + pending.length + ")"),
              tabButton("original", "Original catalogues"),
            ]),
            h("span", { class: "spacer" }),
            UI.button("New catalogue", "primary", openCreate, "plus"),
          ]),
          h(
            "div",
            {},
            tab === "original"
              ? originalTable()
              : list.length
                ? list.map(catalogueCard)
                : UI.emptyState(
                    "folder",
                    tab === "pending" ? "Nothing to review" : "No uploaded catalogues yet",
                    tab === "pending"
                      ? "Catalogues sent in by dealers will wait here for your approval."
                      : "Create a catalogue and upload your design images.",
                    tab === "pending" ? null : UI.button("New catalogue", "primary", openCreate, "plus"),
                  ),
          ),
        );
      }

      container.append(body);
      draw();
    });
  },
};
