// Click events for GoatCounter: purchase and order buttons (no personal data, no cookies).
(function () {
  function slug(p) { return (p || "home").replace(/^\/+|\/+$/g, "").replace(/[^a-zA-Z0-9]+/g, "-") || "home"; }
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var h = a.getAttribute("href") || "", type = "";
    if (a.id === "payCert" || h.indexOf("buy.polar.sh") > -1 || h.indexOf("polar.sh/checkout") > -1) type = "buy";
    else if (h.indexOf("wa.me/") > -1 || h.indexOf("api.whatsapp.com") > -1) type = "whatsapp";
    else if (h.indexOf("mailto:info@qhseexpert.com") === 0) type = "order-mail";
    if (!type) return;
    try {
      if (window.goatcounter && window.goatcounter.count)
        window.goatcounter.count({ path: "click-" + type + "-" + slug(location.pathname), title: location.pathname + (location.hash || ""), event: true });
    } catch (x) {}
  }, true);
})();
