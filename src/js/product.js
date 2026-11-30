import { alertMessage, getLocalStorage, setLocalStorage, getParam } from "./utils.mjs";
import ProductData from "./ProductData.mjs";

const category = getParam("category") || "tents";
const dataSource = new ProductData(category);

function addProductToCart(product) {
  const cart = getLocalStorage("so-cart");
  const cartItems = Array.isArray(cart) ? cart : [];
  cartItems.push(product);
  setLocalStorage("so-cart", cartItems);
  alertMessage(`${product.Name} was added to your cart.`);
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
