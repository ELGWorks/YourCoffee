import { products } from "../data/products";
import type { Size } from "../../../types/cart";

export type SalesRange = "today" | "week" | "month" | "year";

export const RANGE_LABELS: Record<SalesRange, string> = {
  today: "Today",
  week: "This week",
  month: "This month",
  year: "This year",
};

export type SaleLine = {
  productId: number;
  name: string;
  type: "food" | "drink";
  size?: Size;
  quantity: number;
  unitPrice: number;
};

export type SaleOrder = {
  id: number;
  date: Date;
  lines: SaleLine[];
  total: number;
};

export type SalesReport = {
  range: SalesRange;
  label: string;
  from: Date;
  to: Date;
  totalSales: number;
  orderCount: number;
  itemsSold: number;
  averageOrder: number;
  topProducts: { name: string; quantity: number; revenue: number }[];
  byCategory: { category: string; quantity: number; revenue: number }[];
  seriesTitle: string;
  series: { label: string; sales: number }[];
};

export function formatMoney(amount: number, symbol = "₱"): string {
  return `${symbol}${amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// ---------- Mock data ----------

// Small seeded random generator: same seed, same numbers every time,
// so the mock data doesn't change on every refresh.
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SIZES: Size[] = ["small", "medium", "large"];

// One year of fake orders, ending now. Replace with a real API call later.
export function generateMockOrders(now: Date): SaleOrder[] {
  const rand = mulberry32(20261201);
  const orders: SaleOrder[] = [];
  let id = 1;

  for (let daysAgo = 364; daysAgo >= 0; daysAgo--) {
    const day = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - daysAgo,
    );
    const weekend = day.getDay() === 0 || day.getDay() === 6;
    // Small shop: about 2 to 4 orders on weekdays, 4 to 6 on weekends.
    // Raise these numbers for a busier shop.
    const fullDayCount = (weekend ? 4 : 2) + Math.floor(rand() * 3);

    // Today is only partly over, so use only the hours that have already
    // passed, with proportionally fewer orders (at least 1 once the shop has
    // opened at 7 AM). Before 7 AM, today has no orders yet.
    const isToday = daysAgo === 0;
    const openHours = isToday
      ? Math.max(0, Math.min(15, now.getHours() + 1 - 7))
      : 15;
    const orderCount = isToday
      ? openHours === 0
        ? 0
        : Math.max(1, Math.round((fullDayCount * openHours) / 15))
      : fullDayCount;

    for (let i = 0; i < orderCount; i++) {
      let date: Date;

      if (isToday) {
        // A random moment between opening (7 AM) and right now,
        // so a fake order can never land in the future.
        const opening = new Date(
          day.getFullYear(),
          day.getMonth(),
          day.getDate(),
          7,
        );
        date = new Date(
          opening.getTime() + rand() * (now.getTime() - opening.getTime()),
        );
      } else {
        date = new Date(
          day.getFullYear(),
          day.getMonth(),
          day.getDate(),
          7 + Math.floor(rand() * 15), // 7 AM to 9 PM
          Math.floor(rand() * 60),
        );
      }
      if (date > now) continue;

      const lines: SaleLine[] = [];
      const lineCount = 1 + Math.floor(rand() * 2); // 1 or 2 different items

      for (let l = 0; l < lineCount; l++) {
        // Squaring the random number makes early menu items sell more.
        const product = products[Math.floor(rand() ** 2 * products.length)];
        lines.push({
          productId: product.id,
          name: product.name,
          type: product.type,
          size:
            product.type === "drink"
              ? SIZES[Math.floor(rand() * SIZES.length)]
              : undefined,
          quantity: rand() < 0.25 ? 2 : 1,
          unitPrice: product.price,
        });
      }

      orders.push({
        id: id++,
        date,
        lines,
        total: lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
      });
    }
  }

  return orders;
}

// ---------- Reports ----------

// Calendar periods: "this week" starts Monday, "this month" on the 1st, etc.
export function rangeStart(range: SalesRange, now: Date): Date {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();

  switch (range) {
    case "today":
      return new Date(y, m, d);
    case "week": {
      const monday = new Date(y, m, d - ((now.getDay() + 6) % 7));
      const firstOfMonth = new Date(y, m, 1);
      // Only count days inside the current month, so "this week" can never
      // be bigger than "this month". (Remove this clamp for a true Mon-Sun week.)
      return monday > firstOfMonth ? monday : firstOfMonth;
    }
    case "month":
      return new Date(y, m, 1);
    case "year":
      return new Date(y, 0, 1);
  }
}

function hourLabel(hour: number): string {
  return `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;
}

// How the chart splits the period into bars.
function seriesConfig(range: SalesRange, now: Date) {
  switch (range) {
    case "today":
      return {
        title: "Sales by hour",
        labels: Array.from({ length: 15 }, (_, i) => hourLabel(7 + i)),
        indexOf: (date: Date) => date.getHours() - 7,
      };
    case "week":
      return {
        title: "Sales by day",
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        indexOf: (date: Date) => (date.getDay() + 6) % 7,
      };
    case "month": {
      const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      return {
        title: "Sales by day",
        labels: Array.from({ length: days }, (_, i) => String(i + 1)),
        indexOf: (date: Date) => date.getDate() - 1,
      };
    }
    case "year":
      return {
        title: "Sales by month",
        labels: [
          "Jan", "Feb", "Mar", "Apr", "May", "Jun",
          "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
        ],
        indexOf: (date: Date) => date.getMonth(),
      };
  }
}

export function buildReport(
  orders: SaleOrder[],
  range: SalesRange,
  now: Date,
): SalesReport {
  const from = rangeStart(range, now);
  const inRange = orders.filter((order) => order.date >= from && order.date <= now);

  const totalSales = inRange.reduce((sum, order) => sum + order.total, 0);
  const itemsSold = inRange.reduce(
    (sum, order) => sum + order.lines.reduce((s, line) => s + line.quantity, 0),
    0,
  );

  // Top products
  const byProduct = new Map<number, { name: string; quantity: number; revenue: number }>();
  const categories = {
    drink: { category: "Drinks", quantity: 0, revenue: 0 },
    food: { category: "Food", quantity: 0, revenue: 0 },
  };

  for (const order of inRange) {
    for (const line of order.lines) {
      const revenue = line.unitPrice * line.quantity;

      const entry = byProduct.get(line.productId) ?? {
        name: line.name,
        quantity: 0,
        revenue: 0,
      };
      entry.quantity += line.quantity;
      entry.revenue += revenue;
      byProduct.set(line.productId, entry);

      categories[line.type].quantity += line.quantity;
      categories[line.type].revenue += revenue;
    }
  }

  const topProducts = [...byProduct.values()]
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10);

  // Chart bars
  const config = seriesConfig(range, now);
  const sales = config.labels.map(() => 0);
  for (const order of inRange) {
    const index = config.indexOf(order.date);
    if (index >= 0 && index < sales.length) sales[index] += order.total;
  }

  return {
    range,
    label: RANGE_LABELS[range],
    from,
    to: now,
    totalSales,
    orderCount: inRange.length,
    itemsSold,
    averageOrder: inRange.length > 0 ? totalSales / inRange.length : 0,
    topProducts,
    byCategory: [categories.drink, categories.food],
    seriesTitle: config.title,
    series: config.labels.map((label, i) => ({ label, sales: sales[i] })),
  };
}