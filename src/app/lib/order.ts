import type { CartItem } from "../../../types/cart";

export type PaymentMethod = "gcash" | "cash";

export type Order = {
  number: string; // short number staff call out, for example "012"
  reference: string; // code the customer types in GCash, for example "YC-1201-012"
  customerName: string;
  note: string;
  payment: PaymentMethod;
  items: CartItem[];
  total: number;
  placedAt: string; // ISO date string
};

const LAST_ORDER_KEY = "yourcoffee-last-order";
const COUNTER_KEY = "yourcoffee-order-counter";

function todayKey(): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

// How many orders were confirmed today on this device.
function readCounter(): number {
  try {
    const saved = JSON.parse(localStorage.getItem(COUNTER_KEY) ?? "null");
    if (saved && saved.date === todayKey()) return Number(saved.count) || 0;
  } catch {
    // ignore corrupted storage
  }
  return 0;
}

// DEMO ONLY: the number restarts at 001 each day and only knows about this
// device. With a real backend, the server should reserve the number as soon as
// the checkout page opens, so two devices can never show the same one.

// Shows the next number WITHOUT using it up, so opening and leaving the
// checkout page doesn't skip numbers.
export function peekNextOrderNumber(): string {
  return String(readCounter() + 1).padStart(3, "0");
}

// Called when the customer confirms: marks that number as used.
export function commitOrderNumber(number: string): void {
  const count = Math.max(readCounter(), Number(number) || 0);
  try {
    localStorage.setItem(
      COUNTER_KEY,
      JSON.stringify({ date: todayKey(), count }),
    );
  } catch {
    // ignore storage errors
  }
}

// Includes today's date, so a reference is never confused with the same
// number from another day in the GCash history. Example: YC-1201-012
export function makeReference(number: string): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `YC-${month}${day}-${number}`;
}

// sessionStorage survives a refresh of the done page, but not a closed tab.
export function saveLastOrder(order: Order): void {
  try {
    sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
  } catch {
    // ignore storage errors
  }
}

export function loadLastOrder(): Order | null {
  try {
    const saved = sessionStorage.getItem(LAST_ORDER_KEY);
    return saved ? (JSON.parse(saved) as Order) : null;
  } catch {
    return null;
  }
}