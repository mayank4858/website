/*
 * Location picker and dealers
 * Dealer lookup by city/state, the "Where are you from?" popup and the dealer list.
 */
/* Dealers come from the server (added in /admin). */
D.dealers = (window.DW && DW.dealers) || [];

function opts(a) {
  return a
    .map(function (x) {
      return "<option>" + x + "</option>";
    })
    .join("");
}
function fillLoc(cs, ss, cis, v) {
  v = v || {};
  cs.innerHTML = opts(Object.keys(LC));
  cs.value = v.country || "India";
  function fc() {
    cis.innerHTML = opts(LC[cs.value][ss.value] || []);
    if (v.city) {
      cis.value = v.city;
      v.city = null;
    }
  }
  function fs() {
    ss.innerHTML = opts(Object.keys(LC[cs.value]));
    if (v.state) {
      ss.value = v.state;
      v.state = null;
    }
    fc();
  }
  cs.onchange = fs;
  ss.onchange = fc;
  fs();
}
function dFor(l) {
  if (!l) return { list: [], lv: "" };
  var a = D.dealers,
    m = a.filter(function (d) {
      return d.c == l.country && d.s == l.state && d.ci == l.city;
    });
  if (m.length) return { list: m, lv: "city" };
  m = a.filter(function (d) {
    return d.c == l.country && d.s == l.state;
  });
  if (m.length) return { list: m, lv: "state" };
  m = a.filter(function (d) {
    return d.c == l.country;
  });
  return m.length ? { list: m, lv: "country" } : { list: [], lv: "" };
}
function dcard(d, badge) {
  return (
    '<div class="card" style="margin-top:8px;color:var(--fg)"><b>' +
    d.n +
    "</b>" +
    (badge ? ' <span class="badge">' + badge + "</span>" : "") +
    '<div class="sm">' +
    d.ci +
    ", " +
    d.s +
    ", " +
    d.c +
    (d.demo ? " · demo entry" : "") +
    "</div>" +
    (d.ph
      ? '<a class="btn" href="tel:' +
        d.ph +
        '" style="text-decoration:none;display:inline-block;padding:7px 14px;font-size:13px;margin-top:6px">Call ' +
        d.ph +
        "</a>"
      : '<span class="sm">Phone not added yet</span>') +
    "</div>"
  );
}
function area() {
  var l = D.loc;
  if (!l) return;
  var c = CU[l.state] || (l.country == "India" ? CU._ : CU.__),
    r = dFor(l);
  var dl =
    r.list
      .map(function (d) {
        return dcard(d);
      })
      .join("") ||
    '<div class="card" style="margin-top:8px;color:var(--fg)"><b>Deewar head office</b><div class="sm">No local dealer yet, we will connect you directly.</div></div>';
  $("#area").innerHTML =
    '<div style="border-radius:24px;padding:24px;color:#fff;background:linear-gradient(135deg,' +
    c[2] +
    ',#111)"><div style="font-size:44px">' +
    c[3] +
    '</div><h3 class="f" style="font-size:clamp(26px,6vw,52px);margin:6px 0">' +
    c[0] +
    "! " +
    l.city +
    ", " +
    l.state +
    '</h3><p style="max-width:560px">' +
    c[1] +
    '</p><p style="font-size:13px;opacity:.85">' +
    (r.lv ? "Dealer assigned by your " + r.lv + ":" : "Your contact:") +
    "</p>" +
    dl +
    '<div class="g2" style="margin-top:12px"><div><input id="an1" placeholder="Your name"></div><div><input id="ap1" placeholder="Phone"></div></div><button class="btn k" id="acn">Connect me with my dealer</button> <span id="am"></span></div>';
  $("#acn").onclick = function () {
    if (!$("#an1").value || !$("#ap1").value) {
      $("#am").textContent = "Enter name and phone.";
      return;
    }
    addInq({ type: "Dealer contact", name: $("#an1").value, phone: $("#ap1").value, item: "-" });
    $("#am").textContent = "Sent to " + (r.list.length ? r.list[0].n : "head office") + ".";
  };
}
function drawDl() {
  var q = ($("#dq").value || "").toLowerCase(),
    r = dFor(D.loc).list;
  var l = D.dealers
    .filter(function (d) {
      return (d.n + d.ci + d.s + d.c).toLowerCase().indexOf(q) > -1;
    })
    .sort(function (a, b) {
      return (r.indexOf(b) > -1) - (r.indexOf(a) > -1);
    });
  $("#dlist").innerHTML = l.length
    ? l
        .map(function (d) {
          return dcard(d, r.indexOf(d) > -1 ? "Near you" : "");
        })
        .join("")
    : "<p>No dealers found. Try another city.</p>";
}
function setLoc(l) {
  D.loc = l;
  save();
  $("#locb").textContent = "📍 " + l.city;
  area();
  if ($("#ba")) {
    var r = dFor(l).list;
    $("#ba").textContent =
      l.city +
      ", " +
      l.state +
      ", " +
      l.country +
      " · dealer: " +
      (r.length ? r[0].n : "Head office");
  }
}
function gate() {
  var g = $("#gate"),
    L = D.loc;
  fillLoc(
    $("#gc"),
    $("#gs"),
    $("#gci"),
    L ? { country: L.country, state: L.state, city: L.city } : null,
  );
  g.classList.add("on");
  $("#gok").onclick = function () {
    setLoc({ country: $("#gc").value, state: $("#gs").value, city: $("#gci").value });
    g.classList.remove("on");
  };
}
