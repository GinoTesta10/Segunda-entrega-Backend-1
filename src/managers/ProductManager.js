import fs from 'fs/promises';
import path from 'path';

class ProductManager {
  constructor(filePath) {
    this.path = filePath;
    this.products = [];
    this.nextId = 1;
  }

  async initialize() {
    try {
      const data = await fs.readFile(this.path, 'utf-8');
      this.products = JSON.parse(data);
      if (this.products.length > 0) {
        this.nextId = Math.max(...this.products.map(p => p.id)) + 1;
      }
    } catch (error) {
      const dir = path.dirname(this.path);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(this.path, JSON.stringify([]));
      this.products = [];
    }
  }

  async addProduct(productData) {
    const newProduct = {
      id: this.nextId++,
      title: productData.title,
      description: productData.description,
      code: productData.code,
      price: Number(productData.price),
      stock: Number(productData.stock),
      category: productData.category
    };

    this.products.push(newProduct);
    await fs.writeFile(this.path, JSON.stringify(this.products, null, 2));
    return newProduct;
  }

  getProducts() {
    return this.products;
  }

  async deleteProduct(id) {
    const index = this.products.findIndex(p => p.id === Number(id));
    if (index === -1) return false;
    
    this.products.splice(index, 1);
    await fs.writeFile(this.path, JSON.stringify(this.products, null, 2));
    return true;
  }
}

export default ProductManager;
