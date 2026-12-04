"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import Link from "next/link";

import {
  IndianRupee,
  ReceiptText,
  Wallet,
  CalendarDays,
  ChevronDown,
  Check,
  Plus,
  ShoppingCart,
  PackagePlus,
  Users,
  Truck,
  Package,
  PackageX,
  ArrowUpRight,
  History,
  AlertTriangle,
  UserPlus,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const PERIODS = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "This Week", value: "week" },
  { label: "Last Week", value: "last-week" },
  { label: "This Month", value: "month" },
  { label: "Last Month", value: "last-month" },
  { label: "This Year", value: "year" },
  { label: "Last Year", value: "last-year" },
  { label: "All Time", value: "all" },
  { label: "Custom Range", value: "custom" },
];

const LOW_STOCK_LIMIT = 5;

const num = (value) => Number(value) || 0;

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num(value));

const number = (value) =>
  new Intl.NumberFormat("en-IN").format(num(value));

// DATE HELPERS

function dateKey(value = new Date()) {
  if (!value) return "";

  if (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return value;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year").value;
  const month = parts.find((p) => p.type === "month").value;
  const day = parts.find((p) => p.type === "day").value;

  return `${year}-${month}-${day}`;
}

function shiftDate(value, days) {
  const date = new Date(`${value}T00:00:00Z`);

  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
}

function getDateRange(period, customStart, customEnd) {
  const today = dateKey();
  const date = new Date(`${today}T00:00:00Z`);

  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();

  const weekStart = shiftDate(
    today,
    -((date.getUTCDay() + 6) % 7)
  );

  const monthStart = `${year}-${String(month + 1).padStart(
    2,
    "0"
  )}-01`;

  switch (period) {
    case "today":
      return { start: today, end: today };

    case "yesterday": {
      const yesterday = shiftDate(today, -1);

      return {
        start: yesterday,
        end: yesterday,
      };
    }

    case "week":
      return {
        start: weekStart,
        end: today,
      };

    case "last-week":
      return {
        start: shiftDate(weekStart, -7),
        end: shiftDate(weekStart, -1),
      };

    case "month":
      return {
        start: monthStart,
        end: today,
      };

    case "last-month":
      return {
        start: new Date(Date.UTC(year, month - 1, 1))
          .toISOString()
          .slice(0, 10),

        end: shiftDate(monthStart, -1),
      };

    case "year":
      return {
        start: `${year}-01-01`,
        end: today,
      };

    case "last-year":
      return {
        start: `${year - 1}-01-01`,
        end: `${year - 1}-12-31`,
      };

    case "custom":
      return {
        start: customStart,
        end: customEnd,
      };

    default:
      return {
        start: "",
        end: "",
      };
  }
}

function formatDate(value) {
  const key = dateKey(value);

  if (!key) return "";

  return new Date(`${key}T00:00:00Z`).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }
  );
}

// STAT CARD COMPONENT

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  variant = "default",
}) {
  const colors = {
    default: "bg-[#CCFBF1] text-[#0F766E]",
    warning: "bg-[#FEF3C7] text-[#B45309]",
    danger: "bg-[#FEE2E2] text-[#B91C1C]",
    success: "bg-[#DCFCE7] text-[#166534]",
  };

  return (
    <div className="h-full rounded-xl border border-[#E2E8E5] bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-[#64748B] sm:text-sm">
          {title}
        </p>

        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 ${colors[variant]}`}
        >
          <Icon size={19} />
        </div>
      </div>

      <h2 className="mt-3 break-words text-xl font-bold text-[#142D2A] sm:text-2xl">
        {value}
      </h2>

      {description && (
        <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
          {description}
        </p>
      )}
    </div>
  );
}

// CUSTOM PERIOD SELECT

function PeriodSelect({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleOutside(event) {
      if (!ref.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKey(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutside
      );

      document.removeEventListener(
        "keydown",
        handleKey
      );
    };
  }, []);

  return (
    <div ref={ref} className="relative w-full sm:w-48">
      <button
        type="button"
        aria-expanded={open}
        aria-label="Select dashboard date range"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#E2E8E5] bg-white px-4 py-2.5 text-sm font-medium text-[#142D2A] transition-colors hover:border-[#0F766E]"
      >
        <span className="flex items-center gap-2">
          <CalendarDays
            size={17}
            className="text-[#0F766E]"
          />

          {PERIODS.find((p) => p.value === value)?.label}
        </span>

        <ChevronDown
          size={16}
          className={`text-[#64748B] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-[#E2E8E5] bg-white p-1.5 shadow-lg">
          {PERIODS.map((period) => (
            <button
              type="button"
              key={period.value}
              onClick={() => {
                onChange(period.value);
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                value === period.value
                  ? "bg-[#CCFBF1] font-medium text-[#0F766E]"
                  : "text-[#142D2A] hover:bg-[#F5F9F8]"
              }`}
            >
              {period.label}

              {value === period.value && (
                <Check size={16} />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// MAIN DASHBOARD COMPONENT

export default function DashboardClient({ data }) {
  const {
    sales = [],
    purchases = [],
    products = [],
    customers = [],
    suppliers = [],
    payments = [],
  } = data;

  const [period, setPeriod] = useState("today");

  const [customStart, setCustomStart] = useState(
    dateKey()
  );

  const [customEnd, setCustomEnd] = useState(
    dateKey()
  );

  const range = useMemo(
    () => getDateRange(period, customStart, customEnd),
    [period, customStart, customEnd]
  );

  const invalidRange =
    period === "custom" &&
    (!range.start ||
      !range.end ||
      range.start > range.end);

  // PERIOD BASED STATISTICS

  const overview = useMemo(() => {
    function withinRange(value) {
      if (!value || invalidRange) return false;

      const key = dateKey(value);

      if (!key) return false;
      if (range.start && key < range.start) return false;
      if (range.end && key > range.end) return false;

      return true;
    }

    const filteredSales = sales.filter((sale) =>
      withinRange(sale.sale_date)
    );

    const filteredPurchases = purchases.filter(
      (purchase) =>
        withinRange(
          purchase.purchase_date || purchase.created_at
        )
    );

    const filteredPayments = payments.filter(
      (payment) =>
        payment.sale_id &&
        withinRange(payment.payment_date)
    );

    const totalSales = filteredSales.reduce(
      (sum, sale) => sum + num(sale.total_amount),
      0
    );

    const totalPurchases = filteredPurchases.reduce(
      (sum, purchase) =>
        sum + num(purchase.total_amount),
      0
    );

    const totalCollections = filteredPayments.reduce(
      (sum, payment) => sum + num(payment.amount),
      0
    );

    const methods = {};

    filteredPayments.forEach((payment) => {
      const method = String(
        payment.payment_method || "unknown"
      )
        .trim()
        .toLowerCase();

      methods[method] =
        (methods[method] || 0) + num(payment.amount);
    });

    const methodColors = {
      cash: "#0F766E",
      upi: "#5EEAD4",
      card: "#60A5FA",
      other: "#94A3B8",
      unknown: "#CBD5E1",
    };

    const paymentData = Object.entries(methods)
      .filter(([, value]) => value > 0)
      .map(([method, value]) => ({
        name: method.toUpperCase(),
        value,
        color: methodColors[method] || "#94A3B8",
      }));

    return {
      totalSales,
      totalPurchases,
      totalCollections,
      totalBills: filteredSales.length,
      totalPurchaseEntries: filteredPurchases.length,
      paymentData,
    };
  }, [
    sales,
    purchases,
    payments,
    range,
    invalidRange,
  ]);

  // CURRENT BUSINESS STATUS

  const businessStatus = useMemo(() => {
    const customerDues = sales.reduce(
      (sum, sale) =>
        sum +
        Math.max(
          0,
          num(sale.total_amount) - num(sale.paid_amount)
        ),
      0
    );

    const supplierDues = purchases.reduce(
      (sum, purchase) =>
        sum +
        Math.max(
          0,
          num(purchase.total_amount) -
            num(purchase.paid_amount)
        ),
      0
    );

    const pendingCustomers = new Set(
      sales
        .filter(
          (sale) =>
            num(sale.total_amount) >
            num(sale.paid_amount)
        )
        .map((sale) => sale.customer_id)
        .filter(Boolean)
    ).size;

    const pendingSuppliers = new Set(
      purchases
        .filter(
          (purchase) =>
            num(purchase.total_amount) >
            num(purchase.paid_amount)
        )
        .map((purchase) => purchase.supplier_id)
        .filter(Boolean)
    ).size;

    const lowStock = products.filter(
      (product) =>
        num(product.stock_quantity) > 0 &&
        num(product.stock_quantity) <= LOW_STOCK_LIMIT
    );

    const outOfStock = products.filter(
      (product) => num(product.stock_quantity) <= 0
    );

    const stockAlerts = [...outOfStock, ...lowStock]
      .sort(
        (a, b) =>
          num(a.stock_quantity) - num(b.stock_quantity)
      )
      .slice(0, 6);

    return {
      customerDues,
      supplierDues,
      pendingCustomers,
      pendingSuppliers,

      lowStock: lowStock.length,
      outOfStock: outOfStock.length,
      stockAlerts,

      totalProducts: products.length,
      totalCustomers: customers.length,
      totalSuppliers: suppliers.length,

      totalStock: products.reduce(
        (sum, product) =>
          sum + num(product.stock_quantity),
        0
      ),
    };
  }, [sales, purchases, products, customers, suppliers]);

  // SALES CHART

  const salesChart = useMemo(() => {
    if (invalidRange) return [];

    const today = dateKey();

    const chartStart =
      period === "today"
        ? shiftDate(today, -6)
        : range.start ||
          sales
            .filter((sale) => sale.sale_date)
            .map((sale) => dateKey(sale.sale_date))
            .filter(Boolean)
            .sort()[0] ||
          today;

    const chartEnd =
      period === "today"
        ? today
        : range.end || today;

    if (chartStart > chartEnd) return [];

    const duration =
      (new Date(chartEnd) - new Date(chartStart)) /
      86400000;

    const monthly = duration > 45;

    const chartMap = new Map();

    if (monthly) {
      const cursor = new Date(
        `${chartStart}T00:00:00Z`
      );

      cursor.setUTCDate(1);

      while (
        cursor.toISOString().slice(0, 7) <=
        chartEnd.slice(0, 7)
      ) {
        const key = cursor.toISOString().slice(0, 7);

        chartMap.set(key, 0);

        cursor.setUTCMonth(
          cursor.getUTCMonth() + 1
        );
      }
    } else {
      let cursor = chartStart;

      while (cursor <= chartEnd) {
        chartMap.set(cursor, 0);

        cursor = shiftDate(cursor, 1);
      }
    }

    sales.forEach((sale) => {
      if (!sale.sale_date) return;

      const key = dateKey(sale.sale_date);

      if (!key || key < chartStart || key > chartEnd) {
        return;
      }

      const bucket = monthly ? key.slice(0, 7) : key;

      chartMap.set(
        bucket,
        (chartMap.get(bucket) || 0) +
          num(sale.total_amount)
      );
    });

    return Array.from(chartMap.entries()).map(
      ([key, value]) => ({
        date: key,

        label: new Date(
          monthly ? `${key}-01` : key
        ).toLocaleDateString("en-IN", {
          ...(monthly
            ? {
                month: "short",
                year: "2-digit",
              }
            : {
                day: "numeric",
                month: "short",
              }),

          timeZone: "UTC",
        }),

        sales: value,
      })
    );
  }, [sales, range, period, invalidRange]);

  // RECENT ACTIVITY

  const recentActivity = useMemo(() => {
    const activities = [
      ...sales.map((sale) => ({
        id: `sale-${sale.id}`,
        title: "New bill generated",
        description:
          sale.invoice_number || "Sales invoice",
        amount: num(sale.total_amount),
        date: sale.created_at || sale.sale_date,
        icon: ReceiptText,
        type: "sale",
      })),

      ...purchases.map((purchase) => ({
        id: `purchase-${purchase.id}`,
        title: "Stock purchased",
        description:
          purchase.purchase_number || "Purchase entry",
        amount: num(purchase.total_amount),
        date:
          purchase.created_at || purchase.purchase_date,
        icon: ShoppingCart,
        type: "purchase",
      })),

      ...payments
        .filter((payment) => payment.sale_id)
        .map((payment) => ({
          id: `payment-${payment.id}`,
          title: "Customer payment received",

          description: String(
            payment.payment_method || "Payment"
          ).toUpperCase(),

          amount: num(payment.amount),
          date:
            payment.created_at || payment.payment_date,

          icon: Wallet,
          type: "payment",
        })),
    ];

    return activities
      .filter(
        (activity) =>
          activity.date &&
          !Number.isNaN(
            new Date(activity.date).getTime()
          )
      )
      .sort(
        (a, b) => new Date(b.date) - new Date(a.date)
      )
      .slice(0, 6);
  }, [sales, purchases, payments]);

  // QUICK ACTIONS

  const quickActions = [
    {
      title: "Create Bill",
      href: "/bills/create",
      icon: Plus,
      primary: true,
    },
    {
      title: "Add Purchase",
      href: "/purchases",
      icon: ShoppingCart,
    },
    {
      title: "Add Product",
      href: "/inventory",
      icon: PackagePlus,
    },
    {
      title: "Add Customer",
      href: "/customers",
      icon: UserPlus,
    },
  ];

  return (
    <div className="min-w-0 space-y-6 pb-6">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#142D2A]">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-[#64748B]">
            Here's what's happening in your shop.
          </p>
        </div>

        <PeriodSelect
          value={period}
          onChange={setPeriod}
        />
      </div>

      {/* CUSTOM DATE RANGE */}

      {period === "custom" && (
        <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8E5] bg-white p-4 sm:flex-row sm:items-end">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#64748B]">
              From Date
            </label>

            <input
              type="date"
              value={customStart}
              max={customEnd || undefined}
              onChange={(e) =>
                setCustomStart(e.target.value)
              }
              className="w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm text-[#142D2A] outline-none focus:border-[#0F766E]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#64748B]">
              To Date
            </label>

            <input
              type="date"
              value={customEnd}
              min={customStart || undefined}
              onChange={(e) =>
                setCustomEnd(e.target.value)
              }
              className="w-full rounded-lg border border-[#E2E8E5] px-3 py-2 text-sm text-[#142D2A] outline-none focus:border-[#0F766E]"
            />
          </div>

          {invalidRange && (
            <p className="text-sm text-[#B91C1C]">
              Please select a valid date range.
            </p>
          )}
        </div>
      )}

      {/* PERIOD OVERVIEW */}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-[#142D2A]">
          Business Overview
        </h2>

        {!invalidRange && (
          <p className="text-xs text-[#64748B]">
            {range.start && range.end
              ? range.start === range.end
                ? formatDate(range.start)
                : `${formatDate(range.start)} - ${formatDate(
                    range.end
                  )}`
              : "All Time"}
          </p>
        )}
      </div>

      {/* MAIN STATISTICS */}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          title="Total Sales"
          value={money(overview.totalSales)}
          description="Sales in selected period"
          icon={IndianRupee}
        />

        <StatCard
          title="Collections"
          value={money(overview.totalCollections)}
          description="Customer payments received"
          icon={Wallet}
          variant="success"
        />

        <StatCard
          title="Total Bills"
          value={number(overview.totalBills)}
          description="Invoices generated"
          icon={ReceiptText}
        />

        <StatCard
          title="Total Purchases"
          value={money(overview.totalPurchases)}
          description={`${overview.totalPurchaseEntries} purchase entries`}
          icon={ShoppingCart}
        />
      </div>

      {/* QUICK ACTIONS */}

      <div className="rounded-xl border border-[#E2E8E5] bg-white p-4 sm:p-5">
        <h2 className="mb-4 font-semibold text-[#142D2A]">
          Quick Actions
        </h2>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                href={action.href}
                className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-center text-xs font-medium transition-colors sm:text-sm ${
                  action.primary
                    ? "bg-[#0F766E] text-white hover:bg-[#115E59]"
                    : "border border-[#E2E8E5] bg-[#F5F9F8] text-[#0F766E] hover:bg-[#CCFBF1]"
                }`}
              >
                <Icon size={17} />

                {action.title}
              </Link>
            );
          })}
        </div>
      </div>

      {/* CHARTS SECTION */}

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-3">

        {/* SALES OVERVIEW */}

        <div className="min-w-0 rounded-xl border border-[#E2E8E5] bg-white p-4 sm:p-5 xl:col-span-2">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-[#142D2A]">
                Sales Overview
              </h2>

              <p className="mt-1 text-xs text-[#64748B]">
                {period === "today"
                  ? "Sales over the last 7 days"
                  : "Sales in selected period"}
              </p>
            </div>

            <Link
              href="/sales"
              className="flex shrink-0 items-center gap-1 text-xs font-medium text-[#0F766E] hover:text-[#115E59]"
            >
              View Sales

              <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart data={salesChart}>
                <CartesianGrid
                  stroke="#E2E8E5"
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 11,
                    fill: "#64748B",
                  }}
                />

                <YAxis
                  width={58}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 11,
                    fill: "#64748B",
                  }}
                  tickFormatter={(value) =>
                    value >= 1000
                      ? `₹${Number(
                          (value / 1000).toFixed(1)
                        )}k`
                      : `₹${value}`
                  }
                />

                <Tooltip
                  formatter={(value) => [
                    money(value),
                    "Sales",
                  ]}
                  cursor={{
                    fill: "#F5F9F8",
                  }}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #E2E8E5",
                    fontSize: "12px",
                  }}
                />

                <Bar
                  dataKey="sales"
                  fill="#0F766E"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={38}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* PAYMENT SUMMARY */}

        <div className="min-w-0 rounded-xl border border-[#E2E8E5] bg-white p-4 sm:p-5">
          <h2 className="font-semibold text-[#142D2A]">
            Payment Summary
          </h2>

          <p className="mt-1 text-xs text-[#64748B]">
            Collections by payment method
          </p>

          {overview.paymentData.length > 0 ? (
            <>
              <div className="relative h-48">
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <PieChart>
                    <Pie
                      data={overview.paymentData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={76}
                      paddingAngle={
                        overview.paymentData.length > 1
                          ? 3
                          : 0
                      }
                      stroke="none"
                    >
                      {overview.paymentData.map(
                        (entry) => (
                          <Cell
                            key={entry.name}
                            fill={entry.color}
                          />
                        )
                      )}
                    </Pie>

                    <Tooltip
                      formatter={(value) =>
                        money(value)
                      }
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid #E2E8E5",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xs text-[#64748B]">
                    Collected
                  </span>

                  <span className="max-w-24 break-words text-center text-sm font-bold text-[#142D2A]">
                    {money(
                      overview.totalCollections
                    )}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {overview.paymentData.map(
                  (payment) => (
                    <div
                      key={payment.name}
                      className="flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor:
                              payment.color,
                          }}
                        />

                        <span className="text-sm text-[#64748B]">
                          {payment.name}
                        </span>
                      </div>

                      <span className="text-sm font-semibold text-[#142D2A]">
                        {money(payment.value)}
                      </span>
                    </div>
                  )
                )}
              </div>
            </>
          ) : (
            <div className="flex h-64 flex-col items-center justify-center">
              <Wallet
                size={36}
                className="mb-3 text-[#CBD5E1]"
              />

              <p className="text-sm text-[#64748B]">
                No payments received
              </p>

              <p className="mt-1 text-xs text-[#94A3B8]">
                In the selected period
              </p>
            </div>
          )}
        </div>
      </div>

      {/* CURRENT BUSINESS STATUS */}

      <div>
        <h2 className="text-lg font-semibold text-[#142D2A]">
          Current Business Status
        </h2>

        <p className="mt-1 text-xs text-[#64748B]">
          Current outstanding balances and inventory
          status, regardless of the selected period.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Link
          href="/customers"
          className="block transition-opacity hover:opacity-80"
        >
          <StatCard
            title="Customer Dues"
            value={money(
              businessStatus.customerDues
            )}
            description={`${businessStatus.pendingCustomers} customers with dues`}
            icon={Users}
            variant="warning"
          />
        </Link>

        <Link
          href="/suppliers"
          className="block transition-opacity hover:opacity-80"
        >
          <StatCard
            title="Supplier Dues"
            value={money(
              businessStatus.supplierDues
            )}
            description={`${businessStatus.pendingSuppliers} suppliers with dues`}
            icon={Truck}
            variant="warning"
          />
        </Link>

        <Link
          href="/inventory"
          className="block transition-opacity hover:opacity-80"
        >
          <StatCard
            title="Low Stock"
            value={number(
              businessStatus.lowStock
            )}
            description="Products needing restocking"
            icon={Package}
            variant="warning"
          />
        </Link>

        <Link
          href="/inventory"
          className="block transition-opacity hover:opacity-80"
        >
          <StatCard
            title="Out of Stock"
            value={number(
              businessStatus.outOfStock
            )}
            description="Currently unavailable"
            icon={PackageX}
            variant="danger"
          />
        </Link>
      </div>

      {/* INVENTORY ALERTS AND RECENT ACTIVITY */}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

        {/* INVENTORY ALERTS */}

        <div className="rounded-xl border border-[#E2E8E5] bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle
                size={18}
                className="text-[#B45309]"
              />

              <h2 className="font-semibold text-[#142D2A]">
                Inventory Alerts
              </h2>
            </div>

            <Link
              href="/inventory"
              className="shrink-0 text-xs font-medium text-[#0F766E]"
            >
              View Inventory
            </Link>
          </div>

          {businessStatus.stockAlerts.length > 0 ? (
            <div className="divide-y divide-[#E2E8E5]">
              {businessStatus.stockAlerts.map(
                (product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`shrink-0 rounded-lg p-2.5 ${
                          num(
                            product.stock_quantity
                          ) <= 0
                            ? "bg-[#FEE2E2] text-[#B91C1C]"
                            : "bg-[#FEF3C7] text-[#B45309]"
                        }`}
                      >
                        <Package size={19} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#142D2A]">
                          {product.name}
                        </p>

                        <p className="mt-0.5 truncate text-xs text-[#64748B]">
                          {product.product_code}

                          {product.category &&
                            ` · ${product.category}`}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                        num(
                          product.stock_quantity
                        ) <= 0
                          ? "bg-[#FEE2E2] text-[#B91C1C]"
                          : "bg-[#FEF3C7] text-[#B45309]"
                      }`}
                    >
                      {num(
                        product.stock_quantity
                      ) <= 0
                        ? "Out of stock"
                        : `${product.stock_quantity} left`}
                    </span>
                  </div>
                )
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center py-12">
              <div className="mb-3 rounded-full bg-[#DCFCE7] p-3">
                <Check
                  size={25}
                  className="text-[#166534]"
                />
              </div>

              <p className="text-sm font-medium text-[#142D2A]">
                No inventory alerts
              </p>

              <p className="mt-1 text-xs text-[#64748B]">
                No products currently meet the stock
                alert threshold.
              </p>
            </div>
          )}
        </div>

        {/* RECENT ACTIVITY */}

        <div className="rounded-xl border border-[#E2E8E5] bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <History
              size={18}
              className="text-[#0F766E]"
            />

            <h2 className="font-semibold text-[#142D2A]">
              Recent Activity
            </h2>
          </div>

          {recentActivity.length > 0 ? (
            <div className="divide-y divide-[#E2E8E5]">
              {recentActivity.map((activity) => {
                const Icon = activity.icon;

                return (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`shrink-0 rounded-lg p-2.5 ${
                          activity.type === "payment"
                            ? "bg-[#DCFCE7] text-[#166534]"
                            : "bg-[#CCFBF1] text-[#0F766E]"
                        }`}
                      >
                        <Icon size={18} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#142D2A]">
                          {activity.title}
                        </p>

                        <p className="mt-0.5 truncate text-xs text-[#64748B]">
                          {activity.description}
                          {" · "}
                          {formatDate(activity.date)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 text-sm font-semibold ${
                        activity.type === "payment"
                          ? "text-[#166534]"
                          : "text-[#142D2A]"
                      }`}
                    >
                      {activity.type === "payment"
                        ? "+ "
                        : ""}

                      {money(activity.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center py-12">
              <History
                size={32}
                className="mb-3 text-[#CBD5E1]"
              />

              <p className="text-sm text-[#64748B]">
                No recent activity
              </p>
            </div>
          )}
        </div>
      </div>

      {/* SHOP SUMMARY */}

      <div>
        <h2 className="mb-3 font-semibold text-[#142D2A]">
          Shop Summary
        </h2>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <Link href="/inventory">
            <StatCard
              title="Total Products"
              value={number(
                businessStatus.totalProducts
              )}
              description="Registered products"
              icon={Package}
            />
          </Link>

          <Link href="/customers">
            <StatCard
              title="Total Customers"
              value={number(
                businessStatus.totalCustomers
              )}
              description="Registered customers"
              icon={Users}
            />
          </Link>

          <Link href="/suppliers">
            <StatCard
              title="Total Suppliers"
              value={number(
                businessStatus.totalSuppliers
              )}
              description="Registered suppliers"
              icon={Truck}
            />
          </Link>

          <Link href="/inventory">
            <StatCard
              title="Stock Units"
              value={number(
                businessStatus.totalStock
              )}
              description="Total available stock"
              icon={PackagePlus}
            />
          </Link>
        </div>
      </div>
    </div>
  );
}