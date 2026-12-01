import { CartItem, Size } from "../../../types/cart";

export class Cart {
  private items: CartItem[] = [];

  // Deep-ish copy: new array AND new objects, so outside code can't edit the cart.
  get cartItems(): CartItem[] {
    return this.items.map((item) => ({ ...item }));
  }

  // Food matches by id. Drinks match by id + size.
  private isSame(item: CartItem, id: number, size?: Size): boolean {
    return item.id === id && (item.type === "food" || item.size === size);
  }

  private findEntry(id: number, size?: Size): CartItem | undefined {
    return this.items.find((item) => this.isSame(item, id, size));
  }

  private assertQuantity(quantity: number, min: number): void {
    if (!Number.isInteger(quantity) || quantity < min) {
      throw new Error(
        min === 0
          ? "Quantity must be zero or a positive whole number."
          : "Quantity must be a positive whole number.",
      );
    }
  }

  addToCart(product: CartItem): void {
    this.assertQuantity(product.quantity, 1);

    const size = product.type === "drink" ? product.size : undefined;
    const exist = this.findEntry(product.id, size);

    if (exist) {
      exist.quantity += product.quantity;
    } else {
      this.items.push({ ...product });
    }
  }

  removeFromCart(id: number, size?: Size): void {
    this.items = this.items.filter((item) => !this.isSame(item, id, size));
  }

  updateQuantity(id: number, size: Size | undefined, quantity: number): void {
    this.assertQuantity(quantity, 0);

    if (quantity === 0) {
      this.removeFromCart(id, size);
      return;
    }

    const exist = this.findEntry(id, size);
    if (exist) exist.quantity = quantity;
  }

  clearCart(): void {
    this.items = [];
  }

  getTotal(): number {
    return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  getCount(): number {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  // Used to restore a saved cart.
  load(items: CartItem[]): void {
    this.items = items.map((item) => ({ ...item }));
  }
}