/* =====================================================================
   EDDYSCLOSET — THE ONLY FILE YOU NEED TO EDIT
   ---------------------------------------------------------------------
   • Change a price:        price: 85
   • Mark a whole item sold out:   soldOut: true
   • Mark one size sold out:       soldOutSizes: ["XS", "S"]
   • Add the Stripe link:   stripeLink: "https://buy.stripe.com/xxxx"
     (until it's added, the button lets shoppers DM Edwin on Instagram)
   • Add a new item: copy one { ... } block, change the details,
     and drop its photo in the images/ folder.
   ===================================================================== */

window.SHOP = {
  name: "EddysCloset",
  tagline: "Essentials · Alo · Colognes",
  about:
    "EddysCloset is a small, personal shop for authentic Fear of God Essentials, " +
    "Alo and designer men's colognes. Pick your item and size, pay securely, " +
    "and Edwin will reach out to sort out delivery or pickup. Questions? " +
    "Send a DM on Instagram.",
  instagram: "edwindiazdoe",
};

window.PRODUCTS = [
  // ---------------- FEAR OF GOD ESSENTIALS ----------------
  {
    id: "essentials-hoodie-black",
    brand: "Essentials",
    name: "Essentials Fear of God Hoodie",
    color: "Black",
    price: 90, // placeholder
    sizes: ["XS", "S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/essentials-hoodie-black.jpg"],
    stripeLink: "",
  },
  {
    id: "essentials-hoodie-grey",
    brand: "Essentials",
    name: "Essentials Fear of God Hoodie",
    color: "Grey",
    price: 90, // placeholder
    sizes: ["XS", "S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/essentials-hoodie-grey.jpg"],
    stripeLink: "",
  },
  {
    id: "essentials-sweatpants-grey",
    brand: "Essentials",
    name: "Fear of God Essentials Relaxed Sweatpants",
    color: "Grey",
    price: 80, // placeholder
    sizes: ["XS", "S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/essentials-sweatpants-grey.jpg"],
    stripeLink: "",
  },
  {
    id: "essentials-sweatpants-black",
    brand: "Essentials",
    name: "Fear of God Essentials Relaxed Sweatpants",
    color: "Black",
    price: 80, // placeholder
    sizes: ["XS", "S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/essentials-sweatpants-black.jpg"],
    stripeLink: "",
  },
  {
    id: "essentials-tee-light-oatmeal",
    brand: "Essentials",
    name: "Fear of God Essentials T-Shirt",
    color: "Light Oatmeal",
    price: 45, // placeholder
    sizes: ["XS", "S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/essentials-tee-light-oatmeal.jpg"],
    stripeLink: "",
  },
  {
    id: "essentials-tee-dark-oatmeal",
    brand: "Essentials",
    name: "Fear of God Essentials Tee",
    color: "Dark Oatmeal",
    price: 45, // placeholder
    sizes: ["XS", "S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/essentials-tee-dark-oatmeal.jpg"],
    stripeLink: "",
  },
  {
    id: "essentials-sweatshort-dark-oatmeal",
    brand: "Essentials",
    name: "Fear of God Essentials Sweatshort",
    color: "Dark Oatmeal",
    price: 60, // placeholder
    sizes: ["XS", "S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/essentials-sweatshort-dark-oatmeal.jpg"],
    stripeLink: "",
  },

  // ---------------- ALO ----------------
  {
    id: "alo-full-zip-hoodie-black",
    brand: "Alo",
    name: "Alo Yoga Accolade Full Zip Hoodie",
    color: "Black",
    price: 110, // placeholder
    sizes: ["S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/alo-full-zip-hoodie-black.jpg"],
    stripeLink: "",
  },
  {
    id: "alo-full-zip-hoodie-grey",
    brand: "Alo",
    name: "Alo Men's Accolade Full Zip Hoodie",
    color: "Grey",
    price: 110, // placeholder
    sizes: ["S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/alo-full-zip-hoodie-grey.jpg"],
    stripeLink: "",
  },
  {
    id: "alo-quarter-zip-black",
    brand: "Alo",
    name: "Alo Accolade 1/4 Zip Pullover",
    color: "Black",
    price: 100, // placeholder
    sizes: ["S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/alo-quarter-zip-black.jpg"],
    stripeLink: "",
  },
  {
    id: "alo-trousers-black",
    brand: "Alo",
    name: "Alo Yoga Accolade Straight Leg Trousers",
    color: "Black",
    price: 95, // placeholder
    sizes: ["S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/alo-trousers-black.jpg"],
    stripeLink: "",
  },
  {
    id: "alo-trousers-grey",
    brand: "Alo",
    name: "Alo Yoga Accolade Straight Leg Trousers",
    color: "Grey",
    price: 95, // placeholder
    sizes: ["S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/alo-trousers-grey.jpg"],
    stripeLink: "",
  },

  // ---------------- COLOGNES ----------------
  // One listing; shoppers pick the scent instead of a size.
  // Scent names are best guesses from the photo; rename once confirmed.
  {
    id: "designer-colognes",
    brand: "Colognes",
    name: "Designer Men's Colognes",
    color: "",
    price: 120, // placeholder
    optionLabel: "Scent",
    sizes: [
      "YSL MYSLF",
      "Dior Sauvage",
      "Valentino Uomo Born in Roma",
      "Louis Vuitton Imagination",
      "Creed Aventus",
      "Jean Paul Gaultier Le Male",
      "Bleu de Chanel EDP",
      "Paco Rabanne 1 Million",
    ],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/designer-colognes.jpg"],
    stripeLink: "",
  },
];
