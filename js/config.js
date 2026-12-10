/* Nanhe Kadam landing page settings. Edit this file only; everything else reads from it. */
window.NK = {
  pixelId: "1458692259171794",          // Meta dataset "Althafcp"
  capiEndpoint: "/api/meta",            // Conversions API relay (api/meta.js on Vercel)
  currency: "INR",
  plans: {
    bundle:  { id: "nk-bundle-3-6",  name: "Nanhe Kadam Complete Bundle (ages 3-6)", price: 199,
               url: "https://superprofile.bio/vp/nanhe-kadam-bundle" },
    premium: { id: "nk-premium-3-6", name: "Nanhe Kadam Premium (ages 3-6)", price: 399,
               url: "https://superprofile.bio/vp/nanhe-kadam-premium" },
    free:    { id: "nk-week1-free",  name: "Nanhe Kadam Week 1 free sample", price: 0,
               url: "/free/Nanhe-Kadam-Week-1-Free.pdf" }
  },
  contact: { email: "nexzee.support@gmail.com" }  // shown in footer, FAQ and policy pages. No phone number on the site.
};
