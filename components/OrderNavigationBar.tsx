"use client";

import type { CategoryStatus } from "../types/category";
import Link from "next/link";
import { usePathname } from "next/navigation";
import FilterButtons from "./FilterButtons";

type OrderNavigationBarProps = {
  categoryStatus: CategoryStatus;
  setCategoryStatus: (category: CategoryStatus) => void;
};

const STEPS = [
  { number: 1, label: "Menu", href: "/menu" },
  { number: 2, label: "Checkout", href: "/checkout" },
  { number: 3, label: "Done", href: "/done" },
];

export function OrderNavigationBar({
  categoryStatus,
  setCategoryStatus,
}: OrderNavigationBarProps) {
  const pathname = usePathname();

  // Which step are we on? Falls back to 1 for unknown paths.
  const currentStep =
    STEPS.find((step) => pathname.startsWith(step.href))?.number ?? 1;

  return (
    <div className="sticky top-0 z-50">
      {/* Progress bar */}
      <div className="grid grid-cols-3 text-center pt-2 pb-4 bg-[#724816] border-t border-gray-400">
        {STEPS.map((step) => (
          <div
            key={step.number}
            className={`flex flex-col ${
              step.number === currentStep ? "" : "opacity-50"
            }`}
          >
            <div className="flex justify-center mb-3">
              <span className="rounded-full w-5 h-5 bg-white flex items-center justify-center">
                {step.number}
              </span>
            </div>
            <div>
              <Link
                href={step.href}
                className="inline-block text-white border border-white p-2 rounded-xl cursor-pointer w-fit"
              >
                {step.label}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Filter buttons stick automatically right below the progress bar */}
      {pathname.startsWith("/menu") && (
        <FilterButtons
          categoryStatus={categoryStatus}
          setCategoryStatus={setCategoryStatus}
        />
      )}
    </div>
  );
}
