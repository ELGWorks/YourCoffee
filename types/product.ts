export type Size = "small" | "medium" | "large";

export type Product = {
  id: number;
  name: string;
  type: "food" | "drink";
  price: number;
  image: string;
  // Drinks only: which sizes customers can pick. Missing means all three.
  sizes?: Size[];
};