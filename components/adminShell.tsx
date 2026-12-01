"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { adminLogout, isAdminLoggedIn } from "../src/app/lib/adminAuth";

const TABS = [
  { label: "Orders", href: "/admin/orders" },
  { label: "Edit menu", href: "/admin/menu" },
  { label: "Add product", href: "/admin/add" },
  { label: "Sales", href: "/admin/sales" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  // Not logged in? Back to the login page. Nothing below renders until we know.
  useEffect(() => {
    if (!isAdminLoggedIn()) {
      router.replace("/admin");
      return;
    }
    setReady(true);
  }, [router]);

  function handleLogout() {
    adminLogout();
    router.replace("/admin");
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="min-h-[calc(100dvh-68px)] flex-1">
        {ready && (
          <>
            {/* Admin tabs, same look as the order navigation bar */}
            <div className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-3 border-t border-gray-400 bg-[#724816] px-5 py-3">
              <div className="flex flex-wrap gap-2">
                {TABS.map((tab) => (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={`rounded-xl border border-white px-4 py-2 text-white ${
                      pathname.startsWith(tab.href)
                        ? "bg-white/20"
                        : "opacity-50"
                    }`}
                  >
                    {tab.label}
                  </Link>
                ))}
              </div>
              <div className="flex items-center gap-4">
                {/* Staff place walk-in orders through the normal ordering pages */}
                <Link
                  href="/menu"
                  className="rounded-xl bg-white px-4 py-2 font-semibold text-[#724816] transition-colors hover:bg-[#F0DAAE]"
                >
                  + New walk-in order
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cursor-pointer text-white underline"
                >
                  Log out
                </button>
              </div>
            </div>

            <div className="mx-auto w-full max-w-4xl px-5 py-8">{children}</div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}