"use client";

import { useMemo, useState } from "react";
import { AdminShell } from "../../../../components/adminShell";
import {
  RANGE_LABELS,
  buildReport,
  formatMoney,
  generateMockOrders,
  type SalesRange,
} from "../../lib/mockSales";
import { downloadSalesPdf } from "../../lib/salesPdf";

const RANGES: SalesRange[] = ["today", "week", "month", "year"];

const cardClass = "rounded-2xl bg-white p-5 shadow-sm";

function SalesDashboard() {
  const [range, setRange] = useState<SalesRange>("today");
  const [downloading, setDownloading] = useState(false);

  // Fake orders are made once. Replace with a real fetch when there is a backend.
  const orders = useMemo(() => generateMockOrders(new Date()), []);
  const report = useMemo(
    () => buildReport(orders, range, new Date()),
    [orders, range],
  );

  const maxSales = Math.max(...report.series.map((bucket) => bucket.sales), 1);
  // Skip some labels when there are many bars, so they don't overlap.
  const labelStep = range === "month" ? 3 : range === "today" ? 2 : 1;

  async function handleDownload() {
    setDownloading(true);
    try {
      await downloadSalesPdf(report);
    } catch (error) {
      console.error(error);
      alert("Could not create the PDF. Check that jspdf is installed.");
    } finally {
      setDownloading(false);
    }
  }

  const stats = [
    { label: "Total sales", value: formatMoney(report.totalSales) },
    { label: "Orders", value: String(report.orderCount) },
    { label: "Items sold", value: String(report.itemsSold) },
    { label: "Average order", value: formatMoney(report.averageOrder) },
  ];

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#3b2a10]">Sales</h1>
          <p className="text-sm text-gray-500">
            Sample data for now. {report.label}.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className="cursor-pointer rounded-xl bg-[#724816] px-5 py-2.5 font-bold text-white transition-colors duration-300 hover:bg-[#A8783E] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {downloading ? "Creating PDF..." : "Download PDF"}
        </button>
      </div>

      {/* Period picker */}
      <div className="mb-5 flex flex-wrap gap-2">
        {RANGES.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setRange(option)}
            className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
              range === option
                ? "border-[#724816] bg-[#724816] text-white"
                : "border-gray-300 bg-white text-gray-700 hover:border-[#724816]"
            }`}
          >
            {RANGE_LABELS[option]}
          </button>
        ))}
      </div>

      {/* Numbers */}
      <div className="mb-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className={cardClass}>
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="text-xl font-bold text-[#3b2a10]">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <div className={`${cardClass} mb-5`}>
        <p className="mb-4 font-bold">{report.seriesTitle}</p>
        <div className="flex h-48 items-end gap-1">
          {report.series.map((bucket) => (
            <div
              key={bucket.label}
              title={`${bucket.label}: ${formatMoney(bucket.sales)}`}
              className="flex h-full flex-1 items-end"
            >
              <div
                className="w-full rounded-t bg-[#724816]"
                style={{ height: `${(bucket.sales / maxSales) * 100}%` }}
              />
            </div>
          ))}
        </div>
        <div className="mt-1 flex gap-1">
          {report.series.map((bucket, i) => (
            <span
              key={bucket.label}
              className="flex-1 text-center text-[10px] text-gray-500"
            >
              {i % labelStep === 0 ? bucket.label : ""}
            </span>
          ))}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {/* Top products */}
        <div className={cardClass}>
          <p className="mb-3 font-bold">Top products</p>
          {report.topProducts.length === 0 ? (
            <p className="text-gray-500">No sales yet.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-gray-500">
                  <th className="pb-2 font-semibold">Product</th>
                  <th className="pb-2 text-right font-semibold">Qty</th>
                  <th className="pb-2 text-right font-semibold">Sales</th>
                </tr>
              </thead>
              <tbody>
                {report.topProducts.map((product) => (
                  <tr key={product.name} className="border-t border-gray-100">
                    <td className="py-2 pr-2">{product.name}</td>
                    <td className="py-2 text-right">{product.quantity}</td>
                    <td className="py-2 text-right">
                      {formatMoney(product.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Category split */}
        <div className={cardClass}>
          <p className="mb-3 font-bold">Sales by category</p>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-gray-500">
                <th className="pb-2 font-semibold">Category</th>
                <th className="pb-2 text-right font-semibold">Qty</th>
                <th className="pb-2 text-right font-semibold">Sales</th>
              </tr>
            </thead>
            <tbody>
              {report.byCategory.map((category) => (
                <tr key={category.category} className="border-t border-gray-100">
                  <td className="py-2">{category.category}</td>
                  <td className="py-2 text-right">{category.quantity}</td>
                  <td className="py-2 text-right">
                    {formatMoney(category.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default function AdminSalesPage() {
  return (
    <AdminShell>
      <SalesDashboard />
    </AdminShell>
  );
}