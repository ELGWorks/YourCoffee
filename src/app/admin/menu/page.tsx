"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AdminShell } from "../../../../components/adminShell";
import { useAvailability } from "../../lib/availability";
import { useMenu } from "../../lib/menuStore";

type Filter = "all" | "food" | "drink";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "drink", label: "Drinks" },
  { value: "food", label: "Food" },
];

function MenuEditor() {
  const { products, loaded, deleteProduct } = useMenu();
  const { isAvailable, setAvailable } = useAvailability();
  const [filter, setFilter] = useState<Filter>("all");
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [query, setQuery] = useState("");

  if (!loaded) return null;

  // Matches the Food/Drinks filter AND the search text (ignores capital letters).
  const search = query.trim().toLowerCase();
  const visible = products.filter(
    (product) =>
      (filter === "all" || product.type === filter) &&
      product.name.toLowerCase().includes(search),
  );
  const availableCount = products.filter((product) =>
    isAvailable(product.id),
  ).length;

  return (
    <>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-[#3b2a10]">Edit menu</h1>
        <p className="text-gray-600">
          {availableCount} of {products.length} items available. Customers
          can&apos;t order items marked not available.
        </p>
      </div>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search menu items..."
        aria-label="Search menu items"
        className="mb-4 w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 placeholder:text-gray-400 transition focus:border-[#724816] focus:outline-none focus:ring-2 focus:ring-[#724816]/30"
      />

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

      {visible.length === 0 && (
        <div className="rounded-2xl bg-white p-6 text-center shadow-sm">
          <p className="mb-2 text-gray-600">
            {search ? `No items match "${query.trim()}".` : "Nothing here yet."}
          </p>
          <Link href="/admin/add" className="font-semibold text-[#724816] underline">
            Add a product
          </Link>
        </div>
      )}

      <ul className="flex flex-col gap-3">
        {visible.map((product) => {
          const available = isAvailable(product.id);
          const confirming = confirmingId === product.id;

          return (
            <li
              key={product.id}
              className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-3 shadow-sm"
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

              <div className="min-w-0 flex-1 basis-40">
                <p className={`truncate font-semibold ${available ? "" : "text-gray-400"}`}>
                  {product.name}
                </p>
                <p className="text-sm text-gray-500">
                  {product.type === "drink" ? "Drink" : "Food"} · ₱
                  {product.price.toFixed(2)}
                  {product.type === "drink" &&
                    product.sizes &&
                    ` · ${product.sizes.map((s) => s[0].toUpperCase()).join("/")}`}
                </p>
              </div>

              {confirming ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-red-600">
                    Delete this item?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      deleteProduct(product.id);
                      setConfirmingId(null);
                    }}
                    className="cursor-pointer rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700"
                  >
                    Yes, delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingId(null)}
                    className="cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-4">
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

                  <button
                    type="button"
                    aria-label={`Delete ${product.name}`}
                    onClick={() => setConfirmingId(product.id)}
                    className="cursor-pointer rounded-xl border border-red-300 p-1.5 text-red-500 transition-colors duration-300 hover:border-red-500 hover:bg-red-500 hover:text-white"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 256 256"
                      className="h-5 w-5"
                    >
                      <line
                        x1="216"
                        y1="56"
                        x2="40"
                        y2="56"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="16"
                      />
                      <line
                        x1="88"
                        y1="24"
                        x2="168"
                        y2="24"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="16"
                      />
                      <path
                        d="M200,56V208a8,8,0,0,1-8,8H64a8,8,0,0,1-8-8V56"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="16"
                      />
                    </svg>
                  </button>
                </div>
              )}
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