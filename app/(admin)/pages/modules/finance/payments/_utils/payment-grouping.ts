import type { MonthPaymentGroup, Payment, YearPaymentGroup } from "../_types/payment";

export function getLocalMonthKey(value: Date | string): string {
  const d = value instanceof Date ? value : new Date(value);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  if (!year || !month) return monthKey;
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

export function groupPaymentsByYearAndMonth(
  payments: Payment[],
  currentMonthKey: string,
): YearPaymentGroup[] {
  const currentYear = currentMonthKey.slice(0, 4);
  const yearMap = new Map<string, Map<string, MonthPaymentGroup>>();

  for (const payment of payments) {
    const monthKey = getLocalMonthKey(payment.createdAt);
    const year = monthKey.slice(0, 4);

    let monthMap = yearMap.get(year);
    if (!monthMap) {
      monthMap = new Map();
      yearMap.set(year, monthMap);
    }

    let monthGroup = monthMap.get(monthKey);
    if (!monthGroup) {
      monthGroup = {
        key: monthKey,
        year,
        label: formatMonthLabel(monthKey),
        isCurrent: monthKey === currentMonthKey,
        pendingCount: 0,
        successCount: 0,
        successTotal: 0,
        items: [],
      };
      monthMap.set(monthKey, monthGroup);
    }

    monthGroup.items.push(payment);
    if (payment.status === "PENDING") {
      monthGroup.pendingCount += 1;
    } else if (payment.status === "BERHASIL") {
      monthGroup.successCount += 1;
      monthGroup.successTotal += payment.totalBayar;
    }
  }

  return Array.from(yearMap.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([year, monthMap]) => {
      const months = Array.from(monthMap.values()).sort((a, b) => b.key.localeCompare(a.key));
      return {
        year,
        isCurrent: year === currentYear,
        totalCount: months.reduce((sum, m) => sum + m.items.length, 0),
        pendingCount: months.reduce((sum, m) => sum + m.pendingCount, 0),
        successCount: months.reduce((sum, m) => sum + m.successCount, 0),
        successTotal: months.reduce((sum, m) => sum + m.successTotal, 0),
        months,
      };
    });
}