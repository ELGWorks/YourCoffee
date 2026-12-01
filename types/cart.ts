import { Product } from "./product";

export type Size = "small" | "medium" | "large";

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