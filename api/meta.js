// Vercel serverless function: relays landing-page events to the Meta Conversions API.
// Env vars (Vercel > Project > Settings > Environment Variables):
//   META_PIXEL_ID      dataset id, e.g. 1458692259171794
//   META_CAPI_TOKEN    access token from Events Manager > Settings > Conversions API
//   META_TEST_CODE     optional, e.g. TEST12345, only while testing in Events Manager
//   META_API_VERSION   optional, default v23.0
const ALLOWED = new Set(["PageView", "ViewContent", "InitiateCheckout"]);

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.statusCode = 405; return res.end(); }
  const pixel = process.env.META_PIXEL_ID, token = process.env.META_CAPI_TOKEN;
  if (!pixel || !token) { res.statusCode = 204; return res.end(); }

  let body = req.body;
  try {
    if (typeof body === "string") body = JSON.parse(body);
    if (!body || typeof body !== "object") {
      const raw = await new Promise((ok) => { let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => ok(d)); });
      body = JSON.parse(raw || "{}");
    }
  } catch (e) { res.statusCode = 400; return res.end(); }

  const name = String(body.event_name || "");
  const id = String(body.event_id || "").slice(0, 100);
  if (!ALLOWED.has(name) || !id) { res.statusCode = 400; return res.end(); }

  // only accept events for pages on this site
  const host = req.headers["x-forwarded-host"] || req.headers.host || "";
  let src = "";
  try { const u = new URL(String(body.event_source_url || "")); if (u.host === host) src = u.toString(); } catch (e) {}
  if (!src) { res.statusCode = 400; return res.end(); }

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket?.remoteAddress;
  const user_data = { client_ip_address: ip, client_user_agent: req.headers["user-agent"] || "" };
  if (/^fb\.\d\.\d+\.[\w-]+$/.test(body.fbp || "")) user_data.fbp = body.fbp;
  if (/^fb\.\d\.\d+\..+$/.test(body.fbc || "")) user_data.fbc = String(body.fbc).slice(0, 500);

  const cd = body.custom_data && typeof body.custom_data === "object" ? body.custom_data : {};
  const custom_data = {};
  if (typeof cd.value === "number") custom_data.value = cd.value;
  if (cd.currency === "INR") custom_data.currency = "INR";
  if (Array.isArray(cd.content_ids)) custom_data.content_ids = cd.content_ids.slice(0, 5).map(String);
  if (cd.content_name) custom_data.content_name = String(cd.content_name).slice(0, 120);
  if (cd.content_type === "product") custom_data.content_type = "product";
  if (cd.num_items) custom_data.num_items = Number(cd.num_items) || 1;

  const payload = {
    data: [{ event_name: name, event_time: Math.floor(Date.now() / 1000), event_id: id,
             action_source: "website", event_source_url: src, user_data, custom_data }]
  };
  if (process.env.META_TEST_CODE) payload.test_event_code = process.env.META_TEST_CODE;

  const v = process.env.META_API_VERSION || "v23.0";
  try {
    const r = await fetch(`https://graph.facebook.com/${v}/${pixel}/events?access_token=${encodeURIComponent(token)}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
    });
    if (!r.ok) console.error("CAPI", r.status, (await r.text()).slice(0, 300));
  } catch (e) { console.error("CAPI fetch failed", e.message); }
  res.statusCode = 204; res.end();
};
