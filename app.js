(function () {
  const SHOP = window.SHOP || {};
  const PRODUCTS = window.PRODUCTS || [];
  const ig = SHOP.instagram || "";
  const igUrl = ig ? "https://www.instagram.com/" + ig + "/" : "#";

  // ---------- small helpers ----------
  const $ = (sel) => document.querySelector(sel);
  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) {
      if (kid === null || kid === undefined || kid === false) continue;
      n.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return n;
  }
  const money = (p) => "$" + (Number.isInteger(p) ? p : Number(p).toFixed(2));
  const hasPrice = (p) => typeof p === "number" && p > 0;
  const fullName = (p) => p.name + (p.color ? " – " + p.color : "");
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (t.hidden = true), 2200);
  }

  // ---------- static text ----------
  $("#tagline").textContent = SHOP.tagline || "";
  $("#aboutText").textContent = SHOP.about || "";
  $("#year").textContent = new Date().getFullYear();
  for (const id of ["#igTop", "#igAbout", "#igFoot"]) {
    const a = $(id);
    a.href = igUrl;
    if (id !== "#igTop") a.textContent = "@" + ig;
  }

  // ---------- product cards ----------
  const selected = {}; // product id -> chosen size/scent
  const qtys = {}; // product id -> quantity picked on the card
  const MAX_QTY = 10;
  const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

  function stepper(get, set, small) {
    const val = el("span", { class: "qty-val", "aria-live": "polite" }, get());
    const upd = (d) => {
      const n = Math.min(MAX_QTY, Math.max(1, get() + d));
      set(n);
      val.textContent = n;
    };
    return el(
      "div",
      { class: "qty" + (small ? " qty-sm" : "") },
      el("button", { class: "qty-btn", "aria-label": "Decrease quantity", onclick: () => upd(-1) }, "−"),
      val,
      el("button", { class: "qty-btn", "aria-label": "Increase quantity", onclick: () => upd(1) }, "+")
    );
  }

  function card(p) {
    const allSoldOut =
      p.soldOut || (p.sizes.length > 0 && p.sizes.every((s) => (p.soldOutSizes || []).includes(s)));
    const label = p.optionLabel || "Size";
    const isScent = p.sizes.some((s) => s.length > 4);

    qtys[p.id] = 1;
    const addBtn = el(
      "button",
      { class: "btn btn-light btn-block", disabled: allSoldOut },
      allSoldOut ? "Sold out" : "Add to cart"
    );
    const buyBtn = !allSoldOut && el("button", { class: "btn btn-ghost btn-block" }, "Buy now");

    let picker;
    if (isScent) {
      picker = el(
        "select",
        { class: "scent", "aria-label": label, onchange: (e) => (selected[p.id] = e.target.value) },
        el("option", { value: "" }, "Choose a " + label.toLowerCase()),
        p.sizes.map((s) => {
          const out = (p.soldOutSizes || []).includes(s);
          return el("option", { value: s, disabled: out }, s + (out ? " (sold out)" : ""));
        })
      );
    } else {
      picker = el(
        "div",
        { class: "sizes", role: "group", "aria-label": label },
        p.sizes.map((s) => {
          const out = (p.soldOutSizes || []).includes(s);
          const b = el(
            "button",
            {
              class: "size",
              disabled: out || allSoldOut,
              title: out ? "Sold out" : undefined,
              onclick: () => {
                selected[p.id] = s;
                picker.querySelectorAll(".size").forEach((x) => x.classList.remove("selected"));
                b.classList.add("selected");
              },
            },
            s
          );
          return b;
        })
      );
    }

    const pick = () => {
      const choice = selected[p.id];
      if (p.sizes.length && !choice) {
        toast("Pick a " + label.toLowerCase() + " first");
        return null;
      }
      return { choice: choice || "" };
    };
    addBtn.addEventListener("click", () => {
      const r = pick();
      if (r) addToCart(p.id, r.choice, qtys[p.id]);
    });
    buyBtn &&
      buyBtn.addEventListener("click", () => {
        const r = pick();
        if (r) checkout(p, r.choice, qtys[p.id]);
      });

    const img = p.images && p.images[0];
    return el(
      "article",
      { class: "card" + (allSoldOut ? " sold" : ""), "data-brand": p.brand },
      el(
        "div",
        { class: "card-img" },
        img && el("img", { src: img, alt: fullName(p), loading: "lazy", class: p.brand === "Colognes" ? "cover" : "" }),
        allSoldOut && el("span", { class: "badge" }, "Sold out")
      ),
      el(
        "div",
        { class: "card-body" },
        el("div", { class: "card-brand" }, p.brand),
        el("h3", { class: "card-name" }, p.name),
        p.color && el("div", { class: "card-color" }, p.color),
        hasPrice(p.price)
          ? el("div", { class: "card-price" }, money(p.price))
          : el("div", { class: "card-price tba" }, "Price coming soon"),
        p.sizes.length > 0 && el("div", { class: "opt-label" }, label),
        p.sizes.length > 0 && picker,
        !allSoldOut && el("div", { class: "opt-label" }, "Quantity"),
        !allSoldOut && stepper(() => qtys[p.id], (n) => (qtys[p.id] = n)),
        el("div", { class: "card-actions stack" }, addBtn, buyBtn)
      )
    );
  }

  function render(filter) {
    const grid = $("#grid");
    grid.replaceChildren(
      ...PRODUCTS.filter((p) => filter === "all" || p.brand === filter).map(card)
    );
  }

  document.querySelectorAll(".chip").forEach((c) =>
    c.addEventListener("click", () => {
      document.querySelectorAll(".chip").forEach((x) => x.classList.remove("active"));
      c.classList.add("active");
      render(c.dataset.filter);
    })
  );
  render("all");

  // ---------- checkout ----------
  // "Buy now" opens a popup with a Stripe button and a PayPal button.
  // Each uses the item's stripeLink / paypalLink from products.js.
  function stripeUrl(p, choice, qty) {
    // Stripe Payment Links accept client_reference_id (letters, numbers, - and _),
    // so the chosen size shows on the payment in Edwin's Stripe dashboard.
    const ref = (p.id + "__" + (choice || "") + "__x" + (qty || 1)).replace(/[^A-Za-z0-9_-]/g, "-").slice(0, 200);
    const url = new URL(p.stripeLink);
    url.searchParams.set("client_reference_id", ref);
    return url.toString();
  }

  function paypalUrl(p) {
    let link = p.paypalLink;
    // paypal.me links can carry the amount: paypal.me/name/60
    if (/paypal\.me\/[^/]+\/?$/i.test(link) && hasPrice(p.price)) link = link.replace(/\/?$/, "/" + p.price);
    return link;
  }

  function payButton(kind, href, label, item) {
    const cls = "btn btn-block pay-" + kind;
    if (SHOP.checkoutUrl) return el("button", { class: cls, onclick: (e) => startCheckout(kind, [item], e.currentTarget) }, label);
    if (href) return el("a", { class: cls, href, target: "_blank", rel: "noopener" }, label);
    return el(
      "button",
      { class: cls, onclick: () => toast("Checkout isn't connected yet. DM @" + ig + " to order.") },
      label
    );
  }

  function lineText(p, choice, qty) {
    return (
      (qty > 1 ? qty + " × " : "") + fullName(p) +
      (choice ? " (" + (p.optionLabel || "Size") + ": " + choice + ")" : "") +
      (hasPrice(p.price) ? " – " + money(p.price * qty) : "")
    );
  }
  function orderText(p, choice, qty) {
    return "Hi! I'd like to order: " + lineText(p, choice, qty);
  }

  function copyBtn(text, label) {
    return el(
      "button",
      {
        class: "btn btn-ghost btn-block",
        onclick: async () => {
          try {
            await navigator.clipboard.writeText(typeof text === "function" ? text() : text);
            toast("Copied");
          } catch {
            toast("Couldn't copy. Try again.");
          }
        },
      },
      label
    );
  }

  function checkout(p, choice, qty) {
    qty = qty || 1;
    const notReady = !SHOP.checkoutUrl && !p.stripeLink && !p.paypalLink;
    const item = { id: p.id, choice: choice || "", qty };
    const parts = [
      el(
        "div",
        { class: "summary" },
        el("strong", {}, fullName(p)),
        choice ? (p.optionLabel || "Size") + ": " + choice : "",
        el("br"),
        "Quantity: " + qty,
        el("br"),
        hasPrice(p.price) ? "Total: " + money(p.price * qty) : "Price: ask Edwin"
      ),
      el(
        "div",
        { class: "stack" },
        payButton("stripe", p.stripeLink && stripeUrl(p, choice, qty), "Pay with card or Apple Pay", item),
        el("div", { class: "or" }, "or"),
        payButton("paypal", p.paypalLink && paypalUrl(p), el("span", { class: "pp" }, el("b", {}, "Pay"), "Pal"), item)
      ),
      el(
        "p",
        { class: "note" },
        notReady
          ? "Online checkout is being set up. For now, DM Edwin on Instagram with your order."
          : SHOP.checkoutUrl
          ? "Secure checkout. You'll add your shipping address there."
          : "Secure checkout. Set the quantity to " + qty + " at checkout if needed, add your shipping address, and Edwin will confirm your order."
      ),
      el(
        "div",
        { class: "stack" },
        ig && el("a", { class: "btn btn-ghost btn-block", href: igUrl, target: "_blank", rel: "noopener" }, "DM @" + ig + " on Instagram"),
        notReady && copyBtn(orderText(p, choice, qty), "Copy order details")
      ),
    ];
    openModal("Complete your order", parts);
  }

  function openModal(title, parts) {
    $("#modalTitle").textContent = title;
    $("#modalBody").replaceChildren(...parts);
    $("#modal").hidden = false;
  }

  // ---------- cart ----------
  // Saved in this browser only, so the cart survives a page refresh.
  const CART_KEY = "eddyscloset-cart";
  let cart = [];
  try {
    cart = (JSON.parse(localStorage.getItem(CART_KEY)) || []).filter(
      (l) => byId[l.id] && !byId[l.id].soldOut && l.qty > 0
    );
  } catch {
    cart = [];
  }
  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {}
    const n = cart.reduce((s, l) => s + l.qty, 0);
    $("#cartCount").textContent = n;
    $("#cartCount").hidden = n === 0;
  }
  function addToCart(id, choice, qty) {
    const line = cart.find((l) => l.id === id && l.choice === choice);
    if (line) line.qty = Math.min(MAX_QTY, line.qty + qty);
    else cart.push({ id, choice, qty });
    saveCart();
    toast("Added to cart");
  }
  const subtotal = () => cart.reduce((s, l) => s + (byId[l.id].price || 0) * l.qty, 0);
  const cartText = () =>
    "Hi! I'd like to order:\n" +
    cart.map((l) => "• " + lineText(byId[l.id], l.choice, l.qty)).join("\n") +
    "\nSubtotal: " + money(subtotal());

  // Sends the items to the checkout helper (checkout-helper/worker.js), which
  // works out the real total and returns a Stripe or PayPal checkout page.
  async function startCheckout(provider, items, btn) {
    if (!SHOP.checkoutUrl) {
      toast("Checkout is being set up. DM @" + ig + " to order for now.");
      return;
    }
    const label = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = "Opening checkout…";
    try {
      const r = await fetch(SHOP.checkoutUrl.replace(/\/$/, "") + "/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, items }),
      });
      const d = await r.json();
      if (!r.ok || !d.url) throw new Error(d.error || "Checkout failed");
      window.location.href = d.url;
    } catch (e) {
      toast(String(e.message || e));
      btn.disabled = false;
      btn.innerHTML = label;
    }
  }
  const cartItems = () => cart.map((l) => ({ id: l.id, choice: l.choice, qty: l.qty }));

  function openCart() {
    if (!cart.length) {
      openModal("Your cart", [
        el("p", { class: "note" }, "Your cart is empty."),
        el("button", { class: "btn btn-light btn-block", onclick: closeModal }, "Keep shopping"),
      ]);
      return;
    }
    const lines = cart.map((l, i) => {
      const p = byId[l.id];
      const price = el("div", { class: "line-price" }, money((p.price || 0) * l.qty));
      return el(
        "div",
        { class: "line" },
        el("img", { src: p.images[0], alt: "" }),
        el(
          "div",
          { class: "line-info" },
          el("strong", {}, p.name),
          el("span", {}, [p.color, l.choice].filter(Boolean).join(" · ")),
          el(
            "div",
            { class: "line-row" },
            stepper(
              () => l.qty,
              (n) => {
                l.qty = n;
                saveCart();
                price.textContent = money((p.price || 0) * n);
                $("#subtotal").textContent = money(subtotal());
              },
              true
            ),
            el(
              "button",
              {
                class: "link-btn",
                onclick: () => {
                  cart.splice(i, 1);
                  saveCart();
                  openCart();
                },
              },
              "Remove"
            )
          )
        ),
        price
      );
    });
    openModal("Your cart", [
      el("div", { class: "lines" }, lines),
      el("div", { class: "subtotal" }, el("span", {}, "Subtotal"), el("strong", { id: "subtotal" }, money(subtotal()))),
      el(
        "div",
        { class: "stack" },
        el("button", { class: "btn btn-block pay-stripe", onclick: (e) => startCheckout("stripe", cartItems(), e.currentTarget) }, "Pay with card or Apple Pay"),
        el("div", { class: "or" }, "or"),
        el("button", { class: "btn btn-block pay-paypal", onclick: (e) => startCheckout("paypal", cartItems(), e.currentTarget) }, el("span", { class: "pp" }, el("b", {}, "Pay"), "Pal"))
      ),
      el(
        "p",
        { class: "note" },
        SHOP.checkoutUrl
          ? "Secure checkout for your whole cart. You'll add your shipping address there."
          : "Online checkout is being set up. For now, copy your order and send it to Edwin on Instagram."
      ),
      el(
        "div",
        { class: "stack" },
        !SHOP.checkoutUrl && copyBtn(cartText, "Copy order"),
        ig && el("a", { class: "btn btn-ghost btn-block", href: igUrl, target: "_blank", rel: "noopener" }, "Send order on Instagram")
      ),
    ]);
  }
  $("#cartBtn").addEventListener("click", openCart);

  // Coming back from Stripe / PayPal checkout.
  const order = new URLSearchParams(location.search).get("order");
  if (order === "success") {
    cart = [];
    openModal("Thank you!", [
      el("p", { class: "note" }, "Your order went through. Edwin will be in touch about delivery. Questions? DM @" + ig + " on Instagram."),
      el("button", { class: "btn btn-light btn-block", onclick: closeModal }, "Keep shopping"),
    ]);
  } else if (order === "failed") {
    toast("The payment didn't go through. Please try again.");
  }
  if (order) history.replaceState(null, "", location.pathname);
  saveCart();

  function closeModal() {
    $("#modalTitle").textContent = "";
    $("#modal").hidden = true;
  }
  $(".modal-close").addEventListener("click", closeModal);
  $("#modal").addEventListener("click", (e) => {
    if (e.target.id === "modal") closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
})();
