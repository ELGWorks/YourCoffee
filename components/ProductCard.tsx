"use client";

import { useState } from "react";
import Image from "next/image";
import { useCart } from "../src/app/context/CartContext";
import { useAvailability } from "../src/app/lib/availability";
import { useMenu } from "../src/app/lib/menuStore";
import type { CategoryStatus } from "../types/category";
import type { Product, Size } from "../types/product";

type ProductCardProps = {
  categoryStatus: CategoryStatus;
};

const SIZE_OPTIONS: { label: string; value: Size }[] = [
  { label: "S", value: "small" },
  { label: "M", value: "medium" },
  { label: "L", value: "large" },
];

// Sizes a drink offers. Built-in drinks have no list, so they offer all three.
function sizesFor(product: Product): Size[] {
  return product.sizes?.length ? product.sizes : ["small", "medium", "large"];
}

export function ProductCard({ categoryStatus }: ProductCardProps) {
  const { items, addToCart, updateQuantity } = useCart();
  const { isAvailable } = useAvailability();
  const { products, loaded } = useMenu();
  const [selectedSizes, setSelectedSizes] = useState<Record<number, Size>>({});

  // Wait until the saved menu is read, so deleted items don't flash on screen.
  if (!loaded) return null;

  const filteredProducts = products.filter(
    (product) => product.type === categoryStatus,
  );

  function sizeOf(product: Product): Size | undefined {
    return product.type === "drink"
      ? (selectedSizes[product.id] ?? sizesFor(product)[0])
      : undefined;
  }

  function quantityInCart(product: Product): number {
    const size = sizeOf(product);
    const entry = items.find(
      (item) =>
        item.id === product.id && (item.type === "food" || item.size === size),
    );
    return entry?.quantity ?? 0;
  }

  function handleAdd(product: Product) {
    if (product.type === "drink") {
      addToCart({
        ...product,
        type: "drink",
        size: sizeOf(product) ?? "small",
        quantity: 1,
      });
    } else {
      addToCart({ ...product, type: "food", quantity: 1 });
    }
  }

  return (
    <div className="grid justify-center mb-5 gap-5 grid-cols-1 md:grid sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {filteredProducts.map((product) => {
        const qty = quantityInCart(product);
        const size = sizeOf(product);
        const available = isAvailable(product.id);
        const offeredSizes = sizesFor(product);

        return (
          <div
            key={product.id}
            className={`flex gap-5 p-3 rounded-xl h-auto ml-5 mr-5 bg-white ${
              available ? "" : "opacity-60"
            }`}
          >
            <div>
              <div className="h-30 w-30 border border-black rounded-xl overflow-hidden">
                <Image
                  src={product.image}
                  width={50}
                  height={50}
                  alt={product.name}
                  className={`w-full h-full object-cover ${available ? "" : "grayscale"}`}
                />
              </div>
            </div>

            <div className="flex flex-col items-right justify-between gap-3">
              <div>
                <p>{product.name}</p>
                <p>₱{product.price}.00</p>

                {!available && (
                  <p className="text-sm font-semibold text-red-600">
                    Not available
                  </p>
                )}

                {product.type === "drink" && (
                  <div className="flex flex-row gap-5 items-center">
                    {SIZE_OPTIONS.filter((option) =>
                      offeredSizes.includes(option.value),
                    ).map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        disabled={!available}
                        onClick={() =>
                          setSelectedSizes((prev) => ({
                            ...prev,
                            [product.id]: option.value,
                          }))
                        }
                        className={`flex justify-center items-center rounded-full w-6 h-6 cursor-pointer hover:bg-[#724816] hover:text-white disabled:cursor-not-allowed disabled:hover:bg-gray-300 disabled:hover:text-black ${
                          size === option.value
                            ? "bg-[#724816] text-white"
                            : "bg-gray-300 text-black"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-5">
                <button
                  type="button"
                  disabled={qty === 0}
                  onClick={() => updateQuantity(product.id, size, qty - 1)}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-gray-400 bg-white text-black transition-colors duration-150 hover:bg-gray-100 active:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  -
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  disabled={!available}
                  onClick={() => handleAdd(product)}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-gray-400 bg-white text-black transition-colors duration-150 hover:bg-gray-100 active:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}