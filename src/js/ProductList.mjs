import { renderListWithTemplate } from "./utils.mjs";

const categoryNames = {
  tents: "Tents",
  backpacks: "Backpacks",
  "sleeping-bags": "Sleeping Bags",
  hammocks: "Hammocks",
};

function productCardTemplate(product, category) {
  const image = product.Image
    ? product.Image.replace("../images/", `${import.meta.env.BASE_URL}images/`)
    : product.Images?.PrimaryMedium ?? product.Images?.PrimaryLarge ?? "";
  const brand = product.Brand?.Name ?? "";
  const name = product.NameWithoutBrand ?? product.Name ?? "Outdoor product";
  return `<li class="product-card">
    <a href="${import.meta.env.BASE_URL}product_pages/?product=${encodeURIComponent(product.Id)}&category=${encodeURIComponent(category)}">
      <img src="${image}" alt="Image of ${name}" loading="lazy" />
      <h3 class="card__brand">${brand}</h3>
      <h2 class="card__name">${name}</h2>
      <p class="product-card__price">$${product.FinalPrice ?? product.ListPrice ?? ""}</p>
    </a>
  </li>`;
}

export default class ProductList {
  constructor(category, dataSource, listElement) {
    this.category = category;
    this.dataSource = dataSource;
    this.listElement = listElement;
  }

  async init() {
    const heading = document.querySelector(".products h2");
    if (heading) heading.textContent = categoryNames[this.category] ?? "Products";
    try {
      const products = await this.dataSource.getData(this.category);
      if (!products.length) {
        this.listElement.innerHTML = "<li class='empty-category'>Products for this category will be added soon.</li>";
        return;
      }
      const markup = products.map((product) => productCardTemplate(product, this.category)).join("");
      this.listElement.innerHTML = markup;
    } catch (error) {
      console.error("Unable to load products:", error);
      this.listElement.innerHTML = "<li class='empty-category'>Products could not be loaded. Please try again later.</li>";
    }
  }
}
