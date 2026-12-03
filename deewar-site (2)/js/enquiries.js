/*
 * Product helpers and enquiries
 * Card colour, panel tile, product lookup, and sending customer enquiries to the server.
 */
function kc(p) {
  return p.k || "#c2410c";
}
function pn(p) {
  return '<div class="pn" style="background:' + p.g + '"><span>DEEWAR</span></div>';
}
function prod(i) {
  return D.products.filter(function (p) {
    return p.id == i;
  })[0];
}
function addInq(o) {
  var ds = dFor(D.loc).list;
  o.dealer = ds.length ? ds[0].n : "Head office";
  o.place = o.place || (D.loc ? D.loc.city + ", " + D.loc.state + ", " + D.loc.country : "-");
  o.id = Date.now();
  o.date = new Date().toLocaleDateString();
  o.status = "New";
  o.by = D.user ? D.user.name : "Guest";
  D.inq.unshift(o);
  save();
  sendInq(o);
}
function sendInq(o) {
  o.sent = false;
  save();
  try {
    fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(o),
    })
      .then(function (r) {
        if (r.ok) {
          o.sent = true;
          save();
        }
      })
      .catch(function () {});
  } catch (e) {}
}
