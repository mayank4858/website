/* Dealer: profile and password, and the help guide. */
window.DealerViews = window.DealerViews || {};

DealerViews.account = {
  title: "My account",

  render: function (container) {
    var h = UI.h;

    return UI.api("/api/dealer/me").then(function (dealer) {
      var phone = h("input", { type: "tel", maxlength: 20, value: dealer.ph });
      var email = h("input", { type: "email", maxlength: 100, value: dealer.email });
      var current = h("input", { type: "password", autocomplete: "current-password" });
      var next = h("input", { type: "password", autocomplete: "new-password" });
      var confirm = h("input", { type: "password", autocomplete: "new-password" });

      function saveContact() {
        UI.api("/api/dealer/me", "PATCH", { ph: phone.value, email: email.value })
          .then(function () {
            UI.toast("Contact details saved");
          })
          .catch(function (error) {
            UI.toast(error.message, "error");
          });
      }

      function changePassword() {
        if (next.value !== confirm.value) {
          UI.toast("The two new passwords do not match", "error");
          return;
        }
        UI.api("/api/dealer/password", "POST", { current: current.value, next: next.value })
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
          UI.card("Your details", [
            UI.field(
              "Shop or dealer name",
              h("input", { type: "text", value: dealer.n, disabled: true }),
              "Contact Deewar to change this.",
            ),
            UI.field(
              "Area",
              h("input", { type: "text", value: dealer.ci + ", " + dealer.s, disabled: true }),
              "Customers from this area are sent to you.",
            ),
            UI.field("Username", h("input", { type: "text", value: dealer.u, disabled: true })),
            UI.field("Phone", phone),
            UI.field("Email", email),
            UI.button("Save details", "primary", saveContact),
          ]),
          UI.card("Change password", [
            UI.field("Current password", current),
            UI.field("New password", next, "At least 6 characters."),
            UI.field("Repeat new password", confirm),
            UI.button("Change password", "primary", changePassword),
          ]),
        ]),
      );
    });
  },
};

DealerViews.help = {
  title: "Help",

  render: function (container) {
    var h = UI.h;
    container.append(
      UI.card(
        "How to use the partner portal",
        h("div", { class: "guide" }, [
          h("h3", { text: "Working your enquiries" }),
          h("p", {
            text: "Open Enquiries to see customers from your area. Call or WhatsApp them with the buttons next to their number, then update the status:",
          }),
          h("ol", {}, [
            h("li", { text: "New: nobody has contacted the customer yet." }),
            h("li", { text: "Called: you have spoken to them." }),
            h("li", { text: "Quoted: you have sent a price." }),
            h("li", { text: "Closed: the deal is done or the customer is no longer interested." }),
          ]),
          h("p", {
            class: "muted",
            style: "margin-top:8px",
            text: "Set a follow-up date and it will appear on your Overview page on that day.",
          }),

          h("h3", { text: "Uploading your own catalogue" }),
          h("ol", {}, [
            h("li", { text: "Go to My catalogues and press New catalogue." }),
            h("li", { text: "Type a name and choose the family, for example Fluted Panels." }),
            h("li", {
              text: "Press Upload designs and choose your images. You can select up to 40 at a time.",
            }),
            h("li", {
              text: "Name each file with the design code, such as AB 101.jpg. The file name becomes the code customers see.",
            }),
            h("li", {
              text: "The catalogue goes to the Deewar team. When it is approved it shows on the website and the status changes to Live.",
            }),
          ]),
          h("p", {
            class: "muted",
            style: "margin-top:8px",
            text: "If a catalogue is not approved, the reason is shown on the card. Fix it and upload again. Changing a live catalogue sends it back for review.",
          }),

          h("h3", { text: "Photo tips" }),
          h("ol", {}, [
            h("li", { text: "Use clear, well lit photos of the panel surface, in JPG, PNG or WebP." }),
            h("li", { text: "Keep every image in the same shape, ideally square, with no borders or text." }),
            h("li", { text: "Only upload images you have the right to use." }),
          ]),

          h("h3", { text: "Your password" }),
          h("p", {
            text: "Change the password you were given the first time you sign in. Use My account, then Change password. If you forget it, ask the Deewar team to reset it.",
          }),
        ]),
      ),
    );
  },
};
