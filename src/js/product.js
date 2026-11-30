import { alertMessage, getLocalStorage, setLocalStorage, getParam } from "./utils.mjs";
import ProductData from "./ProductData.mjs";

const category = getParam("category") || "tents";
const dataSource = new ProductData(category);

function addProductToCart(product) {
  const cart = getLocalStorage("so-cart");
  const cartItems = Array.isArray(cart) ? cart : [];
  cartItems.push(product);
  setLocalStorage("so-cart", cartItems);
  showAddedToCart(product, cartItems.length);
}

function showAddedToCart(product, cartCount) {
  document.querySelector(".add-to-cart-confirmation")?.remove();

  const panel = document.createElement("section");
  panel.className = "add-to-cart-confirmation";
  panel.setAttribute("role", "status");
  panel.setAttribute("aria-live", "polite");
  panel.innerHTML = `
    <div class="confirmation-check" aria-hidden="true">✓</div>
    <div class="confirmation-copy">
      <h3>Added to your cart!</h3>
      <p>${product.NameWithoutBrand ?? product.Name ?? "This item"} is now in your cart.</p>
      <p class="confirmation-count">Items in your cart: <strong>${cartCount}</strong></p>
    </div>
    <div class="confirmation-actions">
      <a class="confirmation-view-cart" href="../cart/index.html">VIEW CART</a>
      <a class="confirmation-continue" href="../index.html">CONTINUE SHOPPING</a>
    </div>
  `;
  document.querySelector(".product-detail").append(panel);
  panel.scrollIntoView({ behavior: "smooth", block: "center" });
}

function imageFor(product) {
  if (product.Image) {
    return product.Image.replace("../images/", `${import.meta.env.BASE_URL}images/`);
  }
  return product.Images?.PrimaryLarge ?? product.Images?.PrimaryMedium ?? "";
}

async function init() {
  const productId = getParam("product");
  const product = await dataSource.findProductById(productId, category);
  if (!product) {
    document.querySelector(".product-detail").innerHTML = "<p>Product not found.</p>";
    return;
  }

  document.getElementById("product-brand").textContent = product.Brand?.Name ?? "";
  document.getElementById("product-name").textContent = product.NameWithoutBrand ?? product.Name ?? "";
  const image = document.getElementById("product-image");
  image.src = imageFor(product);
  image.alt = product.Name ?? product.NameWithoutBrand ?? "Outdoor product";
  document.getElementById("product-price").textContent = `$${product.FinalPrice ?? product.ListPrice ?? ""}`;
  document.getElementById("product-color").textContent = product.Colors?.[0]?.ColorName ?? "";
  document.getElementById("product-description").innerHTML = product.DescriptionHtmlSimple ?? "";
  document.getElementById("addToCart").dataset.id = product.Id;
  document.getElementById("addToCart").addEventListener("click", () => addProductToCart(product));
}

init().catch((error) => {
  console.error("Unable to load product:", error);
  document.querySelector(".product-detail").innerHTML = "<p>Product details could not be loaded. Please try again.</p>";
});
