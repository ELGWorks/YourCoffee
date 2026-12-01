"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "../../../components/Header";
import { Footer } from "../../../components/Footer";
import { OrderNavigationBar } from "../../../components/OrderNavigationBar";
import { loadLastOrder, type Order } from "../lib/order";
import { isAdminLoggedIn } from "../lib/adminAuth";

const cardClass = "w-full rounded-2xl bg-white shadow-sm";

export default function DonePage() {
  const [order, setOrder] = useState<Order | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [isStaff, setIsStaff] = useState(false);

  // sessionStorage only exists in the browser, so read it after mount.
  useEffect(() => {
    setOrder(loadLastOrder());
    setIsStaff(isAdminLoggedIn());
    setLoaded(true);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="min-h-[calc(100dvh-68px)] flex-1">
        <OrderNavigationBar
          categoryStatus="food"
          setCategoryStatus={() => {}}
        />

        <div className="mx-auto mb-10 mt-10 flex w-full max-w-xl flex-col gap-6 px-5">
          {loaded && !order && (
            <div className={`${cardClass} p-8 text-center`}>
              <p className="mb-2 text-2xl font-bold">No recent order</p>
              <p className="text-gray-600">
                Start a new order from the menu.
              </p>
            </div>
          )}

          {order && (
            <>
              {/* Order number */}
              <div className={`${cardClass} p-8 text-center`}>
                <p className="text-3xl font-bold text-[#3b2a10]">
                  Thank you, {order.customerName}! ☕
                </p>

                <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-gray-500">
                  Your order number
                </p>
                <p className="text-6xl font-bold text-[#724816]">
                  #{order.number}
                </p>
                {order.reference && (
                  <p className="mt-2 font-mono text-sm text-gray-500">
                    Reference: {order.reference}
                  </p>
                )}

                <p className="mt-5 text-lg text-gray-700">
                  {order.payment === "cash"
                    ? `Please pay ₱${order.total.toFixed(2)} at the counter, then wait for your number to be called.`
                    : "We're checking your GCash payment and preparing your order. Please wait for your number to be called."}
                </p>

                <p className="mt-3 text-sm text-gray-500">
                  Tip: take a screenshot of this page so you have your number.
                </p>
              </div>

              {/* Order summary */}
              <div className={`${cardClass} p-6`}>
                <p className="mb-3 text-xl font-bold">Order summary</p>

                <ul className="flex flex-col gap-2">
                  {order.items.map((item) => (
                    <li
                      key={`${item.id}-${item.type === "drink" ? item.size : "food"}`}
                      className="flex justify-between gap-4"
                    >
                      <span>
                        {item.quantity}x {item.name}
                        {item.type === "drink" && ` (${item.size})`}
                      </span>
                      <span>₱{(item.price * item.quantity).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex justify-between border-t border-gray-300 pt-4 text-lg font-bold">
                  <span>Total</span>
                  <span>₱{order.total.toFixed(2)}</span>
                </div>

                <div className="mt-4 flex flex-col gap-1 text-sm text-gray-600">
                  <p>
                    Payment: {order.payment === "cash" ? "Cash at counter" : "GCash"}
                  </p>
                  {order.note && <p>Note: {order.note}</p>}
                  <p>
                    Placed at{" "}
                    {new Date(order.placedAt).toLocaleTimeString("en-PH", {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            </>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3">
            {isStaff && (
              <Link
                href="/admin/orders"
                className="rounded-xl border border-[#724816] px-8 py-4 text-xl font-bold text-[#724816] transition-colors duration-300 hover:bg-[#724816] hover:text-white"
              >
                Back to orders
              </Link>
            )}
            <Link
              href="/menu"
              className="rounded-xl bg-[#724816] px-8 py-4 text-xl font-bold text-white transition-colors duration-300 hover:bg-[#A8783E]"
            >
              {isStaff ? "Next walk-in order" : "Order again"}
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}