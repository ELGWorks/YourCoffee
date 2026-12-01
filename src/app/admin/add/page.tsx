"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AdminShell } from "../../../../components/adminShell";
import { PLACEHOLDER_IMAGE, fileToDataUrl, useMenu } from "../../lib/menuStore";
import type { Size } from "../../../../types/product";

type ProductType = "food" | "drink";

const TYPE_OPTIONS: { value: ProductType; label: string }[] = [
  { value: "drink", label: "Drink" },
  { value: "food", label: "Food" },
];

const SIZE_OPTIONS: { value: Size; label: string }[] = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

const ALL_SIZES: Size[] = ["small", "medium", "large"];

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 placeholder:text-gray-400 transition focus:border-[#724816] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#724816]/30";
const labelClass = "text-sm font-semibold text-gray-700";

function pillClass(active: boolean) {
  return `cursor-pointer rounded-lg border px-4 py-2.5 text-center font-semibold transition ${
    active
      ? "border-[#724816] bg-[#724816] text-white"
      : "border-gray-300 bg-gray-50 text-gray-700 hover:border-[#724816]"
  }`;
}

function AddProductForm() {
  const { addProduct } = useMenu();

  const [type, setType] = useState<ProductType>("drink");
  const [sizes, setSizes] = useState<Size[]>(ALL_SIZES);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [fileKey, setFileKey] = useState(0); // changing it clears the file input
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function toggleSize(size: Size) {
    // Rebuilt from ALL_SIZES so the order stays small, medium, large.
    setSizes((prev) =>
      ALL_SIZES.filter((s) => (s === size ? !prev.includes(s) : prev.includes(s))),
    );
  }

  async function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    try {
      setImage(await fileToDataUrl(file));
    } catch (err) {
      setImage("");
      setError(err instanceof Error ? err.message : "Could not load that image.");
    }
  }

  function removeImage() {
    setImage("");
    setFileKey((key) => key + 1);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");

    const trimmedName = name.trim();
    const priceNumber = Number(price);

    if (!trimmedName) {
      setError("Please enter a name.");
      return;
    }
    // The menu shows prices as whole pesos (for example ₱120.00).
    if (!Number.isInteger(priceNumber) || priceNumber < 1) {
      setError("Price must be a whole number of pesos, 1 or more.");
      return;
    }
    if (type === "drink" && sizes.length === 0) {
      setError("Pick at least one size for this drink.");
      return;
    }

    const saved = addProduct({
      name: trimmedName,
      type,
      price: priceNumber,
      image: image || PLACEHOLDER_IMAGE,
      sizes: type === "drink" ? sizes : undefined,
    });

    if (!saved) {
      setError(
        "Could not save. The browser's storage may be full. Try a smaller picture.",
      );
      return;
    }

    setMessage(`Added "${trimmedName}" to the menu.`);
    setName("");
    setPrice("");
    setSizes(ALL_SIZES);
    removeImage();
  }

  return (
    <>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-[#3b2a10]">Add product</h1>
        <p className="text-gray-600">New items appear on the customer menu right away.</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex max-w-xl flex-col gap-5 rounded-2xl bg-white p-6 shadow-sm"
      >
        {/* Type */}
        <div className="flex flex-col gap-1.5">
          <span className={labelClass}>Type</span>
          <div className="grid grid-cols-2 gap-3">
            {TYPE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={type === option.value}
                onClick={() => setType(option.value)}
                className={pillClass(type === option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sizes: drinks only */}
        {type === "drink" && (
          <div className="flex flex-col gap-1.5">
            <span className={labelClass}>Available sizes</span>
            <div className="grid grid-cols-3 gap-3">
              {SIZE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={sizes.includes(option.value)}
                  onClick={() => toggleSize(option.value)}
                  className={pillClass(sizes.includes(option.value))}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <p className="text-sm text-gray-500">
              The price applies to every size you pick.
            </p>
          </div>
        )}

        {/* Name */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="product-name" className={labelClass}>
            Title <span className="text-red-500">*</span>
          </label>
          <input
            id="product-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Iced Hazelnut Latte"
            required
            className={inputClass}
          />
        </div>

        {/* Price */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="product-price" className={labelClass}>
            Price (₱) <span className="text-red-500">*</span>
          </label>
          <input
            id="product-price"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g. 120"
            required
            className={inputClass}
          />
        </div>

        {/* Image */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="product-image" className={labelClass}>
            Picture{" "}
            <span className="font-normal text-gray-400">(optional)</span>
          </label>
          <input
            key={fileKey}
            id="product-image"
            type="file"
            accept="image/*"
            onChange={handleImage}
            className="text-sm file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#724816] file:px-4 file:py-2 file:text-white hover:file:bg-[#A8783E]"
          />

          {image && (
            <div className="mt-2 flex items-center gap-3">
              <Image
                src={image}
                alt="Preview"
                width={96}
                height={96}
                className="h-24 w-24 rounded-xl border border-gray-200 object-cover"
              />
              <button
                type="button"
                onClick={removeImage}
                className="cursor-pointer text-sm text-red-600 underline"
              >
                Remove picture
              </button>
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="text-sm font-semibold text-red-600">
            {error}
          </p>
        )}

        {message && (
          <p role="status" className="text-sm font-semibold text-green-700">
            {message}{" "}
            <Link href="/admin/menu" className="underline">
              See it in Edit menu
            </Link>
          </p>
        )}

        <button
          type="submit"
          className="cursor-pointer self-start rounded-xl bg-[#724816] px-8 py-3 text-lg font-bold text-white transition-colors duration-300 hover:bg-[#A8783E]"
        >
          Add product
        </button>
      </form>
    </>
  );
}

export default function AdminAddProductPage() {
  return (
    <AdminShell>
      <AddProductForm />
    </AdminShell>
  );
}