/* Meta Pixel + Conversions API, deduplicated with shared event IDs.
   Landing page sends: PageView, ViewContent (once per load), InitiateCheckout (on buy click).
   Purchase is sent by SuperProfile's own Meta integration on the checkout page. */
(function () {
  var C = window.NK || {};
  if (!C.pixelId) return;

  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }
  function getCookie(n) {
    var m = document.cookie.match("(?:^|; )" + n + "=([^;]*)");
    return m ? decodeURIComponent(m[1]) : "";
  }
  var params = new URLSearchParams(location.search);

  // _fbc from fbclid (the pixel does this too; set early so the first server event has it)
  var fbclid = params.get("fbclid");
  if (fbclid && !getCookie("_fbc")) {
    document.cookie = "_fbc=fb.1." + Date.now() + "." + fbclid + "; path=/; max-age=7776000; SameSite=Lax";
  }

  // Meta Pixel base code
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
    t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s)
  }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", C.pixelId);

  function server(name, id, data) {
    if (!C.capiEndpoint) return;
    var body = JSON.stringify({
      event_name: name, event_id: id, event_source_url: location.href,
      custom_data: data || {}, fbp: getCookie("_fbp"), fbc: getCookie("_fbc")
    });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(C.capiEndpoint, new Blob([body], { type: "text/plain" }))) return;
    } catch (e) {}
    fetch(C.capiEndpoint, { method: "POST", body: body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(function () {});
  }
  function track(name, data) {
    var id = name + "." + uid();
    fbq("track", name, data || {}, { eventID: id });
    // give the pixel a moment to write _fbp before the server copy is sent
    setTimeout(function () { server(name, id, data); }, name === "InitiateCheckout" ? 0 : 400);
    return id;
  }

  var sent = {};
  track("PageView");
  var b = C.plans.bundle;
  if (!sent.vc) {
    sent.vc = 1;
    track("ViewContent", { content_ids: [b.id], content_name: b.name, content_type: "product", value: b.price, currency: C.currency });
  }

  // Checkout links: add UTMs + fbclid, fire InitiateCheckout once per click
  var pass = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"];
  function checkoutUrl(plan) {
    var u = new URL(plan.url, location.href);
    pass.forEach(function (k) { if (params.get(k) && !u.searchParams.get(k)) u.searchParams.set(k, params.get(k)); });
    return u.toString();
  }
  var lastClick = 0;
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-plan]");
    if (!a) return;
    var plan = C.plans[a.getAttribute("data-plan")];
    if (!plan) return;
    e.preventDefault();
    var url = checkoutUrl(plan);
    if (Date.now() - lastClick > 2000 && plan.price > 0) {
      lastClick = Date.now();
      track("InitiateCheckout", { content_ids: [plan.id], content_name: plan.name, content_type: "product", num_items: 1, value: plan.price, currency: C.currency });
    }
    setTimeout(function () { location.href = url; }, 250);
  });
})();
