/*
 * Catalogues page
 * Catalogue cards, design search and the per-catalogue view.
 */
/* shop */
var q = "",
  s3 = [],
  bc = "bm";
var fam = "All",
  cvq = "",
  cvId = null;
function dc(p, sc) {
  return (
    '<div class="cd" style="background:' +
    kc(p) +
    '"><h4 class="f">' +
    (sc ? '<small style="font-size:11px;opacity:.85">' + p.c + "</small><br>" : "") +
    p.code +
    "</h4>" +
    pn(p) +
    '<button class="pl" style="right:54px" data-r="' +
    p.id +
    '" title="Try in room">🏠</button><button class="pl" data-a="' +
    p.id +
    '" title="Add to 3 pack">+</button></div>'
  );
}
function binds() {
  $$("[data-a]").forEach(function (b) {
    b.onclick = function () {
      var p = prod(+b.dataset.a);
      bc = p.cat;
      tog(p.id, 1);
      location.hash = "build";
    };
  });
  $$("[data-r]").forEach(function (b) {
    b.onclick = function () {
      var p = prod(+b.dataset.r);
      $("#rc").value = p.cat;
      rfill();
      $("#rp").value = p.id;
      location.hash = "room";
    };
  });
  $$(".cd").forEach(function (c) {
    c.onmousemove = function (e) {
      var r = c.getBoundingClientRect();
      c.style.transform =
        "perspective(700px) rotateY(" +
        ((e.clientX - r.left) / r.width - 0.5) * 14 +
        "deg) rotateX(" +
        (0.5 - (e.clientY - r.top) / r.height) * 14 +
        "deg)";
    };
    c.onmouseleave = function () {
      c.style.transform = "";
    };
  });
}
function cards() {
  var fs = ["All"],
    ql = q.toLowerCase();
  CATS.forEach(function (c) {
    if (fs.indexOf(c.fam) < 0) fs.push(c.fam);
  });
  $("#fam").innerHTML = fs
    .map(function (c) {
      return (
        '<button class="btn ' +
        (c == fam ? "" : "k") +
        '" style="margin:8px 6px 0 0;padding:7px 14px;font-size:13px" data-f="' +
        c +
        '">' +
        c +
        "</button>"
      );
    })
    .join("");
  if (ql) {
    var l = D.products
      .filter(function (p) {
        return (p.n + p.c).toLowerCase().indexOf(ql) > -1;
      })
      .slice(0, 60);
    $("#cards").innerHTML = l.length
      ? l
          .map(function (p) {
            return dc(p, 1);
          })
          .join("")
      : "<p>No designs match.</p>";
  } else {
    $("#cards").innerHTML = CATS.filter(function (c) {
      return fam == "All" || c.fam == fam;
    })
      .map(function (c) {
        return (
          '<div class="cd" data-o="' +
          c.id +
          '" style="background:' +
          kc(c.cover) +
          ';cursor:pointer"><h4 class="f">' +
          c.name +
          "</h4>" +
          pn(c.cover) +
          "<small>" +
          D.products.filter(function (p) {
            return p.cat == c.id;
          }).length +
          " designs · " +
          c.fam +
          '</small><span class="pl" style="display:grid;place-items:center">→</span></div>'
        );
      })
      .join("");
  }
  $$("[data-f]").forEach(function (b) {
    b.onclick = function () {
      fam = b.dataset.f;
      q = "";
      $("#q").value = "";
      cards();
    };
  });
  binds();
}
function cvDraw(id) {
  var c = CATS.filter(function (x) {
    return x.id == id;
  })[0];
  if (!c) {
    location.hash = "shop";
    return;
  }
  cvId = id;
  $("#cvt").textContent = c.name;
  var l = D.products.filter(function (p) {
    return p.cat == id && (p.code + p.n).toLowerCase().indexOf(cvq.toLowerCase()) > -1;
  });
  $("#cvg").innerHTML = l.length
    ? l
        .map(function (p) {
          return dc(p, 0);
        })
        .join("")
    : "<p>No designs match.</p>";
  binds();
}
document.addEventListener("click", function (e) {
  var t = e.target.closest && e.target.closest("[data-o]");
  if (t) location.hash = "c-" + t.dataset.o;
});
$("#q").oninput = function (e) {
  q = e.target.value;
  cards();
};
cards();
$("#cvq").oninput = function (e) {
  cvq = e.target.value;
  cvDraw(cvId);
};
$("#cvb").onclick = function () {
  location.hash = "shop";
};
