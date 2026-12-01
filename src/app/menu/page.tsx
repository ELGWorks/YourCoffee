"use client";

import { Header } from "../../../components/Header";
import { Footer } from "../../../components/Footer";
import { ProductCard } from "../../../components/ProductCard";
import { useState } from "react";
import { CategoryStatus } from "../../../types/category";
import { OrderNavigationBar } from "../../../components/OrderNavigationBar";
import { SummaryBar } from "../../../components/SummaryBar";
import { useCart } from "../context/CartContext";

export default function Order() {
  const [categoryStatus, setCategoryStatus] = useState<CategoryStatus>("food");
  const { items } = useCart();

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="min-h-[calc(100dvh-68px)] flex-1">
        <OrderNavigationBar
          categoryStatus={categoryStatus}
          setCategoryStatus={setCategoryStatus}
        />
        <ProductCard categoryStatus={categoryStatus} />
        {items.length > 0 && <SummaryBar />}
      </main>
      <Footer />
    </div>
  );
}