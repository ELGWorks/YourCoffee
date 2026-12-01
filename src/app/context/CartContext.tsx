"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { Cart } from "../lib/cart";
import type { CartItem, Size } from "../../../types/cart";

const STORAGE_KEY = "yourcoffee-cart";

type CartContextValue = {
  items: CartItem[];
  total: number;
  count: number;
  addToCart: (product: CartItem) => void;
  removeFromCart: (id: number, size?: Size) => void;
  updateQuantity: (
    id: number,
    size: Size | undefined,
    quantity: number,
  ) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart] = useState(() => new Cart());
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Restore saved cart once, on the client.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        cart.load(JSON.parse(saved));
        setItems(cart.cartItems);
      }
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, [cart]);

  // Save on every change (but only after the restore finished).
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, hydrated]);

  // After every mutation, publish a fresh snapshot so React re-renders.
  const sync = () => setItems(cart.cartItems);

  const value: CartContextValue = {
    items,
    total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    addToCart: (product) => {
      cart.addToCart(product);
      sync();
    },
    removeFromCart: (id, size) => {
      cart.removeFromCart(id, size);
      sync();
    },
    updateQuantity: (id, size, quantity) => {
      cart.updateQuantity(id, size, quantity);
      sync();
    },
    clearCart: () => {
      cart.clearCart();
      sync();
    },
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
