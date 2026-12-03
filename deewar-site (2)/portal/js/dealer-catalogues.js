/* Dealer: upload and manage the dealer's own catalogues. */
window.DealerViews = window.DealerViews || {};

DealerViews.catalogues = {
  title: "My catalogues",

  render: function (container) {
    var h = UI.h;
    var FAMILIES = ["UV Sheets & Film", "PVC Panels", "Fluted Panels", "WPC Louvers"];
    var body = h("div");
    var catalogues = [];
    var expanded = {};

    function load() {
      return UI.api("/api/dealer/catalogs").then(function (list) {
        catalogues = list;
        draw();
      });
    }

    function run(request, message) {
      return request
        .then(function () {
          if (message) UI.toast(message);
          return load();
        })
        .catch(function (error) {
          UI.toast(error.message, "error");
        });
    }

    function openCreate() {
      var name = h("input", { type: "text", maxlength: 80, placeholder: "e.g. Walnut Fluted Series" });
      var family = h("input", { type: "text", list: "families", value: FAMILIES[1] });
      UI.modal({
        title: "New catalogue",
        content: [
          UI.field("Catalogue name", name),
          UI.field("Family", family),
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
              return UI.api("/api/dealer/catalogs", "POST", { name: name.value, fam: family.value })
                .then(function (created) {
                  close();
                  expanded[created.id] = true;
                  UI.toast("Catalogue created. Now upload your designs.");
                  return load();
                })
                .catch(function (error) {
                  UI.toast(error.message, "error");
                });
            },
          },
        ],
      });
    }

    function openUpload(catalogue) {
      var files = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp", multiple: true });
      var prefix = h("input", { type: "text", maxlength: 20, placeholder: "optional" });
      UI.modal({
        title: "Upload designs",
        content: [
          UI.field(
            "Design images",
            files,
            "JPG, PNG or WebP, up to 8 MB each, up to 40 at a time. The file name becomes the design code, so name them like AB 101.jpg.",
          ),
          UI.field("Code prefix", prefix, "Added in front of every file name, e.g. your shop's short name."),
          h("p", {
            class: "muted small",
            text: "After you upload, the catalogue goes to the Deewar team for review before it appears on the website.",
          }),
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
              return buildDesignForm(files.files, "#a0522d", prefix.value)
                .then(function (form) {
                  return UI.api("/api/dealer/catalogs/" + catalogue.id + "/designs", "POST", form);
                })
                .then(function (result) {
                  UI.toast(
                    result.added +
                      " designs uploaded" +
                      (result.skipped.length ? ", " + result.skipped.length + " skipped (not images)" : ""),
                  );
                  expanded[catalogue.id] = true;
                  close();
                  return load();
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
        content: UI.field("Catalogue name", name, "A live catalogue goes back to review after a change."),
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
                UI.api("/api/dealer/catalogs/" + catalogue.id, "PATCH", { name: name.value }),
                "Renamed",
              ).then(close);
            },
          },
        ],
      });
    }

    var STATUS_NOTE = {
      pending: "Waiting for the Deewar team to review. It will appear on the website once approved.",
      approved: "Live on the website.",
    };

    function card(catalogue) {
      var isOpen = expanded[catalogue.id];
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
                  UI.api("/api/dealer/catalogs/" + catalogue.id + "/designs/" + design.id, "DELETE"),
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
              text: catalogue.fam + " · " + catalogue.items.length + " designs",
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
          UI.button(
            "Upload designs",
            "primary small",
            function () {
              openUpload(catalogue);
            },
            "upload",
          ),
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
          h(
            "button",
            {
              class: "icon-btn",
              type: "button",
              title: "Delete",
              onclick: function () {
                UI.confirm(
                  "Delete catalogue",
                  "Delete " + catalogue.name + " and its designs?",
                  "Delete",
                ).then(function (yes) {
                  if (yes) run(UI.api("/api/dealer/catalogs/" + catalogue.id, "DELETE"), "Catalogue deleted");
                });
              },
            },
            UI.icon("trash"),
          ),
        ]),
        catalogue.status === "rejected"
          ? h("div", {
              class: "notice notice-danger",
              text:
                "Not approved" +
                (catalogue.rejectNote ? ": " + catalogue.rejectNote : ".") +
                " Fix this and upload again to send it for review.",
            })
          : h("div", {
              class: "notice",
              style: catalogue.status === "approved" ? "background:var(--ok-tint);color:var(--ok)" : "",
              text: STATUS_NOTE[catalogue.status],
            }),
        isOpen && thumbs.length ? h("div", { class: "thumbs" }, thumbs) : null,
        isOpen && !thumbs.length
          ? h("div", { class: "notice", text: "No designs yet. Use Upload designs to add some." })
          : null,
      ]);
    }

    function draw() {
      UI.clear(body).append(
        h("div", { class: "toolbar" }, [
          h("span", {
            class: "muted",
            text: "Designs you upload are checked by the Deewar team before they go on the website.",
          }),
          h("span", { class: "spacer" }),
          UI.button("New catalogue", "primary", openCreate, "plus"),
        ]),
        h(
          "div",
          {},
          catalogues.length
            ? catalogues.map(card)
            : UI.emptyState(
                "folder",
                "No catalogues yet",
                "Create a catalogue, upload your design images, and we will publish it after review.",
                UI.button("New catalogue", "primary", openCreate, "plus"),
              ),
        ),
      );
    }

    container.append(body);
    return load();
  },
};
