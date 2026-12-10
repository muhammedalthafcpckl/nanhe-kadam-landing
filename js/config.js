/* Nanhe Kadam landing page settings. Edit this file only; everything else reads from it. */
window.NK = {
  pixelId: "1458692259171794",          // Meta dataset "Althafcp"
  capiEndpoint: "/api/meta",            // Conversions API relay (api/meta.js on Vercel)
  currency: "INR",
  plans: {
    bundle:  { id: "nk-bundle-3-6",  name: "Nanhe Kadam Complete Bundle (ages 3-6)", price: 499,
               url: "https://superprofile.bio/vp/nanhe-kadam-bundle" },
    starter: { id: "nk-starter-3-5", name: "Nanhe Kadam 4-Week Starter (ages 3-5)", price: 299,
               url: "https://superprofile.bio/vp/nanhe-kadam-starter" },
    free:    { id: "nk-week1-free",  name: "Nanhe Kadam Week 1 free sample", price: 0,
               url: "/free/Nanhe-Kadam-Week-1-Free.pdf" }
  },
  refundDays: 7,                        // must match the policy on SuperProfile
  contact: { whatsapp: "", email: "" }  // e.g. whatsapp: "919876543210", email: "help@example.com"
};
