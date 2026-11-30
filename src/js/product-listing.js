import ProductData from "./ProductData.mjs";
import ProductList from "./ProductList.mjs";

const params = new URLSearchParams(window.location.search);
const category = params.get("category") || "tents";
const allowed = ["tents", "backpacks", "sleeping-bags", "hammocks"];
const selectedCategory = allowed.includes(category) ? category : "tents";
const list = new ProductList(selectedCategory, new ProductData(selectedCategory), document.querySelector(".product-list"));
list.init();
