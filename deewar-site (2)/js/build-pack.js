/*
 * Build your 3 pack
 * Pick three finishes and send one combined quote request.
 */
/* 3 pack */
function tog(id, add) {
  var i = s3.indexOf(id);
  if (i > -1 && !add) s3.splice(i, 1);
  else if (i < 0) {
    s3.push(id);
    if (s3.length > 3) s3.shift();
  }
  b3();
}
function b3() {
  $("#bcs").value = bc;
  $("#sh").innerHTML = D.products
    .filter(function (p) {
      return p.cat == bc;
    })
    .map(function (p) {
      return (
        '<div class="tl ' +
        (s3.indexOf(p.id) > -1 ? "on" : "") +
        '" style="background:' +
        p.g +
        '" title="' +
        p.n +
        '" data-t="' +
        p.id +
        '"></div>'
      );
    })
    .join("");
  $$("[data-t]").forEach(function (t) {
    t.onclick = function () {
      tog(+t.dataset.t);
    };
  });
  $("#orb").innerHTML = s3
    .map(function (id, i) {
      var p = prod(id);
      return (
        '<div class="pn" style="background:' +
        p.g +
        ";animation-delay:-" +
        i * 2.33 +
        's"><span>' +
        p.n +
        "</span></div>"
      );
    })
    .join("");
}
b3();
$("#bcs").innerHTML = CATS.map(function (c) {
  return '<option value="' + c.id + '">' + c.name + "</option>";
}).join("");
$("#bcs").value = bc;
$("#bcs").onchange = function () {
  bc = this.value;
  b3();
};
$("#bq").onclick = function () {
  if (!s3.length || !$("#bn").value || !$("#bp").value) {
    $("#bm").textContent = "Pick panels and enter name and phone.";
    return;
  }
  addInq({
    type: "Quote",
    name: $("#bn").value,
    phone: $("#bp").value,
    item: s3
      .map(function (i) {
        return prod(i).n;
      })
      .join(", "),
  });
  $("#bm").textContent = "Sent! We will contact you soon.";
};
