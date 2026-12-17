/* =====================================================================
   EDDYSCLOSET — THE ONLY FILE YOU NEED TO EDIT
   ---------------------------------------------------------------------
   • Change a price:        price: 85
   • Mark a whole item sold out:   soldOut: true
   • Mark one size sold out:       soldOutSizes: ["XS", "S"]
   • Add the Stripe link:   stripeLink: "https://buy.stripe.com/xxxx"
   • Add the PayPal link:   paypalLink: "https://www.paypal.com/ncp/payment/xxxx"
     (or "https://paypal.me/yourname"; the price is added automatically)
     (while both are "", the checkout buttons show but ask shoppers to DM)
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

  // Web address of the checkout helper (see checkout-helper/README.md).
  // Once set, the cart and Buy now go through Stripe / PayPal for the full total,
  // and the per-item stripeLink / paypalLink below aren't needed.
  checkoutUrl: "",
};

window.PRODUCTS = [
  // ---------------- FEAR OF GOD ESSENTIALS ----------------
  {
    id: "essentials-hoodie-black",
    brand: "Essentials",
    name: "Essentials Fear of God Hoodie",
    color: "Black",
    price: 60,
    sizes: ["XS", "S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/essentials-hoodie-black.jpg"],
    stripeLink: "",
    paypalLink: "",
  },
  {
    id: "essentials-hoodie-grey",
    brand: "Essentials",
    name: "Essentials Fear of God Hoodie",
    color: "Grey",
    price: 60,
    sizes: ["XS", "S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/essentials-hoodie-grey.jpg"],
    stripeLink: "",
    paypalLink: "",
  },
  {
    id: "essentials-sweatpants-grey",
    brand: "Essentials",
    name: "Fear of God Essentials Relaxed Sweatpants",
    color: "Grey",
    price: 60,
    sizes: ["XS", "S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/essentials-sweatpants-grey.jpg"],
    stripeLink: "",
    paypalLink: "",
  },
  {
    id: "essentials-sweatpants-black",
    brand: "Essentials",
    name: "Fear of God Essentials Relaxed Sweatpants",
    color: "Black",
    price: 60,
    sizes: ["XS", "S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/essentials-sweatpants-black.jpg"],
    stripeLink: "",
    paypalLink: "",
  },
  {
    id: "essentials-tee-light-oatmeal",
    brand: "Essentials",
    name: "Fear of God Essentials T-Shirt",
    color: "Light Oatmeal",
    price: 55,
    sizes: ["XS", "S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/essentials-tee-light-oatmeal.jpg"],
    stripeLink: "",
    paypalLink: "",
  },
  {
    id: "essentials-tee-dark-oatmeal",
    brand: "Essentials",
    name: "Fear of God Essentials Tee",
    color: "Dark Oatmeal",
    price: 55,
    sizes: ["XS", "S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/essentials-tee-dark-oatmeal.jpg"],
    stripeLink: "",
    paypalLink: "",
  },
  {
    id: "essentials-sweatshort-dark-oatmeal",
    brand: "Essentials",
    name: "Fear of God Essentials Sweatshort",
    color: "Dark Oatmeal",
    price: 60,
    sizes: ["XS", "S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/essentials-sweatshort-dark-oatmeal.jpg"],
    stripeLink: "",
    paypalLink: "",
  },

  // ---------------- ALO ----------------
  {
    id: "alo-full-zip-hoodie-black",
    brand: "Alo",
    name: "Alo Yoga Accolade Full Zip Hoodie",
    color: "Black",
    price: 90,
    sizes: ["S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/alo-full-zip-hoodie-black.jpg"],
    stripeLink: "",
    paypalLink: "",
  },
  {
    id: "alo-full-zip-hoodie-grey",
    brand: "Alo",
    name: "Alo Men's Accolade Full Zip Hoodie",
    color: "Grey",
    price: 90,
    sizes: ["S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/alo-full-zip-hoodie-grey.jpg"],
    stripeLink: "",
    paypalLink: "",
  },
  {
    id: "alo-quarter-zip-black",
    brand: "Alo",
    name: "Alo Accolade 1/4 Zip Pullover",
    color: "Black",
    price: 80,
    sizes: ["S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/alo-quarter-zip-black.jpg"],
    stripeLink: "",
    paypalLink: "",
  },
  {
    id: "alo-trousers-black",
    brand: "Alo",
    name: "Alo Yoga Accolade Straight Leg Trousers",
    color: "Black",
    price: 90,
    sizes: ["S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/alo-trousers-black.jpg"],
    stripeLink: "",
    paypalLink: "",
  },
  {
    id: "alo-trousers-grey",
    brand: "Alo",
    name: "Alo Yoga Accolade Straight Leg Trousers",
    color: "Grey",
    price: 90,
    sizes: ["S", "M", "L"],
    soldOutSizes: [],
    soldOut: false,
    images: ["images/alo-trousers-grey.jpg"],
    stripeLink: "",
    paypalLink: "",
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
    paypalLink: "",
  },
];
