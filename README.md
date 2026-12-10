# Nanhe Kadam landing page: deploy and tracking guide

A static, single-page site built for Meta (Facebook/Instagram) ad traffic in India, with a tiny serverless function for the Meta Conversions API. No frameworks, no build step.

## Files
| Path | What it is |
|---|---|
| `index.html` | The landing page (all copy, styles and page logic) |
| `js/config.js` | **The only file you edit**: pixel ID, SuperProfile checkout links, refund days, WhatsApp/email |
| `js/track.js` | Meta Pixel + Conversions API events with shared event IDs |
| `api/meta.js` | Vercel serverless function that forwards events to the Conversions API |
| `refund.html`, `privacy.html`, `terms.html` | Policy pages (read contact + refund days from `config.js`) |
| `img/` | Hero mockup, 23 real page previews (WebP, 440 px and 900 px), logo, `og.jpg` share image |
| `fonts/` | Self-hosted Baloo 2, Nunito Sans, Noto Sans Devanagari (no Google Fonts request) |
| `vercel.json` | Caching and security headers |

## 1. Fill in `js/config.js`
- `plans.bundle.url`, `plans.starter.url`, `plans.free.url`: the public SuperProfile links.
- `refundDays`: must match the refund policy on SuperProfile (default 7, same as the free sample).
- `contact.whatsapp` (digits with country code, e.g. `919876543210`) and/or `contact.email`. When empty, the page hides the contact links and tells buyers to reply to their order email.

## 2. Deploy on Vercel
1. New project → import this folder (or a GitHub repo containing it). Framework preset: **Other**. No build command, output directory = root.
2. Environment variables (Production):
   - `META_PIXEL_ID` = `1458692259171794`
   - `META_CAPI_TOKEN` = token from Events Manager → dataset → Settings → Conversions API → Generate access token
   - `META_TEST_CODE` = the code from Events Manager → Test events (remove after testing)
3. After the first deploy, change `og:image` in `index.html` to the full URL, e.g. `https://your-domain/img/og.jpg` (Facebook needs an absolute URL for link previews).
4. Optional: add your own domain in Vercel → Domains, then verify the domain in Meta Business Settings → Brand safety → Domains.

## 3. How tracking works
| Event | Where it fires | Browser (Pixel) | Server (CAPI) | Deduplication |
|---|---|---|---|---|
| PageView | Landing page load | ✓ | ✓ via `/api/meta` | Same `eventID` / `event_id` |
| ViewContent | Landing page load (once), value ₹499 | ✓ | ✓ | Same ID |
| InitiateCheckout | Click on a paid buy button (bundle ₹499 or starter ₹299) | ✓ | ✓ (sendBeacon, survives the page change) | Same ID; repeat clicks within 2 s ignored |
| Purchase | SuperProfile checkout, after payment | ✓ by SuperProfile | ✓ by SuperProfile | Handled by SuperProfile |

- Buy buttons pass `utm_*` and `fbclid` from the ad URL to the SuperProfile checkout, so SuperProfile's Purchase event keeps the ad click.
- `_fbc` is created from `fbclid` and `_fbp` is read from the pixel cookie; both go to the server event for better match quality. IP and user agent come from the request. No email or phone is collected on the landing page.
- The server function only accepts PageView, ViewContent and InitiateCheckout, and only for URLs on its own domain.
- Your dataset 1458692259171794 already receives Purchase from superprofile.bio from both browser and server (seen 4 Dec 2026), so SuperProfile's integration covers Purchase.

### SuperProfile settings for this product (to avoid double events)
In the product's Facebook Pixel setting use the same pixel ID and tick **Payment complete** only. Leave **Page views** and **Initiate payment** off, because the landing page already sends PageView and InitiateCheckout. Otherwise Meta counts two checkouts for one buyer.

## 4. Testing checklist
- [ ] Events Manager → Test events: open the page with the test code set; you should see PageView + ViewContent, each with "Browser" and "Server" received and marked **Deduplicated**.
- [ ] Click "Get the complete bundle": InitiateCheckout appears once from each source, deduplicated; you land on SuperProfile with `utm_*`/`fbclid` in the URL.
- [ ] Do one real ₹499 purchase (refund it after): Purchase appears with value 499 INR.
- [ ] Remove `META_TEST_CODE` and redeploy.
- [ ] Check on a real phone on 4G: first screen shows headline, price and button; sticky bar appears after scrolling.
- [ ] Every button and footer link works; refund/privacy/terms pages show your contact.

## 5. Performance (measured locally)
- First screen on mobile: 15 requests, ~400 KB including all fonts (the reference page: 130 requests, 3.8 MB).
- Whole page after scrolling to the end: ~670 KB. All images lazy-load below the fold.
