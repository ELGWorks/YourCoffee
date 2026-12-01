"use client";

import { useCallback, useEffect, useState } from "react";
import type { Order } from "./order";

export type OrderStatus = "new" | "preparing" | "ready" | "completed";

export type QueueOrder = Order & {
  id: string;
  status: OrderStatus;
  paid: boolean;
  screenshot?: string; // GCash payment screenshot (a small picture as text)
};

// DEMO "database": the order queue is saved in this browser's localStorage.
// Screens in other tabs of the SAME browser update by themselves. A second
// device can't see it until there's a real backend. When that arrives, only
// this file needs to change.
const KEY = "yourcoffee-orders";

const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  new: "preparing",
  preparing: "ready",
  ready: "completed",
  completed: null,
};

function read(): QueueOrder[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function write(list: QueueOrder[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false; // storage full or blocked
  }
}

function isToday(iso: string): boolean {
  const date = new Date(iso);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

// Finished orders from earlier days are dropped, to keep storage small.
function prune(list: QueueOrder[]): QueueOrder[] {
  return list.filter(
    (order) => order.status !== "completed" || isToday(order.placedAt),
  );
}

// Called by the checkout page. Returns false if it couldn't be saved.
export function addOrder(order: Order, screenshot?: string): boolean {
  const entry: QueueOrder = {
    ...order,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    status: "new",
    paid: false,
    screenshot,
  };

  const queue = prune(read());
  if (write([...queue, entry])) return true;

  // Storage is full: drop finished orders and try once more.
  return write([...queue.filter((o) => o.status !== "completed"), entry]);
}

export function useOrders() {
  const [orders, setOrders] = useState<QueueOrder[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const load = () => setOrders(read());

    load();
    setLoaded(true);

    // Another tab changed the queue: refresh. The timer is a safety net.
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY || event.key === null) load();
    };
    window.addEventListener("storage", onStorage);
    const timer = setInterval(load, 5000);

    return () => {
      window.removeEventListener("storage", onStorage);
      clearInterval(timer);
    };
  }, []);

  // Always starts from what's saved, so two tabs can't overwrite each other.
  const mutate = useCallback((change: (list: QueueOrder[]) => QueueOrder[]) => {
    const next = change(read());
    write(next);
    setOrders(next);
  }, []);

  // New -> Preparing -> Ready -> Completed. Unpaid orders can't be completed.
  const advance = useCallback(
    (id: string) =>
      mutate((list) =>
        list.map((order) => {
          if (order.id !== id) return order;

          const status = NEXT_STATUS[order.status];
          if (!status) return order;
          if (status === "completed" && !order.paid) return order;

          return {
            ...order,
            status,
            // The screenshot isn't needed after the order is done.
            screenshot: status === "completed" ? undefined : order.screenshot,
          };
        }),
      ),
    [mutate],
  );

  const markPaid = useCallback(
    (id: string) =>
      mutate((list) =>
        list.map((order) => (order.id === id ? { ...order, paid: true } : order)),
      ),
    [mutate],
  );

  const cancel = useCallback(
    (id: string) => mutate((list) => list.filter((order) => order.id !== id)),
    [mutate],
  );

  return { orders, loaded, advance, markPaid, cancel };
}