"use client";

import { Header } from "../../../components/Header";
import { Footer } from "../../../components/Footer";
import { useEffect, useState } from "react";
import { CategoryStatus } from "../../../types/category";
import { OrderNavigationBar } from "../../../components/OrderNavigationBar";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "../context/CartContext";
import { useRouter } from "next/navigation";
import {
  commitOrderNumber,
  makeReference,
  peekNextOrderNumber,
  saveLastOrder,
  type Order,
  type PaymentMethod,
} from "../lib/order";
import { addOrder } from "../lib/ordersStore";
import { fileToDataUrl } from "../lib/menuStore";
import { isAdminLoggedIn } from "../lib/adminAuth";

const cardClass = "w-full rounded-2xl bg-white shadow-sm";
const inputClass =
  "w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 placeholder:text-gray-400 transition focus:border-[#724816] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#724816]/30";
const labelClass = "text-sm font-semibold text-gray-700 cursor-pointer";

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string }[] = [
  { value: "gcash", label: "GCash" },
  { value: "cash", label: "Cash at counter" },
];

export default function CheckOutPage() {
  const [categoryStatus, setCategoryStatus] = useState<CategoryStatus>("food");
  const [payment, setPayment] = useState<PaymentMethod>("gcash");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isStaff, setIsStaff] = useState(false);

  const router = useRouter();
  const { items, total, clearCart } = useCart();

  // The number comes from browser storage, so it's read after the page loads.
  // It is only marked as used when the customer confirms the order.
  useEffect(() => {
    setOrderNumber(peekNextOrderNumber());
    setIsStaff(isAdminLoggedIn());
  }, []);

  const reference = orderNumber ? makeReference(orderNumber) : "";

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the customer can still type it.
    }
  }

  async function handleConfirm(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); // stop the browser's default page reload
    if (items.length === 0 || !orderNumber || submitting) return;

    setSubmitting(true);
    setSubmitError("");

    // Read the text fields by their `name` attributes.
    const form = new FormData(e.currentTarget);

    // Turn the GCash screenshot (if any) into a small picture we can save.
    let screenshot: string | undefined;
    const file = form.get("avatar");
    if (payment === "gcash" && file instanceof File && file.size > 0) {
      try {
        screenshot = await fileToDataUrl(file, 900, 0.7);
      } catch {
        setSubmitError("Could not read the screenshot. Try another picture.");
        setSubmitting(false);
        return;
      }
    }

    const order: Order = {
      number: orderNumber,
      reference,
      customerName: String(form.get("customerName") ?? "").trim(),
      note: String(form.get("note") ?? "").trim(),
      payment,
      items,
      total,
      placedAt: new Date().toISOString(),
    };

    // Put the order in the staff queue.
    if (!addOrder(order, screenshot)) {
      setSubmitError(
        "Could not send the order. The browser's storage may be full.",
      );
      setSubmitting(false);
      return;
    }

    // Use the same number the customer saw (and typed into GCash).
    commitOrderNumber(orderNumber);

    // Save for the done page BEFORE clearing the cart.
    saveLastOrder(order);

    router.push("/done");
    clearCart();
  }

  return (
    <>
      {/* Sets screen to take up the whole screen */}
      <div className="flex min-h-dvh flex-col">
        <Header />
        <main className="min-h-[calc(100dvh-68px)] flex-1">
          <OrderNavigationBar
            categoryStatus={categoryStatus}
            setCategoryStatus={setCategoryStatus}
          />

          {/* One column, one width: every card below fills it */}
          <form
            onSubmit={handleConfirm}
            className="mx-auto mt-10 mb-10 flex w-full max-w-xl flex-col gap-6 px-5"
          >
            {/* Order summary */}
            <div className={`${cardClass} overflow-x-auto`}>
              <table className="w-full text-left text-xl">
                <thead>
                  <tr>
                    <th scope="col" className="px-5 py-5">
                      Item
                    </th>
                    <th scope="col" className="px-5 py-5 text-center">
                      Quantity
                    </th>
                    <th scope="col" className="px-5 py-5">
                      Price
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {items.map((item) => (
                    <tr
                      key={`${item.id}-${item.type === "drink" ? item.size : "food"}`}
                    >
                      <td className="px-5 py-5">
                        {item.name}
                        {item.type === "drink" && ` (${item.size})`}
                      </td>
                      <td className="px-5 py-5 text-center">
                        {item.quantity}x
                      </td>
                      <td className="px-5 py-5">
                        {(item.price * item.quantity).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>

                <tfoot>
                  <tr>
                    <td
                      colSpan={2}
                      className="border-t border-t-black px-5 py-5 font-bold"
                    >
                      Total Amount:
                    </td>
                    <td className="border-t border-t-black px-5 py-5 font-bold">
                      {total.toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Reference number */}
            <div
              className={`${cardClass} flex flex-col items-center gap-2 p-6 text-center`}
            >
              <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                Your reference number
              </p>
              <p className="font-mono text-3xl font-bold text-[#724816]">
                {reference || "..."}
              </p>
              <button
                type="button"
                onClick={copyReference}
                disabled={!reference}
                className="cursor-pointer rounded-lg border border-[#724816] px-4 py-1.5 text-sm font-semibold text-[#724816] transition hover:bg-[#724816] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
              {orderNumber && (
                <p className="text-sm text-gray-500">
                  Keep it until you pick up your order. We&apos;ll call number{" "}
                  <b>#{orderNumber}</b>.
                </p>
              )}
            </div>

            {/* Your details */}
            <div className={`${cardClass} flex flex-col gap-5 p-6`}>
              <div>
                <p className="text-xl font-bold text-[#3b2a10]">Your details</p>
                <p className="text-sm text-gray-500">
                  We&apos;ll call your order number when it&apos;s ready.
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="customer-name" className={labelClass}>
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="customer-name"
                  name="customerName"
                  type="text"
                  placeholder="e.g. John"
                  required
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="customer-note" className={labelClass}>
                  Note{" "}
                  <span className="font-normal text-gray-400">(optional)</span>
                </label>
                <input
                  id="customer-note"
                  name="note"
                  type="text"
                  placeholder="e.g. Less sugar, extra spoon"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Payment method */}
            <div className={`${cardClass} flex flex-col gap-3 p-6`}>
              <p className="text-xl font-bold">Payment method</p>
              <div className="grid grid-cols-2 gap-3">
                {PAYMENT_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-center justify-center rounded-lg border px-4 py-3 font-semibold transition ${
                      payment === option.value
                        ? "border-[#724816] bg-[#724816] text-white"
                        : "border-gray-300 bg-gray-50 text-gray-700 hover:border-[#724816]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={option.value}
                      checked={payment === option.value}
                      onChange={() => setPayment(option.value)}
                      className="sr-only"
                    />
                    {option.label}
                  </label>
                ))}
              </div>
              {payment === "cash" && (
                <p className="text-sm text-gray-500">
                  You&apos;ll pay at the counter after you confirm.
                </p>
              )}
            </div>

            {/* GCash steps: only shown when paying by GCash */}
            {payment === "gcash" && (
              <>
                <div className={`${cardClass} flex flex-col gap-3 p-6`}>
                  <p className="text-xl font-bold">Pay via Gcash</p>
                  <ol className="list-decimal space-y-1 pl-5 text-gray-700">
                    <li>
                      Scan the QR code below and pay{" "}
                      <b>₱{total.toFixed(2)}</b>.
                    </li>
                    <li>
                      In the GCash <b>message</b> field, type your reference
                      number: <b className="font-mono">{reference}</b>
                    </li>
                    <li>
                      Take a screenshot of your payment and upload it below.
                    </li>
                  </ol>
                  <Image
                    src="/images/gcash_sample_image.webp"
                    alt="Gcash Preview Image"
                    height={700}
                    width={700}
                    className="h-auto w-full rounded-xl"
                  />
                </div>

                <div className={`${cardClass} flex flex-col gap-3 p-6`}>
                  <p className="text-xl font-bold">Upload screenshot here</p>
                  <input
                    type="file"
                    id="avatar"
                    name="avatar"
                    accept="image/png, image/jpeg"
                    required={!isStaff}
                    className="text-sm file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#724816] file:px-4 file:py-2 file:text-white hover:file:bg-[#A8783E]"
                  />
                  {isStaff && (
                    <p className="text-sm text-gray-500">
                      Staff: the screenshot is optional for walk-in orders.
                    </p>
                  )}
                </div>
              </>
            )}

            {submitError && (
              <p
                role="alert"
                className="text-center text-sm font-semibold text-red-600"
              >
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={items.length === 0 || !orderNumber || submitting}
              className="cursor-pointer self-center rounded-xl bg-[#724816] px-8 py-4 text-xl font-bold text-white transition-colors duration-300 ease-in-out hover:bg-[#A8783E] disabled:cursor-not-allowed disabled:opacity-40 lg:px-16"
            >
              {submitting ? "Placing order..." : "Confirm"}
            </button>

            <Link
              href="/menu"
              className="flex items-center justify-center gap-2"
            >
              <Image
                src="/icons/arrow-left.svg"
                alt="Back Icon Preview"
                width={25}
                height={25}
              />
              Edit items
            </Link>
          </form>
        </main>
        <Footer />
      </div>
    </>
  );
}