"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AdminShell } from "../../../../components/adminShell";
import {
  useOrders,
  type OrderStatus,
  type QueueOrder,
} from "../../lib/ordersStore";

const STATUS_TABS: { value: OrderStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "preparing", label: "Preparing" },
  { value: "ready", label: "Ready" },
  { value: "completed", label: "Completed" },
];

// The big button on each card moves the order to the next step.
const ACTION_LABEL: Record<Exclude<OrderStatus, "completed">, string> = {
  new: "Start preparing",
  preparing: "Mark ready",
  ready: "Complete order",
};

function timeAgo(iso: string, now: number): string {
  const minutes = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min ago`;
}

function OrdersBoard() {
  const { orders, loaded, advance, markPaid, cancel } = useOrders();
  const [tab, setTab] = useState<OrderStatus>("new");
  const [now, setNow] = useState(() => Date.now());
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [cancelId, setCancelId] = useState<string | null>(null);

  // Keeps "5 min ago" fresh.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  if (!loaded) return null;

  const countOf = (status: OrderStatus) =>
    orders.filter((order) => order.status === status).length;

  // Oldest first for the queue, newest first for completed.
  const visible = orders
    .filter((order) => order.status === tab)
    .sort((a, b) =>
      tab === "completed"
        ? b.placedAt.localeCompare(a.placedAt)
        : a.placedAt.localeCompare(b.placedAt),
    );

  function renderCard(order: QueueOrder) {
    const blocked = order.status === "ready" && !order.paid;
    const cancelling = cancelId === order.id;

    return (
      <li
        key={order.id}
        className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-3xl font-bold text-[#724816]">#{order.number}</p>
            <p className="font-semibold">{order.customerName}</p>
          </div>
          <div className="text-right text-sm text-gray-500">
            <p>{timeAgo(order.placedAt, now)}</p>
            <p className="font-mono">{order.reference}</p>
          </div>
        </div>

        {/* Items */}
        <ul className="flex flex-col gap-1 border-t border-gray-100 pt-3 text-sm">
          {order.items.map((item) => (
            <li
              key={`${item.id}-${item.type === "drink" ? item.size : "food"}`}
              className="flex justify-between gap-3"
            >
              <span>
                {item.quantity}x {item.name}
                {item.type === "drink" && ` (${item.size})`}
              </span>
              <span>₱{(item.price * item.quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>

        {order.note && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Note: {order.note}
          </p>
        )}

        {/* Payment */}
        <div className="flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
          <div>
            <p className="font-bold">₱{order.total.toFixed(2)}</p>
            <p className="text-sm">
              {order.payment === "gcash" ? "GCash" : "Cash"} ·{" "}
              {order.paid ? (
                <span className="font-semibold text-green-700">Paid</span>
              ) : (
                <span className="font-semibold text-red-600">Not paid yet</span>
              )}
            </p>
          </div>

          {order.screenshot && (
            <button
              type="button"
              onClick={() => setZoomImage(order.screenshot ?? null)}
              className="cursor-pointer text-center text-xs text-gray-500"
            >
              <Image
                src={order.screenshot}
                alt={`GCash screenshot for order ${order.number}`}
                width={64}
                height={64}
                className="h-16 w-16 rounded-lg border border-gray-200 object-cover"
              />
              Tap to enlarge
            </button>
          )}
          {order.payment === "gcash" && !order.screenshot && order.status !== "completed" && (
            <p className="text-xs text-gray-500">No screenshot</p>
          )}
        </div>

        {/* Actions */}
        {order.status !== "completed" && (
          <div className="flex flex-col gap-2">
            {!order.paid && (
              <button
                type="button"
                onClick={() => markPaid(order.id)}
                className="cursor-pointer rounded-xl border border-green-700 px-4 py-2 font-semibold text-green-700 transition-colors hover:bg-green-700 hover:text-white"
              >
                {order.payment === "gcash" ? "Payment verified" : "Cash received"}
              </button>
            )}

            <button
              type="button"
              disabled={blocked}
              onClick={() => advance(order.id)}
              className="cursor-pointer rounded-xl bg-[#724816] px-4 py-3 text-lg font-bold text-white transition-colors duration-300 hover:bg-[#A8783E] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {ACTION_LABEL[order.status]}
            </button>
            {blocked && (
              <p className="text-center text-sm text-red-600">
                Mark the order as paid before completing it.
              </p>
            )}

            {cancelling ? (
              <div className="flex items-center justify-center gap-2 text-sm">
                <span className="font-semibold text-red-600">
                  Cancel and remove this order?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    cancel(order.id);
                    setCancelId(null);
                  }}
                  className="cursor-pointer rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setCancelId(null)}
                  className="cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  No
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setCancelId(order.id)}
                className="cursor-pointer text-sm text-gray-500 underline"
              >
                Cancel order
              </button>
            )}
          </div>
        )}
      </li>
    );
  }

  return (
    <>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-[#3b2a10]">Orders</h1>
        <p className="text-gray-600">
          New orders show up here by themselves.
        </p>
      </div>

      {/* Status tabs with counts */}
      <div className="mb-5 flex flex-wrap gap-2">
        {STATUS_TABS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setTab(option.value)}
            className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
              tab === option.value
                ? "border-[#724816] bg-[#724816] text-white"
                : "border-gray-300 bg-white text-gray-700 hover:border-[#724816]"
            }`}
          >
            {option.label}
            <span
              className={`rounded-full px-2 text-xs ${
                option.value === "new" && countOf("new") > 0
                  ? "bg-red-500 text-white"
                  : tab === option.value
                    ? "bg-white/25"
                    : "bg-gray-100"
              }`}
            >
              {countOf(option.value)}
            </span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center text-gray-500 shadow-sm">
          No {tab} orders.
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">{visible.map(renderCard)}</ul>
      )}

      {/* Screenshot viewer: click anywhere to close */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 z-[100] flex cursor-pointer items-center justify-center bg-black/80 p-4"
        >
          <Image
            src={zoomImage}
            alt="GCash screenshot"
            width={900}
            height={900}
            className="max-h-full w-auto max-w-full rounded-xl object-contain"
          />
        </div>
      )}
    </>
  );
}

export default function AdminOrdersPage() {
  return (
    <AdminShell>
      <OrdersBoard />
    </AdminShell>
  );
}