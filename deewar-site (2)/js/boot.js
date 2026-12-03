/*
 * Start-up
 * Location popup, retry of unsent enquiries, then show the current page.
 */
$("#locb").onclick = gate;
$("#gate").onclick = function (e) {
  if (e.target.id == "gate" && D.loc) e.target.classList.remove("on");
};
$("#dq").oninput = drawDl;
if (D.loc) setLoc(D.loc);
gate();
(D.inq || []).forEach(function (o) {
  if (o.sent === false) sendInq(o);
});
addEventListener("hashchange", route);
route();

/* The Login button opens the dealer and admin sign-in page. */
$("#lgb").onclick = function () {
  location.href = "login";
};
