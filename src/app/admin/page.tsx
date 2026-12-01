"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "../../../components/Header";
import { Footer } from "../../../components/Footer";
import { adminLogin, isAdminLoggedIn } from "../lib/adminAuth";

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 placeholder:text-gray-400 transition focus:border-[#724816] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#724816]/30";
const labelClass = "text-sm font-semibold text-gray-700 cursor-pointer";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  // Already logged in? Skip the form.
  useEffect(() => {
    if (isAdminLoggedIn()) router.replace("/admin/menu");
  }, [router]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    const ok = adminLogin(
      String(form.get("username") ?? "").trim(),
      String(form.get("password") ?? ""),
    );

    if (ok) {
      router.push("/admin/menu");
    } else {
      setError("Wrong username or password.");
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="flex flex-1 items-start justify-center px-5 py-10">
        <form
          onSubmit={handleSubmit}
          className="flex w-full max-w-sm flex-col gap-5 rounded-2xl bg-white p-6 shadow-sm"
        >
          <div>
            <p className="text-2xl font-bold text-[#3b2a10]">Admin login</p>
            <p className="text-sm text-gray-500">Staff only.</p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="username" className={labelClass}>
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              required
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className={labelClass}>
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className={inputClass}
            />
          </div>

          {error && (
            <p role="alert" className="text-sm font-semibold text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-[#724816] px-8 py-3 text-lg font-bold text-white transition-colors duration-300 hover:bg-[#A8783E]"
          >
            Log in
          </button>
        </form>
      </main>
      <Footer />
    </div>
  );
}