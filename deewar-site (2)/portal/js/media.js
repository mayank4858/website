/*
 * Image helpers for uploading catalogue designs.
 * getImageTone(file)   -> Promise with the average colour of an image, e.g. "#a0522d"
 * buildDesignForm(...) -> Promise with the form to send to the server
 */
function getImageTone(file) {
  return new Promise(function (resolve) {
    var url = URL.createObjectURL(file);
    var img = new Image();

    img.onload = function () {
      var size = 16;
      var canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      var ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, size, size);
      var pixels = ctx.getImageData(0, 0, size, size).data;

      var red = 0;
      var green = 0;
      var blue = 0;
      for (var i = 0; i < pixels.length; i += 4) {
        red += pixels[i];
        green += pixels[i + 1];
        blue += pixels[i + 2];
      }
      var count = pixels.length / 4;
      URL.revokeObjectURL(url);
      resolve(toHex(red / count, green / count, blue / count));
    };

    img.onerror = function () {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

function toHex(red, green, blue) {
  return (
    "#" +
    [red, green, blue]
      .map(function (value) {
        return ("0" + Math.round(value).toString(16)).slice(-2);
      })
      .join("")
  );
}

function buildDesignForm(files, color, prefix) {
  var list = [].slice.call(files);
  return Promise.all(list.map(getImageTone)).then(function (tones) {
    var form = new FormData();
    list.forEach(function (file) {
      form.append("images", file);
    });
    form.append("color", color);
    form.append("prefix", prefix || "");
    form.append("tones", JSON.stringify(tones));
    return form;
  });
}
