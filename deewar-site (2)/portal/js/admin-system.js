/* Admin: activity history and account / system settings. */
window.AdminViews = window.AdminViews || {};

AdminViews.activity = {
  title: "Activity",

  render: function (container) {
    return UI.api("/api/admin/activity").then(function (entries) {
      var items = entries.map(function (entry) {
        return UI.h("li", {}, [
          UI.h("time", { text: UI.dateTime(entry.at) }),
          UI.h("span", {}, [UI.h("strong", { text: entry.actor }), " · " + entry.text]),
        ]);
      });
      container.append(
        UI.h(
          "div",
          { class: "card" },
          items.length
            ? UI.h("ul", { class: "timeline" }, items)
            : UI.emptyState(
                "activity",
                "No activity yet",
                "Sign-ins, approvals and changes will be listed here.",
              ),
        ),
      );
    });
  },
};

AdminViews.settings = {
  title: "Settings",

  render: function (container) {
    var h = UI.h;

    return UI.api("/api/admin/stats").then(function (stats) {
      var ai = stats.ai;

      /* ----- change password ----- */
      var current = h("input", { type: "password", autocomplete: "current-password" });
      var next = h("input", { type: "password", autocomplete: "new-password" });
      var confirm = h("input", { type: "password", autocomplete: "new-password" });

      function changePassword() {
        if (next.value !== confirm.value) {
          UI.toast("The two new passwords do not match", "error");
          return;
        }
        UI.api("/api/admin/password", "POST", { current: current.value, next: next.value })
          .then(function () {
            UI.toast("Password changed");
            current.value = next.value = confirm.value = "";
          })
          .catch(function (error) {
            UI.toast(error.message, "error");
          });
      }

      container.append(
        h("div", { class: "grid grid-even" }, [
          UI.card("Admin password", [
            UI.field("Current password", current),
            UI.field("New password", next, "At least 8 characters."),
            UI.field("Repeat new password", confirm),
            UI.button("Change password", "primary", changePassword),
          ]),
          h("div", {}, [
            UI.card("AI room designer", [
              h("p", {}, [
                UI.pill(ai.enabled ? "Active" : "Off"),
                "  ",
                ai.enabled ? "Customers can use it." : "Not switched on.",
              ]),
              h("p", {
                class: "muted",
                style: "margin-top:10px",
                text:
                  "Used today: " +
                  ai.used +
                  " of " +
                  ai.limit +
                  " designs. The limit protects you from unexpected costs.",
              }),
              ai.enabled
                ? null
                : h("p", {
                    class: "muted",
                    style: "margin-top:10px",
                    text: "To switch it on, add your ANTHROPIC_API_KEY to the server settings and restart.",
                  }),
            ]),
            UI.card("Your data", [
              h("p", {
                class: "muted",
                text: "Download a copy of all enquiries, dealers and catalogue details. The server also keeps a daily backup for 14 days.",
              }),
              h(
                "div",
                { style: "margin-top:14px" },
                h("a", { class: "btn btn-secondary", href: "/api/admin/backup" }, [
                  UI.icon("download"),
                  "Download backup",
                ]),
              ),
            ]),
          ]),
        ]),
      );
    });
  },
};
