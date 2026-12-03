/*
 * State and storage
 * Helpers, colours, saved browser data (D) and the product list built from CATS.
 */
var $ = function (s) {
    return document.querySelector(s);
  },
  $$ = function (s) {
    return [].slice.call(document.querySelectorAll(s));
  },
  K = "dw1",
  D;
var C = [
  "#d90429",
  "#f5a300",
  "#0a7d4b",
  "#1d6fd8",
  "#7b2cbf",
  "#e85d04",
  "#c9184a",
  "#2b9348",
  "#0077b6",
  "#8a5a2b",
  "#b5651d",
  "#a0522d",
  "#6d4c41",
  "#9c6b30",
  "#2a2a2a",
];
if (window.DW) {
  var _core = ["bm", "g4", "d7", "round", "s9gl", "wpc23", "film"];
  CATS = CATS.filter(function (c) {
    return _core.indexOf(c.id) > -1 || DW.hidden.indexOf(c.id) < 0;
  }).concat(DW.catalogs || []);
}
try {
  D = JSON.parse(localStorage.getItem(K));
} catch (e) {}
D = D || {};
D.added = D.added || [];
var BASE = [],
  CV = {},
  _i = 0;
CATS.forEach(function (c) {
  c.cover = null;
  c.n = c.items.length;
  c.items.forEach(function (x) {
    var p = { id: ++_i, n: c.name + " " + x.c, c: c.name, cat: c.id, code: x.c, g: x.g, k: x.k };
    BASE.push(p);
    if (!c.cover) {
      c.cover = p;
      CV[c.id] = { id: p.id, n: c.name, g: p.g, k: p.k, cat: c.id };
    }
  });
});
D.products = BASE.concat(D.added);
D.inq = D.inq || [];
D.user = D.user || null;
function save() {
  try {
    var o = {};
    for (var k in D) if (k != "products") o[k] = D[k];
    localStorage.setItem(K, JSON.stringify(o));
  } catch (e) {}
}
