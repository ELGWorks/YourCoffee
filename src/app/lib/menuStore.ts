"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { products as baseProducts } from "../data/products";
import type { Product } from "../../../types/product";

// DEMO "database", saved in this browser's localStorage:
//  - products the admin added
//  - ids of built-in products the admin deleted
// With a real backend, both become normal database operations.
const CUSTOM_KEY = "yourcoffee-custom-products";
const DELETED_KEY = "yourcoffee-deleted-products";

export type NewProduct = Omit<Product, "id">;

// Shown when the admin adds a product without a picture.
const placeholderSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">' +
  '<rect width="400" height="400" fill="#F0DAAE"/>' +
  '<text x="200" y="240" font-size="140" text-anchor="middle">☕</text></svg>';
export const PLACEHOLDER_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(placeholderSvg)}`;

function readList<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeList(key: string, list: unknown[]): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(list));
    return true;
  } catch {
    return false; // storage full or blocked
  }
}

export function useMenu() {
  const [custom, setCustom] = useState<Product[]>([]);
  const [deletedIds, setDeletedIds] = useState<number[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const load = () => {
      setCustom(readList<Product>(CUSTOM_KEY));
      setDeletedIds(readList<number>(DELETED_KEY));
    };

    load();
    setLoaded(true);

    // Another tab changed the menu: refresh.
    const onStorage = (event: StorageEvent) => {
      if (event.key === CUSTOM_KEY || event.key === DELETED_KEY) load();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Built-in products (minus deleted ones) followed by the admin's own.
  const products = useMemo(
    () => [
      ...baseProducts.filter((product) => !deletedIds.includes(product.id)),
      ...custom,
    ],
    [custom, deletedIds],
  );

  // Returns false if the browser couldn't save (for example, storage is full).
  const addProduct = useCallback((input: NewProduct): boolean => {
    const product: Product = { ...input, id: Date.now() };
    const next = [...readList<Product>(CUSTOM_KEY), product];

    if (!writeList(CUSTOM_KEY, next)) return false;
    setCustom(next);
    return true;
  }, []);

  const deleteProduct = useCallback((id: number) => {
    const currentCustom = readList<Product>(CUSTOM_KEY);

    if (currentCustom.some((product) => product.id === id)) {
      // Added by the admin: remove it for good.
      const next = currentCustom.filter((product) => product.id !== id);
      writeList(CUSTOM_KEY, next);
      setCustom(next);
    } else {
      // Built-in: remember its id so it gets hidden.
      const currentDeleted = readList<number>(DELETED_KEY);
      const next = currentDeleted.includes(id)
        ? currentDeleted
        : [...currentDeleted, id];
      writeList(DELETED_KEY, next);
      setDeletedIds(next);
    }
  }, []);

  return { products, loaded, addProduct, deleteProduct };
}

// Shrinks a chosen picture to at most `maxSize` pixels and returns it as a
// small JPEG data URL, so it fits in localStorage.
export function fileToDataUrl(
  file: File,
  maxSize = 600,
  quality = 0.8,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("That file isn't a valid image."));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not process the image."));
          return;
        }
        ctx.fillStyle = "#ffffff"; // so transparent PNGs don't turn black
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}