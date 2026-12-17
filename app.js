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

  function card(p) {
    const allSoldOut =
      p.soldOut || (p.sizes.length > 0 && p.sizes.every((s) => (p.soldOutSizes || []).includes(s)));
    const label = p.optionLabel || "Size";
    const isScent = p.sizes.some((s) => s.length > 4);

    const buyBtn = el(
      "button",
      { class: "btn btn-light btn-block", disabled: allSoldOut },
      allSoldOut ? "Sold out" : "Buy now"
    );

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

    buyBtn.addEventListener("click", () => {
      const choice = selected[p.id];
      if (p.sizes.length && !choice) {
        toast("Pick a " + label.toLowerCase() + " first");
        return;
      }
      checkout(p, choice);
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
        el("div", { class: "card-actions" }, buyBtn)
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
  function stripeUrl(p, choice) {
    // Stripe Payment Links accept client_reference_id (letters, numbers, - and _),
    // so the chosen size shows on the payment in Edwin's Stripe dashboard.
    const ref = (p.id + "__" + (choice || "")).replace(/[^A-Za-z0-9_-]/g, "-").slice(0, 200);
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

  function payButton(kind, href, label) {
    const cls = "btn btn-block pay-" + kind;
    if (href) return el("a", { class: cls, href, target: "_blank", rel: "noopener" }, label);
    return el(
      "button",
      { class: cls, onclick: () => toast("Checkout isn't connected yet. DM @" + ig + " to order.") },
      label
    );
  }

  function orderText(p, choice) {
    return (
      "Hi! I'd like to order: " + fullName(p) +
      (choice ? " (" + (p.optionLabel || "Size") + ": " + choice + ")" : "") +
      (hasPrice(p.price) ? " – " + money(p.price) : "")
    );
  }

  function copyBtn(text, label) {
    return el(
      "button",
      {
        class: "btn btn-ghost btn-block",
        onclick: async () => {
          try {
            await navigator.clipboard.writeText(text);
            toast("Copied");
          } catch {
            toast("Couldn't copy. " + text);
          }
        },
      },
      label
    );
  }

  function checkout(p, choice) {
    const notReady = !p.stripeLink && !p.paypalLink;
    const parts = [
      el(
        "div",
        { class: "summary" },
        el("strong", {}, fullName(p)),
        choice ? (p.optionLabel || "Size") + ": " + choice : "",
        el("br"),
        hasPrice(p.price) ? "Total: " + money(p.price) : "Price: ask Edwin"
      ),
      el(
        "div",
        { class: "stack" },
        payButton("stripe", p.stripeLink && stripeUrl(p, choice), "Pay with card or Apple Pay"),
        el("div", { class: "or" }, "or"),
        payButton("paypal", p.paypalLink && paypalUrl(p), el("span", { class: "pp" }, el("b", {}, "Pay"), "Pal"))
      ),
      el(
        "p",
        { class: "note" },
        notReady
          ? "Online checkout is being set up. For now, DM Edwin on Instagram with your order."
          : "Secure checkout. Add your shipping address at checkout and Edwin will confirm your order."
      ),
      el(
        "div",
        { class: "stack" },
        ig && el("a", { class: "btn btn-ghost btn-block", href: igUrl, target: "_blank", rel: "noopener" }, "DM @" + ig + " on Instagram"),
        notReady && copyBtn(orderText(p, choice), "Copy order details")
      ),
    ];
    $("#modalBody").replaceChildren(...parts);
    $("#modal").hidden = false;
  }

  function closeModal() {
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
