/*
 * Room preview
 * Upload a room photo and place a panel design on the wall.
 */
/* room */
$("#rc").innerHTML = CATS.map(function (c) {
  return '<option value="' + c.id + '">' + c.name + "</option>";
}).join("");
function rfill() {
  $("#rp").innerHTML = D.products
    .filter(function (p) {
      return p.cat == $("#rc").value;
    })
    .map(function (p) {
      return '<option value="' + p.id + '">' + p.code + "</option>";
    })
    .join("");
}
rfill();
$("#rc").onchange = function () {
  rfill();
  ru();
};
function ru() {
  var p = prod($("#rp").value),
    w = $("#wall");
  w.style.cssText =
    "display:" +
    ($("#stage").style.backgroundImage ? "block" : "none") +
    ";left:" +
    $("#x").value +
    "%;top:" +
    $("#y").value +
    "%;width:" +
    $("#w").value +
    "%;height:" +
    $("#h").value +
    "%;background:" +
    p.g +
    ";transform:perspective(700px) rotateY(" +
    $("#r").value +
    "deg);box-shadow:0 0 30px #0006";
}
$$("#room input[type=range],#rp").forEach(function (e) {
  e.oninput = ru;
});
$("#rf").onchange = function (e) {
  var f = e.target.files[0];
  if (!f) return;
  var r = new FileReader();
  r.onload = function () {
    $("#stage").style.backgroundImage = "url(" + r.result + ")";
    $("#stage span").style.display = "none";
    ru();
  };
  r.readAsDataURL(f);
};
