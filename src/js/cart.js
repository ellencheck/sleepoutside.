import { getLocalStorage, setLocalStorage } from "./utils.mjs";

const productList = document.querySelector(".product-list");
const checkoutLink = document.querySelector(".list-footer");
const summary = document.querySelector(".cart-order-summary");

const money = (value) => new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
}).format(value);

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function productKey(item) {
  return item.Id ?? item.Name ?? item.NameWithoutBrand ?? JSON.stringify(item);
}

function getGroups(items) {
  const groups = new Map();
  items.forEach((item) => {
    const key = productKey(item);
    if (!groups.has(key)) groups.set(key, { key, item, items: [] });
    groups.get(key).items.push(item);
  });
  return [...groups.values()];
}

function renderCartContents() {
  const cartItems = getLocalStorage("so-cart");
  const items = Array.isArray(cartItems) ? cartItems : [];

  if (items.length === 0) {
    productList.innerHTML = '<li class="empty-cart"><span class="empty-cart-icon">🛒</span><h3>Your cart is empty</h3><p>Looks like you haven’t added anything yet.</p><a href="../index.html">Explore products</a></li>';
    summary.innerHTML = "";
    checkoutLink.hidden = true;
    document.querySelector(".cart-items-heading").hidden = true;
    return;
  }

  checkoutLink.hidden = false;
  document.querySelector(".cart-items-heading").hidden = false;
  const groups = getGroups(items);
  const subtotal = items.reduce((sum, item) => sum + Number(item.FinalPrice ?? item.ListPrice ?? 0), 0);

  productList.innerHTML = groups.map(({ key, item, items: groupItems }) => cartItemTemplate(item, groupItems.length, key)).join("");
  summary.innerHTML = `
    <h3>Order summary</h3>
    <div class="summary-line"><span>Products (${items.length})</span><strong>${money(subtotal)}</strong></div>
    <div class="summary-line"><span>Shipping</span><span class="shipping-note">Calculated at checkout</span></div>
    <div class="summary-total"><span>Subtotal</span><strong>${money(subtotal)}</strong></div>
    <p class="summary-disclaimer">Shipping and taxes are calculated during checkout.</p>
    <a class="summary-checkout" href="../checkout/index.html">Proceed to checkout</a>
    <a class="summary-continue" href="../index.html">Continue shopping</a>
  `;
}

function cartItemTemplate(item, quantity, key) {
  const name = item.Name ?? item.NameWithoutBrand ?? "Product";
  const image = item.Image ?? item.Images?.PrimaryMedium ?? item.Images?.PrimaryLarge ?? "";
  const price = Number(item.FinalPrice ?? item.ListPrice ?? 0);
  const safeKey = encodeURIComponent(String(key));
  return `<li class="cart-card">
    <div class="cart-card__image"><img src="${escapeHTML(image)}" alt="${escapeHTML(name)}" /></div>
    <div class="cart-card__details">
      <h3 class="cart-product-name">${escapeHTML(name)}</h3>
      <p class="cart-product-brand">${escapeHTML(item.Brand?.Name ?? "")}</p>
      <p class="cart-unit-price">${money(price)} <span>each</span></p>
      <button class="cart-card__remove" type="button" data-remove-key="${safeKey}">Remove</button>
    </div>
    <div class="cart-card__quantity">
      <span class="cart-mobile-label">Quantity</span>
      <div class="quantity-control">
        <button type="button" data-quantity-change="-1" data-product-key="${safeKey}" aria-label="Decrease quantity">−</button>
        <span>${quantity}</span>
        <button type="button" data-quantity-change="1" data-product-key="${safeKey}" aria-label="Increase quantity">+</button>
      </div>
    </div>
    <div class="cart-card__line-price"><span class="cart-mobile-label">Total</span><strong>${money(price * quantity)}</strong></div>
  </li>`;
}

productList.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove-key]");
  const quantityButton = event.target.closest("[data-quantity-change]");
  const items = getLocalStorage("so-cart");
  if (!Array.isArray(items)) return;

  if (removeButton) {
    const key = decodeURIComponent(removeButton.dataset.removeKey);
    const remaining = items.filter((item) => String(productKey(item)) !== key);
    setLocalStorage("so-cart", remaining);
    renderCartContents();
    return;
  }

  if (quantityButton) {
    const key = decodeURIComponent(quantityButton.dataset.productKey);
    const group = items.filter((item) => String(productKey(item)) === key);
    if (quantityButton.dataset.quantityChange === "1" && group.length) {
      items.push({ ...group[0] });
    } else if (quantityButton.dataset.quantityChange === "-1" && group.length) {
      const index = items.findIndex((item) => String(productKey(item)) === key);
      items.splice(index, 1);
    }
    setLocalStorage("so-cart", items);
    renderCartContents();
  }
});

renderCartContents();
