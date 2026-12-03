/*
 * Page routing
 * Which sections show for each #page in the address bar.
 */
var PGS = {
  cv: ["cv"],
  home: ["hero", "area", "s1", "s2"],
  dealers: ["dl"],
  shop: ["shop"],
  build: ["b3"],
  room: ["room"],
  range: ["range"],
  faq: ["qa"],
  join: ["join", "jben"],
};
function route() {
  var h = (location.hash || "#home").slice(1),
    cid = null;
  if (h.indexOf("c-") == 0) {
    cid = h.slice(2);
    h = "cv";
  }
  if (!PGS[h]) h = "home";
  $$("body>section").forEach(function (e) {
    e.style.display = "none";
  });
  PGS[h].forEach(function (id) {
    $("#" + id).style.display = "";
  });
  document.body.dataset.p = h;
  $$("#nav button").forEach(function (b) {
    b.classList.toggle("on", b.dataset.g == (h == "cv" ? "shop" : h));
  });
  scrollTo(0, 0);
  hero();
  sc();
  if (h == "cv") {
    cvDraw(cid);
    if (lastCv != cid) {
      lastCv = cid;
      movie(cid);
    }
  } else lastCv = null;
  if (h == "dealers") drawDl();
}
