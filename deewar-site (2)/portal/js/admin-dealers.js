/* Admin: dealers, their logins and how much they are using the portal. */
window.AdminViews = window.AdminViews || {};

AdminViews.dealers = {
  title: "Dealers",

  render: function (container) {
    var h = UI.h;
    var body = h("div");
    var dealers = [];

    function load() {
      return UI.api("/api/admin/dealers").then(function (list) {
        dealers = list;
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

    /* Shows the login details once, ready to copy and send to the dealer. */
    function showCredentials(name, username, password) {
      var text =
        "Deewar partner portal\nSign in: " +
        location.origin +
        "/login\nUsername: " +
        username +
        "\nPassword: " +
        password;
      UI.modal({
        title: "Login details for " + name,
        content: [
          h("p", {
            class: "muted",
            text: "Send these to the dealer. The password cannot be shown again, but you can set a new one any time.",
          }),
          h("pre", {
            style: "margin-top:12px;padding:12px;background:#f4f5f7;border-radius:6px;white-space:pre-wrap",
            text: text,
          }),
        ],
        actions: [
          {
            label: "Copy",
            onClick: function () {
              return navigator.clipboard.writeText(text).then(
                function () {
                  UI.toast("Copied");
                },
                function () {
                  UI.toast("Copy failed. Select the text instead.", "error");
                },
              );
            },
          },
          {
            label: "Done",
            kind: "primary",
            onClick: function (close) {
              close();
            },
          },
        ],
      });
    }

    function dealerForm(dealer) {
      var states = Object.keys(LC.India);
      var name = h("input", { type: "text", maxlength: 100, value: dealer ? dealer.n : "" });
      var phone = h("input", { type: "tel", maxlength: 20, value: dealer ? dealer.ph : "" });
      var email = h("input", { type: "email", maxlength: 100, value: dealer ? dealer.email : "" });
      var state = UI.select(states, dealer ? dealer.s : "Haryana");
      var city = h("input", {
        type: "text",
        list: "city-options",
        maxlength: 60,
        value: dealer ? dealer.ci : "",
      });
      var cities = h("datalist", { id: "city-options" });
      var username = h("input", {
        type: "text",
        maxlength: 40,
        autocapitalize: "none",
        placeholder: "e.g. ambala-traders",
      });
      var password = h("input", { type: "text", maxlength: 60, placeholder: "At least 6 characters" });

      function fillCities() {
        UI.clear(cities).append.apply(
          cities,
          (LC.India[state.value] || []).map(function (c) {
            return h("option", { value: c });
          }),
        );
      }
      state.addEventListener("change", fillCities);
      fillCities();

      var fields = [
        UI.field("Dealer or shop name", name),
        h("div", { class: "grid grid-even", style: "gap:12px" }, [
          UI.field("Phone", phone),
          UI.field("Email", email),
        ]),
        h("div", { class: "grid grid-even", style: "gap:12px" }, [
          UI.field("State", state),
          UI.field("City / district", city, "Customers from this place are sent to this dealer."),
        ]),
        cities,
      ];
      if (!dealer)
        fields.push(
          h("div", { class: "grid grid-even", style: "gap:12px" }, [
            UI.field("Username", username),
            UI.field("Password", password),
          ]),
        );

      return {
        fields: fields,
        values: function () {
          return {
            n: name.value,
            ph: phone.value,
            email: email.value,
            s: state.value,
            ci: city.value,
            u: username.value,
            p: password.value,
          };
        },
      };
    }

    function openAdd() {
      var form = dealerForm(null);
      UI.modal({
        title: "Add dealer",
        wide: true,
        content: form.fields,
        actions: [
          {
            label: "Cancel",
            onClick: function (close) {
              close();
            },
          },
          {
            label: "Create dealer",
            kind: "primary",
            onClick: function (close) {
              var values = form.values();
              return UI.api("/api/admin/dealers", "POST", values)
                .then(function () {
                  close();
                  showCredentials(values.n, values.u.toLowerCase(), values.p);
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

    function openEdit(dealer) {
      var form = dealerForm(dealer);
      UI.modal({
        title: "Edit " + dealer.n,
        wide: true,
        content: form.fields,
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
                UI.api("/api/admin/dealers/" + dealer.id, "PATCH", form.values()),
                "Dealer updated",
              ).then(close);
            },
          },
        ],
      });
    }

    function openReset(dealer) {
      var username = h("input", { type: "text", value: dealer.u, maxlength: 40, autocapitalize: "none" });
      var password = h("input", { type: "text", maxlength: 60, placeholder: "At least 6 characters" });
      UI.modal({
        title: "Reset login for " + dealer.n,
        content: [UI.field("Username", username), UI.field("New password", password)],
        actions: [
          {
            label: "Cancel",
            onClick: function (close) {
              close();
            },
          },
          {
            label: "Save login",
            kind: "primary",
            onClick: function (close) {
              return UI.api("/api/admin/dealers/" + dealer.id + "/login", "PATCH", {
                u: username.value,
                p: password.value,
              })
                .then(function () {
                  close();
                  showCredentials(dealer.n, username.value.toLowerCase(), password.value);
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

    function row(dealer) {
      var stats = dealer.stats;
      return h("tr", {}, [
        h("td", {}, [
          h("div", { class: "cell-title", text: dealer.n }),
          h("div", { class: "cell-sub", text: dealer.ci + ", " + dealer.s }),
        ]),
        h("td", {}, [
          h("div", { class: "cell-sub" }, [dealer.ph + " ", dealer.ph ? UI.phoneLinks(dealer.ph) : null]),
          h("div", { class: "cell-sub", text: dealer.email }),
        ]),
        h("td", {}, [
          h("div", { text: dealer.u || "No login" }),
          h("div", { class: "cell-sub", text: "Last sign-in: " + UI.relative(dealer.lastLogin) }),
        ]),
        h("td", {}, [
          h("div", { text: stats.enquiries + " enquiries" }),
          h("div", { class: "cell-sub", text: stats.newEnquiries + " new" }),
        ]),
        h("td", {}, [
          h("div", { text: stats.catalogues + " catalogues" }),
          h("div", { class: "cell-sub", text: stats.pendingCatalogues + " in review" }),
        ]),
        h("td", {}, UI.pill(dealer.active ? "Active" : "Off")),
        h(
          "td",
          {},
          h("span", { class: "row-actions" }, [
            h(
              "button",
              {
                class: "icon-btn",
                type: "button",
                title: "Edit",
                onclick: function () {
                  openEdit(dealer);
                },
              },
              UI.icon("edit"),
            ),
            h(
              "button",
              {
                class: "icon-btn",
                type: "button",
                title: "Reset login",
                onclick: function () {
                  openReset(dealer);
                },
              },
              UI.icon("key"),
            ),
            h(
              "button",
              {
                class: "icon-btn",
                type: "button",
                title: dealer.active ? "Switch off" : "Switch on",
                onclick: function () {
                  run(
                    UI.api("/api/admin/dealers/" + dealer.id, "PATCH", { active: !dealer.active }),
                    dealer.active ? "Dealer switched off" : "Dealer switched on",
                  );
                },
              },
              UI.icon(dealer.active ? "x" : "check"),
            ),
            h(
              "button",
              {
                class: "icon-btn",
                type: "button",
                title: "Delete",
                onclick: function () {
                  UI.confirm(
                    "Delete dealer",
                    "Delete " +
                      dealer.n +
                      "? Their catalogues are removed and their enquiries go back to the head office.",
                    "Delete",
                  ).then(function (yes) {
                    if (yes) run(UI.api("/api/admin/dealers/" + dealer.id, "DELETE"), "Dealer deleted");
                  });
                },
              },
              UI.icon("trash"),
            ),
          ]),
        ),
      ]);
    }

    function draw() {
      UI.clear(body).append(
        h("div", { class: "toolbar" }, [
          h("span", { class: "muted", text: dealers.length + " dealers" }),
          h("span", { class: "spacer" }),
          UI.button("Add dealer", "primary", openAdd, "plus"),
        ]),
        h(
          "div",
          { class: "card card-flush" },
          h(
            "div",
            { class: "card-body" },
            UI.table(
              ["Dealer", "Contact", "Login", "Enquiries", "Catalogues", "Status", ""],
              dealers.map(row),
              UI.emptyState(
                "users",
                "No dealers yet",
                "Add a dealer to give them a login for the partner portal.",
                UI.button("Add dealer", "primary", openAdd, "plus"),
              ),
            ),
          ),
        ),
      );
    }

    container.append(body);
    return load();
  },
};
