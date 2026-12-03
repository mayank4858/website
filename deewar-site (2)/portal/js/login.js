/* Sign-in page: one form for dealers and the admin. */
(function () {
  var role = new URLSearchParams(location.search).get("role") === "admin" ? "admin" : "dealer";

  var form = document.getElementById("login-form");
  var usernameField = document.getElementById("username-field");
  var username = document.getElementById("username");
  var password = document.getElementById("password");
  var error = document.getElementById("error");
  var submit = document.getElementById("submit");
  var tabs = document.querySelectorAll("#role-tabs .tab");

  function showRole(newRole) {
    role = newRole;
    tabs.forEach(function (tab) {
      tab.classList.toggle("active", tab.dataset.role === role);
    });
    usernameField.hidden = role === "admin";
    error.textContent = "";
    (role === "admin" ? password : username).focus();
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      showRole(tab.dataset.role);
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    error.textContent = "";
    submit.disabled = true;

    var request =
      role === "admin"
        ? UI.api("/api/admin/login", "POST", { password: password.value })
        : UI.api("/api/dealer/login", "POST", { u: username.value, p: password.value });

    request
      .then(function () {
        location.href = role === "admin" ? "/admin" : "/dealer";
      })
      .catch(function (err) {
        error.textContent = err.message;
        submit.disabled = false;
      });
  });

  showRole(role);
})();
