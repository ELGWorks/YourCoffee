"use client";

import { useState } from "react";
import Image from "next/image";
import { AdminShell } from "../../../../components/adminShell";
import { products } from "../../data/products";
import { useAvailability } from "../../lib/availability";

type Filter = "all" | "food" | "drink";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "drink", label: "Drinks" },
  { value: "food", label: "Food" },
];

function MenuEditor() {
  const { isAvailable, setAvailable } = useAvailability();
  const [filter, setFilter] = useState<Filter>("all");

  const visible = products.filter(
    (product) => filter === "all" || product.type === filter,
  );
  const availableCount = products.filter((product) =>
    isAvailable(product.id),
  ).length;

  return (
    <>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-[#3b2a10]">Edit menu</h1>
        <p className="text-gray-600">
          {availableCount} of {products.length} items available. Customers can&apos;t
          order items marked not available.
        </p>
      </div>

      <div className="mb-5 flex gap-2">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setFilter(option.value)}
            className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
              filter === option.value
                ? "border-[#724816] bg-[#724816] text-white"
                : "border-gray-300 bg-white text-gray-700 hover:border-[#724816]"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-3">
        {visible.map((product) => {
          const available = isAvailable(product.id);

          return (
            <li
              key={product.id}
              className="flex items-center gap-4 rounded-2xl bg-white p-3 shadow-sm"
            >
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-gray-200">
                <Image
                  src={product.image}
                  width={56}
                  height={56}
                  alt={product.name}
                  className={`h-full w-full object-cover ${available ? "" : "opacity-40"}`}
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className={`truncate font-semibold ${available ? "" : "text-gray-400"}`}>
                  {product.name}
                </p>
                <p className="text-sm text-gray-500">
                  {product.type === "drink" ? "Drink" : "Food"} · ₱
                  {product.price.toFixed(2)}
                </p>
              </div>

              <span
                className={`hidden text-sm font-semibold sm:block ${
                  available ? "text-green-700" : "text-red-600"
                }`}
              >
                {available ? "Available" : "Not available"}
              </span>

              <button
                type="button"
                role="switch"
                aria-checked={available}
                aria-label={`${product.name} availability`}
                onClick={() => setAvailable(product.id, !available)}
                className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${
                  available ? "bg-[#724816]" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                    available ? "translate-x-5" : ""
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default function AdminMenuPage() {
  return (
    <AdminShell>
      <MenuEditor />
    </AdminShell>
  );
}