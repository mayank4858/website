/*
 * Catalogue intro movie
 * Short cinematic slideshow shown when a catalogue opens.
 */
var mvT = [],
  lastCv = null;
function mvEnd() {
  mvT.forEach(clearTimeout);
  mvT = [];
  var m = $("#mv");
  m.style.transition = "opacity .6s";
  m.style.opacity = 0;
  setTimeout(function () {
    m.classList.remove("on", "open");
    m.innerHTML = "";
    m.style.opacity = 1;
    m.style.transition = "";
  }, 600);
}
function movie(id) {
  var c = CATS.filter(function (x) {
      return x.id == id;
    })[0],
    m = $("#mv");
  if (!c || (window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches)) return;
  mvT.forEach(clearTimeout);
  mvT = [];
  var ps = D.products.filter(function (p) {
      return p.cat == id;
    }),
    n = Math.min(6, ps.length),
    st = Math.max(1, Math.floor(ps.length / n)),
    pk = [];
  for (var i = 0; i < n; i++) pk.push(ps[(i * st) % ps.length]);
  var t0 = 1900,
    tot = t0 + n * 800 + 1400;
  m.innerHTML =
    '<div class="bar bt"></div><div class="bar bb"></div><div id="mvs"></div><div id="mvg"></div><div id="mvt"><small>DEEWAR PRESENTS</small><h2>' +
    c.name +
    "</h2><small>" +
    ps.length +
    ' DESIGNS</small></div><button id="mvk">Skip ▸</button><div id="mvp"></div>';
  m.classList.add("on");
  $("#mvk").onclick = mvEnd;
  function at(ms, fn) {
    mvT.push(setTimeout(fn, ms));
  }
  at(60, function () {
    m.classList.add("open");
    $("#mvt").classList.add("on");
    var p = $("#mvp");
    p.style.transitionDuration = tot + "ms";
    p.style.width = "100%";
  });
  at(t0 - 500, function () {
    $("#mvt").classList.remove("on");
  });
  pk.forEach(function (p, i) {
    at(t0 + i * 800, function () {
      $("#mvs").innerHTML =
        '<div class="sl" style="background:' +
        p.g +
        '"></div>' +
        pn(p) +
        '<div class="cap">' +
        p.code +
        "</div>";
    });
  });
  at(t0 + n * 800, function () {
    $("#mvs").innerHTML = "";
    var t = $("#mvt");
    t.innerHTML = "<small>NOW EXPLORE</small><h2>The Collection</h2>";
    t.classList.add("on");
  });
  at(tot, mvEnd);
}
