/*
 * Shared helpers for the login page and the admin and dealer dashboards:
 * building elements, talking to the server, popups, charts and the page layout.
 */
var UI = (function () {
  /* ---------- building elements ---------- */

  function h(tag, attrs, children) {
    var el = document.createElement(tag);
    var attributes = attrs || {};
    Object.keys(attributes).forEach(function (key) {
      var value = attributes[key];
      if (value == null || value === false || key === "value") return;
      if (key === "class") el.className = value;
      else if (key === "text") el.textContent = value;
      else if (key.slice(0, 2) === "on") el.addEventListener(key.slice(2), value);
      else el.setAttribute(key, value === true ? "" : value);
    });
    flatten([children]).forEach(function (child) {
      if (child == null || child === false) return;
      el.append(child.nodeType ? child : document.createTextNode(String(child)));
    });
    if (attributes.value != null) el.value = attributes.value; // after options exist
    return el;
  }

  /* Lets a list of elements be passed where a single element is expected. */
  function flatten(list) {
    return list.reduce(function (all, item) {
      return all.concat(Array.isArray(item) ? flatten(item) : [item]);
    }, []);
  }

  function clear(el) {
    el.replaceChildren();
    return el;
  }

  var ICONS = {
    dashboard: '<path d="M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z"/>',
    inbox:
      '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    folder: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
    users:
      '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    trash:
      '<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    phone:
      '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    message:
      '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    menu: '<path d="M3 12h18M3 6h18M3 18h18"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/>',
    image:
      '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  };

  function icon(name) {
    var wrapper = document.createElement("span");
    wrapper.className = "icon";
    wrapper.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || "") +
      "</svg>";
    return wrapper;
  }

  /* ---------- talking to the server ---------- */

  function api(url, method, body) {
    var options = { method: method || "GET", headers: {}, credentials: "same-origin" };
    if (body instanceof FormData) {
      options.body = body;
    } else if (body) {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }
    return fetch(url, options).then(function (response) {
      if (response.status === 401 && url.indexOf("/login") === -1) {
        location.href = "/login";
        throw new Error("Your session has ended. Please sign in again.");
      }
      return response
        .json()
        .catch(function () {
          return {};
        })
        .then(function (data) {
          if (!response.ok) throw new Error(data.error || "Something went wrong");
          return data;
        });
    });
  }

  /* ---------- dates and phone numbers ---------- */

  function date(iso) {
    return iso
      ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
      : "";
  }

  function dateTime(iso) {
    return iso
      ? new Date(iso).toLocaleString("en-IN", {
          day: "numeric",
          month: "short",
          hour: "numeric",
          minute: "2-digit",
        })
      : "";
  }

  function relative(iso) {
    if (!iso) return "Never";
    var minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return minutes + " min ago";
    if (minutes < 1440) return Math.round(minutes / 60) + " h ago";
    if (minutes < 43200) return Math.round(minutes / 1440) + " days ago";
    return date(iso);
  }

  function today() {
    var now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  function phoneLinks(phone) {
    var digits = String(phone).replace(/[^0-9]/g, "");
    if (digits.length === 10) digits = "91" + digits;
    return h("span", { class: "row-actions" }, [
      h("a", { class: "icon-btn", href: "tel:" + phone, title: "Call " + phone }, icon("phone")),
      h(
        "a",
        {
          class: "icon-btn",
          href: "https://wa.me/" + digits,
          target: "_blank",
          rel: "noopener",
          title: "WhatsApp",
        },
        icon("message"),
      ),
    ]);
  }

  /* ---------- small components ---------- */

  var TONES = {
    New: "new",
    Called: "info",
    Quoted: "warn",
    Closed: "ok",
    approved: "ok",
    pending: "warn",
    rejected: "danger",
    Active: "ok",
    Live: "ok",
    Off: "neutral",
  };
  var LABELS = { approved: "Live", pending: "In review", rejected: "Not approved" };

  function pill(value) {
    return h("span", { class: "pill pill-" + (TONES[value] || "neutral") }, LABELS[value] || value);
  }

  function button(label, kind, onclick, iconName) {
    return h("button", { class: "btn btn-" + (kind || "secondary"), type: "button", onclick: onclick }, [
      iconName ? icon(iconName) : null,
      label,
    ]);
  }

  function field(label, control, hint) {
    return h("label", { class: "field" }, [
      h("span", { class: "field-label", text: label }),
      control,
      hint ? h("span", { class: "field-hint", text: hint }) : null,
    ]);
  }

  function select(options, value, attrs) {
    return h(
      "select",
      Object.assign({ value: value }, attrs || {}),
      options.map(function (option) {
        var item = typeof option === "string" ? { value: option, label: option } : option;
        return h("option", { value: item.value }, item.label);
      }),
    );
  }

  function card(title, body, actions) {
    return h("section", { class: "card" }, [
      title || actions
        ? h("header", { class: "card-head" }, [h("h2", { text: title || "" }), actions || null])
        : null,
      h("div", { class: "card-body" }, body),
    ]);
  }

  function kpi(label, value, hint, tone) {
    return h("div", { class: "kpi" + (tone ? " kpi-" + tone : "") }, [
      h("div", { class: "kpi-label", text: label }),
      h("div", { class: "kpi-value", text: value }),
      hint ? h("div", { class: "kpi-hint", text: hint }) : null,
    ]);
  }

  function emptyState(iconName, title, text, action) {
    return h("div", { class: "empty" }, [
      icon(iconName),
      h("h3", { text: title }),
      h("p", { text: text }),
      action || null,
    ]);
  }

  function table(columns, rows, emptyNode) {
    if (!rows.length) return emptyNode;
    return h(
      "div",
      { class: "table-wrap" },
      h("table", { class: "table" }, [
        h(
          "thead",
          {},
          h(
            "tr",
            {},
            columns.map(function (c) {
              return h("th", { text: c });
            }),
          ),
        ),
        h("tbody", {}, rows),
      ]),
    );
  }

  /* Vertical bars for a short series, e.g. enquiries per day. */
  function barChart(points) {
    var svgNs = "http://www.w3.org/2000/svg";
    var width = 640,
      height = 190,
      left = 28,
      bottom = 26,
      top = 14;
    var max = Math.max.apply(
      null,
      points
        .map(function (p) {
          return p.value;
        })
        .concat([4]),
    );
    var slot = (width - left) / points.length;
    var svg = document.createElementNS(svgNs, "svg");
    svg.setAttribute("viewBox", "0 0 " + width + " " + height);
    svg.setAttribute("class", "chart");

    function add(tag, attrs, text) {
      var node = document.createElementNS(svgNs, tag);
      Object.keys(attrs).forEach(function (key) {
        node.setAttribute(key, attrs[key]);
      });
      if (text != null) node.textContent = text;
      svg.appendChild(node);
    }

    [0, 0.5, 1].forEach(function (fraction) {
      var y = top + (height - top - bottom) * (1 - fraction);
      add("line", { x1: left, x2: width, y1: y, y2: y, class: "chart-grid" });
      add(
        "text",
        { x: left - 6, y: y + 4, class: "chart-axis", "text-anchor": "end" },
        Math.round(max * fraction),
      );
    });

    points.forEach(function (point, i) {
      var barHeight = (height - top - bottom) * (point.value / max);
      var x = left + i * slot + slot * 0.2;
      add("rect", {
        x: x,
        y: height - bottom - barHeight,
        width: slot * 0.6,
        height: barHeight,
        rx: 3,
        class: "chart-bar",
      });
      if (i % 2 === 0)
        add(
          "text",
          { x: x + slot * 0.3, y: height - 8, class: "chart-axis", "text-anchor": "middle" },
          point.label,
        );
    });
    return svg;
  }

  /* Horizontal bars for a breakdown, e.g. enquiries by status. */
  function breakdown(counts, order) {
    var keys = order || Object.keys(counts);
    var max = Math.max.apply(
      null,
      keys
        .map(function (k) {
          return counts[k] || 0;
        })
        .concat([1]),
    );
    return h(
      "div",
      { class: "breakdown" },
      keys.map(function (key) {
        var value = counts[key] || 0;
        return h("div", { class: "breakdown-row" }, [
          h("span", { class: "breakdown-label", text: key }),
          h(
            "span",
            { class: "breakdown-track" },
            h("span", { class: "breakdown-fill", style: "width:" + (value / max) * 100 + "%" }),
          ),
          h("span", { class: "breakdown-value", text: value }),
        ]);
      }),
    );
  }

  /* ---------- popups ---------- */

  function toast(message, kind) {
    var holder = document.getElementById("toasts");
    if (!holder) {
      holder = h("div", { id: "toasts", class: "toasts" });
      document.body.append(holder);
    }
    var node = h("div", { class: "toast toast-" + (kind || "ok"), role: "status" }, message);
    holder.append(node);
    setTimeout(function () {
      node.remove();
    }, 4000);
  }

  function modal(options) {
    var overlay = h("div", { class: "modal-overlay" });
    function close() {
      overlay.remove();
    }

    var actions = (options.actions || []).map(function (action) {
      return button(action.label, action.kind, function (event) {
        var trigger = event.currentTarget;
        trigger.disabled = true;
        Promise.resolve(action.onClick(close)).then(
          function () {
            trigger.disabled = false;
          },
          function () {
            trigger.disabled = false;
          },
        );
      });
    });

    overlay.append(
      h(
        "div",
        { class: "modal" + (options.wide ? " modal-wide" : ""), role: "dialog", "aria-modal": "true" },
        [
          h("header", { class: "modal-head" }, [
            h("h2", { text: options.title }),
            h("button", { class: "icon-btn", type: "button", onclick: close, title: "Close" }, icon("x")),
          ]),
          h("div", { class: "modal-body" }, options.content),
          actions.length ? h("footer", { class: "modal-foot" }, actions) : null,
        ],
      ),
    );
    overlay.addEventListener("mousedown", function (event) {
      if (event.target === overlay) close();
    });
    document.body.append(overlay);
    var first = overlay.querySelector("input, select, textarea");
    if (first) first.focus();
    return { close: close };
  }

  function confirmDialog(title, message, confirmLabel, kind) {
    return new Promise(function (resolve) {
      modal({
        title: title,
        content: h("p", { text: message }),
        actions: [
          {
            label: "Cancel",
            kind: "secondary",
            onClick: function (close) {
              close();
              resolve(false);
            },
          },
          {
            label: confirmLabel || "Confirm",
            kind: kind || "danger",
            onClick: function (close) {
              close();
              resolve(true);
            },
          },
        ],
      });
    });
  }

  /* ---------- page layout ---------- */

  /*
   * Draws the sidebar, top bar and content area, and shows the view that matches
   * the address (#/enquiries and so on).
   */
  function shell(config) {
    var root = document.getElementById("app");
    var content = h("main", { class: "content", id: "content" });
    var title = h("h1", { class: "page-title" });
    var badges = {};

    var links = config.nav.map(function (item) {
      var badge = h("span", { class: "nav-badge", hidden: true });
      badges[item.id] = badge;
      return h("a", { class: "nav-item", href: "#/" + item.id, "data-view": item.id }, [
        icon(item.icon),
        h("span", { text: item.label }),
        badge,
      ]);
    });

    var sidebar = h("aside", { class: "sidebar" }, [
      h("div", { class: "brand" }, [
        h("span", { class: "brand-mark", text: "D" }),
        h("div", {}, [
          h("div", { class: "brand-name", text: "Deewar" }),
          h("div", { class: "brand-sub", text: config.portal }),
        ]),
      ]),
      h("nav", { class: "nav" }, links),
      h("div", { class: "sidebar-foot" }, [
        h("a", { class: "nav-item", href: "/", target: "_blank", rel: "noopener" }, [
          icon("external"),
          h("span", { text: "View website" }),
        ]),
        h("button", { class: "nav-item", type: "button", onclick: signOut }, [
          icon("logout"),
          h("span", { text: "Sign out" }),
        ]),
      ]),
    ]);

    var initials = config.user.name
      .split(" ")
      .slice(0, 2)
      .map(function (w) {
        return w.charAt(0);
      })
      .join("")
      .toUpperCase();
    var topbar = h("header", { class: "topbar" }, [
      h(
        "button",
        {
          class: "icon-btn menu-btn",
          type: "button",
          title: "Menu",
          onclick: function () {
            document.body.classList.toggle("nav-open");
          },
        },
        icon("menu"),
      ),
      title,
      h("div", { class: "user-chip" }, [
        h("span", { class: "avatar", text: initials }),
        h("div", {}, [
          h("div", { class: "user-name", text: config.user.name }),
          h("div", { class: "user-role", text: config.user.role }),
        ]),
      ]),
    ]);

    root.append(
      sidebar,
      h("div", { class: "main" }, [topbar, content]),
      h("div", {
        class: "scrim",
        onclick: function () {
          document.body.classList.remove("nav-open");
        },
      }),
    );

    function signOut() {
      api(config.logout, "POST", {}).then(function () {
        location.href = "/login";
      });
    }

    function render() {
      var id = location.hash.replace("#/", "").split("/")[0] || config.nav[0].id;
      var view = config.views[id] || config.views[config.nav[0].id];
      title.textContent = view.title;
      document.title = view.title + " · Deewar " + config.portal;
      document.body.classList.remove("nav-open");
      links.forEach(function (link) {
        link.classList.toggle("active", link.getAttribute("data-view") === id);
      });

      clear(content).append(h("div", { class: "loading" }, "Loading…"));
      Promise.resolve(view.render(clear(content), api)).catch(function (error) {
        clear(content).append(
          emptyState("x", "Could not load this page", error.message, button("Try again", "primary", render)),
        );
      });
      window.scrollTo(0, 0);
    }

    window.addEventListener("hashchange", render);
    render();

    return {
      reload: render,
      setBadge: function (id, count) {
        if (!badges[id]) return;
        badges[id].textContent = count;
        badges[id].hidden = !count;
      },
    };
  }

  return {
    h: h,
    clear: clear,
    icon: icon,
    api: api,
    date: date,
    dateTime: dateTime,
    relative: relative,
    today: today,
    phoneLinks: phoneLinks,
    pill: pill,
    button: button,
    field: field,
    select: select,
    card: card,
    kpi: kpi,
    emptyState: emptyState,
    table: table,
    barChart: barChart,
    breakdown: breakdown,
    toast: toast,
    modal: modal,
    confirm: confirmDialog,
    shell: shell,
  };
})();
