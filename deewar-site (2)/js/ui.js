/*
 * Shared UI
 * Fade-in on scroll and the popup (overlay) used by location, login and panels.
 */
/* reveal */
var io = new IntersectionObserver(function (es) {
  es.forEach(function (e) {
    if (e.isIntersecting) e.target.classList.add("in");
  });
});
$$(".rev").forEach(function (e) {
  io.observe(e);
});
function ov(h) {
  $("#bx").innerHTML = h;
  $("#ov").classList.add("on");
}
$("#ov").onclick = function (e) {
  if (e.target.id == "ov") $("#ov").classList.remove("on");
};
