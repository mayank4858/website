/*
 * Range rail
 * Draggable strip showing every catalogue.
 */
/* rail */
$("#rail").innerHTML = CATS.map(function (c, i) {
  return (
    '<div class="rl" data-o="' +
    c.id +
    '" style="cursor:pointer">' +
    pn(c.cover).replace('style="', 'style="animation-delay:-' + i * 0.5 + "s;") +
    c.name +
    '<br><span style="font-weight:400;color:var(--mut)">' +
    c.n +
    " designs</span></div>"
  );
}).join("");
(function () {
  var r = $("#rail"),
    d = 0,
    x = 0,
    sl = 0;
  r.onmousedown = function (e) {
    d = 1;
    x = e.pageX;
    sl = r.scrollLeft;
    r.style.scrollSnapType = "none";
  };
  addEventListener("mouseup", function () {
    d = 0;
    r.style.scrollSnapType = "";
  });
  r.onmousemove = function (e) {
    if (d) r.scrollLeft = sl - (e.pageX - x);
  };
})();
