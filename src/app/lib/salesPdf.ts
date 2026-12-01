import type { jsPDF } from "jspdf";
import { formatMoney, type SalesReport } from "./mockSales";

type DocWithTable = jsPDF & { lastAutoTable?: { finalY: number } };

const BROWN: [number, number, number] = [114, 72, 22];

// The PDF's built-in font has no ₱ symbol, so amounts are written as "PHP 1,234.00".
const php = (amount: number) => formatMoney(amount, "PHP ");

export async function downloadSalesPdf(report: SalesReport): Promise<void> {
  // Loaded only when the button is clicked, so it doesn't slow down the page.
  const [{ jsPDF: JsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const doc = new JsPDF() as DocWithTable;

  doc.setFontSize(18);
  doc.text("YourCoffee - Sales Report", 14, 18);
  doc.setFontSize(11);
  doc.text(`Period: ${report.label}`, 14, 26);
  doc.text(`Generated: ${new Date().toLocaleString("en-PH")}`, 14, 32);

  // Draws a heading plus a table below the previous one.
  function addSection(
    title: string,
    head: string[],
    body: string[][],
    rightAlignFrom = 1,
  ) {
    let startY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 12 : 42;
    if (startY > 250) {
      doc.addPage();
      startY = 20;
    }

    doc.setFontSize(13);
    doc.text(title, 14, startY);

    const columnStyles: Record<number, { halign: "right" }> = {};
    for (let i = rightAlignFrom; i < head.length; i++) {
      columnStyles[i] = { halign: "right" };
    }

    autoTable(doc, {
      startY: startY + 3,
      head: [head],
      body,
      headStyles: { fillColor: BROWN },
      columnStyles,
    });
  }

  addSection("Summary", ["Measure", "Value"], [
    ["Total sales", php(report.totalSales)],
    ["Orders", String(report.orderCount)],
    ["Items sold", String(report.itemsSold)],
    ["Average order", php(report.averageOrder)],
  ]);

  addSection(
    "Top products",
    ["Product", "Qty sold", "Sales"],
    report.topProducts.map((p) => [p.name, String(p.quantity), php(p.revenue)]),
  );

  addSection(
    "Sales by category",
    ["Category", "Qty sold", "Sales"],
    report.byCategory.map((c) => [c.category, String(c.quantity), php(c.revenue)]),
  );

  addSection(
    report.seriesTitle,
    ["Period", "Sales"],
    report.series.map((bucket) => [bucket.label, php(bucket.sales)]),
  );

  const date = new Date().toISOString().slice(0, 10);
  doc.save(`yourcoffee-sales-${report.range}-${date}.pdf`);
}