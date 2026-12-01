import type { Product, Size } from "./product";

// Size now lives in product.ts. Re-exported so existing imports keep working.
export type { Size };

export type CartItemFood = Product & {
  type: "food";
  quantity: number;
};

export type CartItemDrink = Product & {
  type: "drink";
  size: Size;
  quantity: number;
};

export type CartItem = CartItemFood | CartItemDrink;