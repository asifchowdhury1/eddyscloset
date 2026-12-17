# Checkout helper (one-time setup, free)

The site is static, so it can't safely charge for a whole cart on its own. This small Cloudflare Worker does that part. It reads the real prices from the live `products.js` and opens a Stripe or PayPal checkout for the full total. Cloudflare's free plan covers 100,000 requests a day.

Edwin needs his own Stripe account and/or PayPal Business account first. You can set up just one of them.

## 1. Get the keys
- **Stripe:** Dashboard → Developers → API keys → copy the **Secret key** (`sk_live_…`).
- **PayPal:** developer.paypal.com → Apps & Credentials → **Live** → Create App → copy the **Client ID** and **Secret**.

## 2. Create the worker
1. Make a free account at dash.cloudflare.com.
2. Workers & Pages → Create → **Create Worker** → name it `eddyscloset-checkout` → Deploy.
3. Click **Edit code**, delete what's there, paste all of `worker.js`, then **Deploy**.
4. Settings → **Variables and Secrets**, and add:
   | Name | Type | Value |
   |---|---|---|
   | `SITE_URL` | Text | `https://asifchowdhury1.github.io/eddyscloset/` |
   | `PAYPAL_API` | Text | `https://api-m.paypal.com` |
   | `STRIPE_SECRET_KEY` | Secret | Stripe secret key |
   | `PAYPAL_CLIENT_ID` | Secret | PayPal client ID |
   | `PAYPAL_CLIENT_SECRET` | Secret | PayPal secret |
5. Copy the worker's address, something like `https://eddyscloset-checkout.<name>.workers.dev`.

## 3. Turn it on
In `products.js`, set `checkoutUrl: "https://eddyscloset-checkout.<name>.workers.dev"` and push.

Never put the secret keys in this repo. They only go in Cloudflare.

## Testing first (optional)
Use Stripe's test key (`sk_test_…`) and PayPal **Sandbox** credentials with `PAYPAL_API` = `https://api-m.sandbox.paypal.com`. Swap in the live keys when it works.

Orders show up in the Stripe Dashboard (Payments) and in PayPal Activity, with the items, sizes and shipping address.
