import { renderListWithTemplate } from "./utils.mjs";

function productCardTemplate(product) {
  const rawImage = product.Image ?? product.Images?.PrimaryMedium ?? product.Images?.PrimaryLarge ?? "";
  const imagePath = rawImage.startsWith("http")
    ? rawImage
    : rawImage.replace("../images/", `${import.meta.env.BASE_URL}images/`);
  const brand = product.Brand?.Name ?? "";
  const name = product.NameWithoutBrand ?? product.Name ?? "Product";
  const price = product.FinalPrice ?? product.ListPrice ?? "";

  return `<li class="product-card">
    <a href="${import.meta.env.BASE_URL}product_pages/?product=${encodeURIComponent(product.Id)}">
      <img src="${imagePath}" alt="Image of ${name}" />
      <h3 class="card__brand">${brand}</h3>
      <h2 class="card__name">${name}</h2>
      <p class="product-card__price">${price !== "" ? `$${price}` : ""}</p>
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
    if (heading) heading.textContent = `Top Products: ${this.category.replaceAll("-", " ")}`;

    try {
      const products = await this.dataSource.getData();
      if (!products.length) {
        this.listElement.innerHTML = "<li>No products are available in this category yet.</li>";
        return;
      }
      this.renderList(products);
    } catch (error) {
      console.error("Unable to load products:", error);
      this.listElement.innerHTML = "<li>Products could not be loaded. Please try again later.</li>";
    }
  }

  renderList(products) {
    renderListWithTemplate(productCardTemplate, this.listElement, products, "beforeend", true);
  }
}
