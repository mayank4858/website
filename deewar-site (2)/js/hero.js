/*
 * Navigation, hero carousel and scroll effects
 * Top menu, the rotating panel carousel and the scroll-driven statements.
 */
/* nav */
var NV = [
  ["home", "Home"],
  ["shop", "Catalogues"],
  ["build", "3 Pack"],
  ["room", "Room"],
  ["range", "Range"],
  ["dealers", "Dealers"],
  ["faq", "Q&A"],
  ["join", "Join"],
];
$("#nav").innerHTML =
  NV.map(function (n) {
    return '<button data-g="' + n[0] + '">' + n[1] + "</button>";
  }).join("") + '<button id="locb">📍 Location</button>';
$$("[data-g]").forEach(function (b) {
  b.onclick = function () {
    location.hash = b.dataset.g;
  };
});
/* hero */
var it = ["bm", "g4", "d7", "round", "s9gl", "wpc23", "film"].map(function (i) {
    return CV[i];
  }),
  ix = 0;
$("#car").innerHTML = it.map(pn).join("");
function hero() {
  var n = it.length;
  $$("#car .pn").forEach(function (e, i) {
    var o = ((i - ix + n + Math.floor(n / 2)) % n) - Math.floor(n / 2),
      a = Math.abs(o);
    e.style.transform =
      "translateX(" +
      o * 170 +
      "px) translateZ(" +
      -a * 140 +
      "px) rotateY(" +
      -o * 30 +
      "deg) scale(" +
      (1.25 - a * 0.1) +
      ")";
    e.style.opacity = a > 2 ? 0 : 1;
    e.style.zIndex = 10 - a;
  });
  $("#hero").style.setProperty("--hc", kc(it[ix]));
  $("#hn").textContent = it[ix].n;
}
$("#hn").style.cursor = "pointer";
$("#hn").onclick = function () {
  location.hash = "c-" + it[ix].cat;
};
hero();
setInterval(function () {
  ix = (ix + 1) % it.length;
  hero();
}, 2800);
$$("#car .pn").forEach(function (e, i) {
  e.onclick = function () {
    ix = i;
    hero();
  };
});
/* scroll */
function sc() {
  $$(".stmt").forEach(function (s, k) {
    var r = s.getBoundingClientRect(),
      p = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
    var e = s.querySelector(".pn");
    e.style.transform =
      "translateX(" +
      (p * 80 - 40) * (k ? -1 : 1) +
      "vw) rotateY(" +
      p * 540 +
      "deg) rotateZ(" +
      (p * 30 - 15) +
      "deg) scale(" +
      (0.8 + p * 0.8) +
      ")";
    s.querySelector("h2").style.transform = "scale(" + (1 + p * 0.15) + ")";
  });
}
$$(".stmt").forEach(function (s, k) {
  s.querySelector("div").insertAdjacentHTML("afterbegin", pn(CV[k ? "wpc23" : "s9gl"]));
});
addEventListener("scroll", sc, { passive: true });
sc();
