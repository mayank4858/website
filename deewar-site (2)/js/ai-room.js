/*
 * AI room designer (website side)
 * Sends the customer's room photo to /api/ai/room-design, then shows the AI's advice
 * and applies its best pick and wall position to the room preview above.
 */
(function () {
  var MAX_PHOTO_SIDE = 1280;

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  /* Shrink the photo before upload so it is fast and cheap to analyse. */
  function shrinkPhoto(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(img.width, img.height));
        var canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob(
          function (blob) {
            blob ? resolve(blob) : reject(new Error("Could not read this photo."));
          },
          "image/jpeg",
          0.85,
        );
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("Could not read this photo."));
      };
      img.src = url;
    });
  }

  function requestDesign(photo) {
    var form = new FormData();
    form.append("photo", photo, "room.jpg");
    form.append("roomType", $("#ai-type").value);
    form.append("style", $("#ai-style").value);
    form.append("notes", $("#ai-notes").value);

    return fetch("/api/ai/room-design", { method: "POST", body: form }).then(function (response) {
      return response
        .json()
        .catch(function () {
          return {};
        })
        .then(function (data) {
          if (!response.ok)
            throw new Error(data.error || "Something went wrong. Please try again.");
          return data.design;
        });
    });
  }

  /* Put a design and wall position into the room preview. */
  function applyToPreview(design, pick) {
    var product = D.products.filter(function (p) {
      return p.cat == pick.cat && p.code == pick.code;
    })[0];
    if (!product) return;

    $("#rc").value = pick.cat;
    rfill();
    $("#rp").value = product.id;

    var wall = design.wall;
    $("#x").value = wall.x;
    $("#y").value = wall.y;
    $("#w").value = wall.width;
    $("#h").value = wall.height;
    $("#r").value = wall.tilt;
    ru();
  }

  function addToQuote(pick) {
    var product = D.products.filter(function (p) {
      return p.cat == pick.cat && p.code == pick.code;
    })[0];
    if (!product) return;
    bc = product.cat;
    tog(product.id, 1);
    location.hash = "build";
  }

  function showResult(design) {
    var box = $("#ai-result");
    if (!design.isRoom) {
      box.innerHTML = '<p class="ai-summary">' + escapeHtml(design.summary) + "</p>";
      return;
    }

    var html = '<p class="ai-summary">' + escapeHtml(design.summary) + "</p>";
    design.picks.forEach(function (pick, i) {
      html +=
        '<div class="ai-pick"><b>' +
        escapeHtml(pick.catName + " " + pick.code) +
        '</b><div class="sm">' +
        escapeHtml(pick.reason) +
        '</div><button class="btn" data-try="' +
        i +
        '">See it on my wall</button><button class="btn k" data-quote="' +
        i +
        '">Add to quote</button></div>';
    });
    if (design.tips.length) {
      html +=
        "<ul>" +
        design.tips
          .map(function (tip) {
            return "<li>" + escapeHtml(tip) + "</li>";
          })
          .join("") +
        "</ul>";
    }
    box.innerHTML = html;

    $$("#ai-result [data-try]").forEach(function (button) {
      button.onclick = function () {
        applyToPreview(design, design.picks[+button.dataset.try]);
        $("#stage").scrollIntoView({ behavior: "smooth", block: "center" });
      };
    });
    $$("#ai-result [data-quote]").forEach(function (button) {
      button.onclick = function () {
        addToQuote(design.picks[+button.dataset.quote]);
      };
    });

    if (design.picks.length) applyToPreview(design, design.picks[0]);
  }

  function run() {
    var file = $("#rf").files[0];
    var message = $("#ai-msg");
    if (!file) {
      message.textContent = "First upload a photo of your room.";
      return;
    }

    message.textContent = "Our AI is studying your room… this takes about 10 to 20 seconds.";
    $("#ai-go").disabled = true;
    $("#ai-result").innerHTML = "";

    shrinkPhoto(file)
      .then(requestDesign)
      .then(function (design) {
        message.textContent = "";
        showResult(design);
      })
      .catch(function (error) {
        message.textContent = error.message;
      })
      .then(function () {
        $("#ai-go").disabled = false;
      });
  }

  $("#ai-go").onclick = run;
})();
