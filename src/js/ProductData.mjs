function convertToJson(response) {
  if (!response.ok) throw new Error("Unable to load products");
  return response.json();
}

export default class ProductData {
  constructor(category = "tents") {
    this.category = category;
    this.path = `${import.meta.env.BASE_URL}json/${this.category}.json`;
  }

  async getData(category = this.category) {
    const response = await fetch(`${import.meta.env.BASE_URL}json/${category}.json`);
    const data = await convertToJson(response);
    return Array.isArray(data) ? data : (data.Result ?? []);
  }

  async findProductById(id, category = this.category) {
    const products = await this.getData(category);
    return products.find((item) => item.Id === id);
  }
}
