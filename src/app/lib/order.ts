import type { CartItem } from "../../../types/cart";

export type PaymentMethod = "gcash" | "cash";

export type Order = {
  number: string;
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

// DEMO ONLY: counts orders per day on this device and restarts at 001 each day.
// With a real backend, the server should hand out the number so two devices
// can never produce the same one.
export function nextOrderNumber(): string {
  const today = todayKey();
  let count = 0;

  try {
    const saved = JSON.parse(localStorage.getItem(COUNTER_KEY) ?? "null");
    if (saved && saved.date === today) count = saved.count;
  } catch {
    // ignore corrupted storage
  }

  count += 1;

  try {
    localStorage.setItem(COUNTER_KEY, JSON.stringify({ date: today, count }));
  } catch {
    // ignore storage errors
  }

  return String(count).padStart(3, "0");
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