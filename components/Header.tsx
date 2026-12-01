"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import BusinessLogo from "../public/logos/business-logo.webp";
import Link from "next/link";
import { isAdminLoggedIn } from "../src/app/lib/adminAuth";
import { useOrders } from "../src/app/lib/ordersStore";

// Only rendered for logged-in staff, so customers never load the queue.
function StaffLink() {
  const { orders } = useOrders();
  const newCount = orders.filter((order) => order.status === "new").length;

  return (
    <Link
      href="/admin/orders"
      className="mr-3 flex items-center gap-2 rounded-xl border border-white px-4 py-2 text-white transition-colors duration-300 hover:bg-white/20"
    >
      Orders
      {newCount > 0 && (
        <span
          aria-label={`${newCount} new orders`}
          className="rounded-full bg-red-500 px-2 text-sm font-bold"
        >
          {newCount}
        </span>
      )}
    </Link>
  );
}

export function Header() {
  //[#724816] - dark brown
  //[#F0DAAE] - light brown

  // null = not checked yet (login is only known in the browser)
  const [isStaff, setIsStaff] = useState<boolean | null>(null);

  useEffect(() => {
    setIsStaff(isAdminLoggedIn());
  }, []);

  return (
    <>
      <header className="flex justify-between items-center bg-[#724816] pt-2 pr-2 pb-2 pl-2">
        <div className="cursor-pointer">
          <Link href="/">
            <Image
              src={BusinessLogo}
              alt="Business Logo Preview"
              className="w-15"
            />
          </Link>
        </div>

        {/* Staff get a shortcut back to the queue from any page. Everyone
            else sees a temporary Admin link, for demos. */}
        {isStaff === true && <StaffLink />}
        {isStaff === false && (
          <Link
            href="/admin"
            className="mr-3 rounded-xl border border-white px-4 py-2 text-white transition-colors duration-300 hover:bg-white/20"
          >
            Admin
          </Link>
        )}
      </header>
    </>
  );
}