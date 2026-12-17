# EddysCloset website

Open `index.html` in a browser to preview. Everything Edwin will ever change lives in **`products.js`**.

## Day-to-day edits (products.js)
- **Price:** `price: 90`  (current prices are placeholders)
- **Sold out (whole item):** `soldOut: true`
- **Sold out (one size):** `soldOutSizes: ["XS"]`
- **New item:** copy a `{ ... }` block, give it a new `id`, and put its photo in `images/`

## Payments (Stripe)
In Stripe, create a Payment Link for each item (Product catalog → Payment Links) and turn on "Collect customers' addresses" for shipping. Paste the link into that item's `stripeLink`; its button then says "Buy now" and opens Stripe checkout. The site adds `client_reference_id=<item>__<size>` so the chosen size shows on each payment in the Stripe dashboard.

Until an item has a link, its button says "Order" and asks the buyer to DM @edwindiazdoe on Instagram.

## Hosting (GitHub Pages)
Push this folder to a GitHub repo → Settings → Pages → Deploy from branch `main` / root. No build step.
