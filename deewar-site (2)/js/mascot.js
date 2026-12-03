/*
 * Join page mascot
 * Animated dealer character and the floating panels on the Join page.
 */
function jmood(m) {
  var sv = $("#jsv");
  if (!sv || sv.dataset.mood == m) return;
  sv.dataset.mood = m;
  var b = $("#jbub");
  b.textContent = {
    n: "Join the Deewar family!",
    h: "Yay! Welcome aboard! 🎉",
    s: "Please don’t go… 😢",
  }[m];
  b.classList.remove("pop");
  void b.offsetWidth;
  b.classList.add("pop");
}
function jconf() {
  var sc = $("#jscene"),
    c = ["#ffd60a", "#ff4d6d", "#22c55e", "#38bdf8", "#fff"];
  for (var i = 0; i < 26; i++) {
    var e = document.createElement("i");
    e.className = "cf";
    e.style.left = Math.random() * 100 + "%";
    e.style.background = c[i % 5];
    e.style.animationDelay = Math.random() * 0.5 + "s";
    sc.appendChild(e);
    setTimeout(
      (function (x) {
        return function () {
          x.remove();
        };
      })(e),
      3000,
    );
  }
}
(function () {
  var jb = $("#jb"),
    jx = $("#jx");
  function on(el, m) {
    ["pointerenter", "focus"].forEach(function (t) {
      el.addEventListener(t, function () {
        jmood(m);
      });
    });
    ["pointerleave", "blur"].forEach(function (t) {
      el.addEventListener(t, function () {
        jmood("n");
      });
    });
  }
  on(jb, "h");
  on(jx, "s");
  jb.addEventListener("click", function () {
    setTimeout(function () {
      if (($("#jm").textContent || "").indexOf("Received") == 0) {
        jmood("h");
        jconf();
      }
    }, 30);
  });
  jx.addEventListener("click", function () {
    ["jn", "jp", "jc"].forEach(function (i) {
      $("#" + i).value = "";
    });
    $("#jm").textContent = "Cancelled. We hope to see you again soon!";
    jmood("s");
  });
  (function () {
    var sv = $("#jsv"),
      hk = $("#jhk"),
      bd = $("#jbd"),
      eb = $$("#jsv .eb"),
      M = null,
      L = 0,
      S = { x: 0, y: 0 },
      rm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    function aim(x, y) {
      M = [x, y];
      L = Date.now();
    }
    document.addEventListener("pointermove", function (e) {
      aim(e.clientX, e.clientY);
    });
    document.addEventListener("focusin", function (e) {
      var r = e.target.getBoundingClientRect();
      if (r.width) aim(r.left + r.width / 2, r.top + r.height / 2);
    });
    (function f(t) {
      requestAnimationFrame(f);
      if (rm || !sv.getClientRects().length) return;
      var r = sv.getBoundingClientRect(),
        hx = r.left + r.width * 0.81,
        hy = r.top + r.height * 0.26,
        tx,
        ty;
      if (M && Date.now() - L < 4000) {
        tx = Math.max(-1, Math.min(1, (M[0] - hx) / (innerWidth * 0.4)));
        ty = Math.max(-1, Math.min(1, (M[1] - hy) / (innerHeight * 0.4)));
      } else {
        tx = Math.sin(t / 1700) * 0.7;
        ty = Math.sin(t / 2300) * 0.25;
      }
      if (sv.dataset.mood != "n") {
        tx *= 0.3;
        ty *= 0.3;
      }
      S.x += (tx - S.x) * 0.12;
      S.y += (ty - S.y) * 0.12;
      sv.style.setProperty("--px", S.x * 2.7 + "px");
      sv.style.setProperty("--py", S.y * 2.1 + "px");
      hk.style.transform =
        "translate(" + S.x * 4 + "px," + S.y * 3 + "px) rotate(" + S.x * 8 + "deg)";
      bd.style.transform = "rotate(" + S.x * 2 + "deg)";
      eb.forEach(function (b) {
        b.style.transform = "translateY(" + (-S.y * 2.2 - 1) + "px)";
      });
    })(0);
    var n = 0;
    CATS.forEach(function (c) {
      n += c.n || (c.items || []).length;
    });
    $("#jcnt").textContent = n + "+";
    $("#jcat").textContent = CATS.length;
    $$("#jben .bc").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 10 + "deg");
        c.style.setProperty("--rx", (0.5 - (e.clientY - r.top) / r.height) * 10 + "deg");
      });
      c.addEventListener("pointerleave", function () {
        c.style.setProperty("--rx", "0deg");
        c.style.setProperty("--ry", "0deg");
      });
    });
    var ht = $("#jhit");
    ht.addEventListener("pointerenter", function () {
      if (sv.dataset.mood != "n") return;
      jmood("h");
      sv.dataset.laugh = 1;
      $("#jbub").textContent = "Hahaha! That tickles! 😂";
    });
    ht.addEventListener("pointerleave", function () {
      if (sv.dataset.laugh) {
        delete sv.dataset.laugh;
        jmood("n");
      }
    });
    $("#jtop").onclick = function () {
      scrollTo({ top: 0, behavior: "smooth" });
    };
  })();
  [
    ["bm", 8, 6],
    ["d7", 86, 14],
    ["s9gl", 70, 60],
    ["g4", 3, 64],
  ].forEach(function (a, i) {
    var d = document.createElement("div");
    d.className = "fp";
    d.style.cssText =
      "left:" +
      a[1] +
      "%;top:" +
      a[2] +
      "%;background:" +
      CV[a[0]].g +
      ";animation-delay:-" +
      i * 1.4 +
      "s";
    $("#join").appendChild(d);
  });
})();
