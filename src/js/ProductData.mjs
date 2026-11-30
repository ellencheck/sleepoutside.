function convertToJson(res) {
  if (res.ok) return res.json();
  throw new Error(`Bad Response: ${res.status}`);
}

export default class ProductData {
  constructor(category) {
    this.category = category;
    this.path = `${import.meta.env.BASE_URL}json/${this.category}.json`;
  }

  async getData() {
    const data = await fetch(this.path).then(convertToJson);
    // Some category files use the API response shape { Result: [...] }.
    return Array.isArray(data) ? data : (data.Result ?? []);
  }

  async findProductById(id) {
    const products = await this.getData();
    return products.find((item) => item.Id === id);
  }
}
