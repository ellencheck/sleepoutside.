import { getLocalStorage, setLocalStorage } from "./utils.mjs";

const productList = document.querySelector(".product-list");
const checkoutLink = document.querySelector(".list-footer");

function renderCartContents() {
  const cartItems = getLocalStorage("so-cart");

  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    productList.innerHTML = '<li class="empty-cart">Your cart is empty.</li>';
    if (checkoutLink) checkoutLink.hidden = true;
    return;
  }

  if (checkoutLink) checkoutLink.hidden = false;
  productList.innerHTML = cartItems.map((item, index) => cartItemTemplate(item, index)).join("");
}

function cartItemTemplate(item, index) {
  const name = item.Name ?? item.NameWithoutBrand ?? "Product";
  const image = item.Image ?? item.Images?.PrimaryMedium ?? item.Images?.PrimaryLarge ?? "";
  const price = item.FinalPrice ?? item.ListPrice ?? "";

  return `<li class="cart-card divider">
    <div class="cart-card__image">
      <img src="${image}" alt="${name}" />
    </div>
    <div class="cart-card__details">
      <h2 class="card__name">${name}</h2>
      <p class="cart-card__color">${item.Colors?.[0]?.ColorName ?? ""}</p>
      <p class="cart-card__quantity">qty: 1</p>
      <p class="cart-card__price">$${price}</p>
    </div>
    <button class="cart-card__remove" type="button" data-remove-index="${index}" aria-label="Remove ${name} from cart">Remove</button>
  </li>`;
}

productList.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove-index]");
  if (!removeButton) return;

  const index = Number(removeButton.dataset.removeIndex);
  const cartItems = getLocalStorage("so-cart");
  if (!Array.isArray(cartItems) || !Number.isInteger(index) || index < 0 || index >= cartItems.length) return;

  cartItems.splice(index, 1);
  setLocalStorage("so-cart", cartItems);
  renderCartContents();
});

renderCartContents();
