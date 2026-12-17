/* EddysCloset checkout helper: a free Cloudflare Worker.
 *
 * The website is static, so it can't safely charge for a cart by itself.
 * This tiny worker takes the cart, looks up the REAL prices from the live
 * products.js (so nobody can change a price in their browser), and starts a
 * Stripe or PayPal checkout for the whole total.
 *
 * Secrets (set in Cloudflare → Worker → Settings → Variables, as "Secret"):
 *   STRIPE_SECRET_KEY     sk_live_...   (Stripe → Developers → API keys)
 *   PAYPAL_CLIENT_ID      from PayPal Developer → Apps & Credentials (Live)
 *   PAYPAL_CLIENT_SECRET  same place
 * Plain variables:
 *   SITE_URL              https://asifchowdhury1.github.io/eddyscloset/
 *   PAYPAL_API            https://api-m.paypal.com   (use https://api-m.sandbox.paypal.com to test)
 */

const CURRENCY = "usd";
const MAX_QTY = 10;

export default {
  async fetch(req, env) {
    const site = env.SITE_URL;
    const origin = new URL(site).origin;
    const cors = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    const url = new URL(req.url);

    if (req.method === "OPTIONS") return new Response(null, { headers: cors });

    try {
      // PayPal sends the buyer back here after they approve; we capture the money.
      if (url.pathname === "/paypal/return") {
        const token = url.searchParams.get("token");
        const ok = token && (await paypalCapture(env, token));
        return Response.redirect(site + (ok ? "?order=success" : "?order=failed"), 302);
      }

      if (url.pathname === "/checkout" && req.method === "POST") {
        const body = await req.json();
        const lines = await priceCart(site, body.items);
        const checkoutUrl =
          body.provider === "paypal"
            ? await paypalOrder(env, site, url.origin, lines)
            : await stripeSession(env, site, lines);
        return json({ url: checkoutUrl }, cors);
      }
      return json({ error: "Not found" }, cors, 404);
    } catch (e) {
      return json({ error: String(e.message || e) }, cors, 400);
    }
  },
};

const json = (data, headers, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...headers, "Content-Type": "application/json" } });

// Read id / name / color / price / soldOut for each product from the live products.js.
async function loadCatalog(site) {
  const src = await (await fetch(new URL("products.js", site), { cf: { cacheTtl: 60 } })).text();
  const catalog = {};
  const blocks = src.split(/\n\s*\{\s*\n/).slice(1);
  for (const b of blocks) {
    const get = (k) => (b.match(new RegExp(k + ':\\s*"([^"]*)"')) || [])[1];
    const id = get("id");
    if (!id) continue;
    const price = Number((b.match(/price:\s*([\d.]+)/) || [])[1]);
    catalog[id] = {
      name: get("name") + (get("color") ? " – " + get("color") : ""),
      price,
      soldOut: /soldOut:\s*true/.test(b),
      soldOutSizes: ((b.match(/soldOutSizes:\s*\[([^\]]*)\]/) || [])[1] || "").match(/"[^"]*"/g)?.map((s) => s.slice(1, -1)) || [],
    };
  }
  return catalog;
}

async function priceCart(site, items) {
  if (!Array.isArray(items) || !items.length || items.length > 30) throw new Error("Cart is empty");
  const catalog = await loadCatalog(site);
  return items.map((it) => {
    const p = catalog[it.id];
    const qty = Math.floor(Number(it.qty));
    if (!p || !(p.price > 0)) throw new Error("Unknown item: " + it.id);
    if (p.soldOut || p.soldOutSizes.includes(it.choice)) throw new Error(p.name + " is sold out");
    if (!(qty >= 1 && qty <= MAX_QTY)) throw new Error("Bad quantity");
    const choice = String(it.choice || "").slice(0, 60);
    return { name: p.name + (choice ? " (" + choice + ")" : ""), price: p.price, qty };
  });
}

async function stripeSession(env, site, lines) {
  const f = new URLSearchParams();
  f.set("mode", "payment");
  f.set("success_url", site + "?order=success");
  f.set("cancel_url", site + "?order=cancelled");
  f.set("shipping_address_collection[allowed_countries][0]", "US");
  f.set("phone_number_collection[enabled]", "true");
  lines.forEach((l, i) => {
    f.set(`line_items[${i}][quantity]`, l.qty);
    f.set(`line_items[${i}][price_data][currency]`, CURRENCY);
    f.set(`line_items[${i}][price_data][unit_amount]`, Math.round(l.price * 100));
    f.set(`line_items[${i}][price_data][product_data][name]`, l.name);
  });
  const r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: "Bearer " + env.STRIPE_SECRET_KEY, "Content-Type": "application/x-www-form-urlencoded" },
    body: f,
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error?.message || "Stripe error");
  return d.url;
}

async function paypalToken(env) {
  const r = await fetch(env.PAYPAL_API + "/v1/oauth2/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + btoa(env.PAYPAL_CLIENT_ID + ":" + env.PAYPAL_CLIENT_SECRET),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const d = await r.json();
  if (!r.ok) throw new Error("PayPal login failed");
  return d.access_token;
}

async function paypalOrder(env, site, self, lines) {
  const money = (n) => n.toFixed(2);
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const r = await fetch(env.PAYPAL_API + "/v2/checkout/orders", {
    method: "POST",
    headers: { Authorization: "Bearer " + (await paypalToken(env)), "Content-Type": "application/json" },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: "USD",
            value: money(total),
            breakdown: { item_total: { currency_code: "USD", value: money(total) } },
          },
          items: lines.map((l) => ({
            name: l.name.slice(0, 127),
            quantity: String(l.qty),
            unit_amount: { currency_code: "USD", value: money(l.price) },
          })),
        },
      ],
      payment_source: {
        paypal: {
          experience_context: {
            brand_name: "EddysCloset",
            shipping_preference: "GET_FROM_FILE",
            user_action: "PAY_NOW",
            return_url: self + "/paypal/return",
            cancel_url: site + "?order=cancelled",
          },
        },
      },
    }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || "PayPal error");
  const link = (d.links || []).find((l) => l.rel === "payer-action" || l.rel === "approve");
  if (!link) throw new Error("PayPal did not return a checkout link");
  return link.href;
}

async function paypalCapture(env, orderId) {
  const r = await fetch(env.PAYPAL_API + "/v2/checkout/orders/" + encodeURIComponent(orderId) + "/capture", {
    method: "POST",
    headers: { Authorization: "Bearer " + (await paypalToken(env)), "Content-Type": "application/json" },
  });
  return r.ok;
}
