"use client";

import { useState, useMemo, useEffect, useRef } from "react";

import {
  IndianRupee,
  ShoppingBag,
  ReceiptText,
  TrendingUp,
  Search,
  CalendarDays,
  ChevronDown,
  Check,
  SlidersHorizontal,
  Package,
  ChartPie,
  ChartNoAxesColumnIncreasing,
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const COLORS = {
  primary: "#0F766E",
  mint: "#5EEAD4",
  amber: "#F59E0B",
  grey: "#94A3B8",
  border: "#E2E8E5",
};

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

const number = (value) => Number(value || 0);

const dateOptions = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "This Week", value: "week" },
  { label: "This Month", value: "month" },
  { label: "All Time", value: "all" },
  { label: "Custom Range", value: "custom" },
];

const sortOptions = [
  { label: "Highest Selling", value: "highest" },
  { label: "Lowest Selling", value: "lowest" },
  { label: "Highest Revenue", value: "revenue" },
  { label: "Lowest Revenue", value: "low-revenue" },
  { label: "No Sales", value: "no-sales" },
  { label: "Product Name (A-Z)", value: "name" },
];

// DATE HELPERS

function dateKey(value) {
  if (!value) return "";

  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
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

  const get = (type) => parts.find((part) => part.type === type)?.value;

  return `${get("year")}-${get("month")}-${get("day")}`;
}

function shiftDate(value, days) {
  const date = new Date(`${value}T00:00:00Z`);

  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
}

function getDateRange(period, customStart, customEnd) {
  const today = dateKey(new Date());

  switch (period) {
    case "today":
      return { start: today, end: today };

    case "yesterday": {
      const yesterday = shiftDate(today, -1);
      return { start: yesterday, end: yesterday };
    }

    case "week": {
      const date = new Date(`${today}T00:00:00Z`);
      const day = date.getUTCDay();
      const difference = day === 0 ? 6 : day - 1;

      return {
        start: shiftDate(today, -difference),
        end: today,
      };
    }

    case "month":
      return {
        start: `${today.slice(0, 7)}-01`,
        end: today,
      };

    case "custom":
      return {
        start: customStart,
        end: customEnd,
      };

    default:
      return { start: "", end: "" };
  }
}

// CUSTOM SELECT COMPONENT

function CustomSelect({
  options,
  value,
  onChange,
  icon: Icon,
  className = "",
  label = "Select option",
}) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selected = options.find((option) => option.value === value);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <div
      ref={dropdownRef}
      className={`relative ${className}`}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-[#E2E8E5] bg-white px-3.5 py-2.5 text-sm text-[#142D2A] transition hover:border-[#0F766E]"
      >
        <span className="flex items-center gap-2">
          {Icon && <Icon size={17} className="text-[#0F766E]" />}

          <span className="whitespace-nowrap">
            {selected?.label || "Select"}
          </span>
        </span>

        <ChevronDown
          size={16}
          className={`shrink-0 text-[#64748B] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 max-h-64 w-full min-w-44 overflow-y-auto rounded-xl border border-[#E2E8E5] bg-white p-1.5 shadow-lg">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                value === option.value
                  ? "bg-[#CCFBF1] font-medium text-[#0F766E]"
                  : "text-[#142D2A] hover:bg-[#F5F9F8]"
              }`}
            >
              {option.label}

              {value === option.value && <Check size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// STATISTICS CARD

function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-[#E2E8E5] bg-white p-4 sm:p-5">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
        <Icon size={21} />
      </div>

      <p className="mt-4 text-xs font-medium text-[#64748B] sm:text-sm">
        {label}
      </p>

      <h2 className="mt-1 break-words text-xl font-bold text-[#142D2A] sm:text-2xl">
        {value}
      </h2>
    </div>
  );
}

// MAIN COMPONENT

export default function SalesClient({ products = [], sales = [] }) {
  const [period, setPeriod] = useState("month");

  const [customStart, setCustomStart] = useState(
    `${dateKey(new Date()).slice(0, 7)}-01`,
  );

  const [customEnd, setCustomEnd] = useState(dateKey(new Date()));

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("highest");
  const [chartMode, setChartMode] = useState("quantity");

  const invalidRange =
    period === "custom" &&
    (!customStart || !customEnd || customStart > customEnd);

  // FILTER SALES BY DATE

  const filteredSales = useMemo(() => {
    if (invalidRange) return [];

    const { start, end } = getDateRange(period, customStart, customEnd);

    return sales.filter((sale) => {
      const date = dateKey(sale.sale_date);

      if (!date) return false;
      if (start && date < start) return false;
      if (end && date > end) return false;

      return true;
    });
  }, [sales, period, customStart, customEnd, invalidRange]);

  // CALCULATE ALL ANALYTICS

  const analytics = useMemo(() => {
    let totalSales = 0;
    let totalItems = 0;
    let cash = 0;
    let upi = 0;
    let pending = 0;
    let otherPayments = 0;
    let unclassifiedPayments = 0;

    const productMap = new Map();

    products.forEach((product) => {
      productMap.set(product.id, {
        id: product.id,
        product_code: product.product_code,
        name: product.name,
        category: product.category || "Uncategorized",
        stock: number(product.stock_quantity),
        quantity: 0,
        revenue: 0,
      });
    });

    filteredSales.forEach((sale) => {
      const total = number(sale.total_amount);
      const paid = number(sale.paid_amount);
      const items = sale.sale_items || [];

      totalSales += total;

      pending += Math.max(0, total - paid);

      // PAYMENT BREAKDOWN

      const paymentRecords = sale.payments || [];

      let recordedPayments = 0;

      function addPayment(amount, method) {
        const normalized = String(method || "")
          .trim()
          .toLowerCase();

        if (normalized === "cash") {
          cash += amount;
        } else if (normalized === "upi") {
          upi += amount;
        } else if (normalized === "mixed" || !normalized) {
          unclassifiedPayments += amount;
        } else {
          otherPayments += amount;
        }
      }

      paymentRecords.forEach((payment) => {
        const amount = number(payment.amount);

        recordedPayments += amount;

        addPayment(amount, payment.payment_method);
      });

      // Fallback for older bills without complete
      // payment transaction records.

      const remainingPaid = Math.max(0, paid - recordedPayments);

      if (remainingPaid > 0) {
        addPayment(
          remainingPaid,
          paymentRecords.length === 0 ? sale.payment_method : null,
        );
      }

      // PRODUCT-WISE SALES

      const grossTotal = items.reduce(
        (sum, item) => sum + number(item.quantity) * number(item.selling_price),
        0,
      );

      // Allocate bill-level discounts proportionally
      // across the purchased products.

      const revenueRatio = grossTotal > 0 ? total / grossTotal : 0;

      items.forEach((item) => {
        const quantity = number(item.quantity);

        const revenue = quantity * number(item.selling_price) * revenueRatio;

        totalItems += quantity;

        if (!productMap.has(item.product_id)) {
          productMap.set(item.product_id, {
            id: item.product_id,
            product_code: "-",
            name: "Unavailable Product",
            category: "Uncategorized",
            stock: null,
            quantity: 0,
            revenue: 0,
          });
        }

        const product = productMap.get(item.product_id);

        product.quantity += quantity;
        product.revenue += revenue;
      });
    });

    const productSales = Array.from(productMap.values()).map((product) => ({
      ...product,
      revenue: Math.round(product.revenue * 100) / 100,
    }));

    // CATEGORY-WISE SALES

    const categoryMap = new Map();

    productSales.forEach((product) => {
      if (!categoryMap.has(product.category)) {
        categoryMap.set(product.category, {
          name: product.category,
          quantity: 0,
          revenue: 0,
        });
      }

      const current = categoryMap.get(product.category);

      current.quantity += product.quantity;
      current.revenue += product.revenue;
    });

    const categorySales = Array.from(categoryMap.values()).filter(
      (item) => item.quantity > 0,
    );

    const paymentData = [
      {
        name: "Cash",
        value: cash,
        color: COLORS.primary,
      },
      {
        name: "UPI",
        value: upi,
        color: COLORS.mint,
      },
      {
        name: "Pending",
        value: pending,
        color: COLORS.amber,
      },
    ];

    if (otherPayments > 0) {
      paymentData.push({
        name: "Other",
        value: otherPayments,
        color: "#64748B",
      });
    }

    if (unclassifiedPayments > 0) {
      paymentData.push({
        name: "Unclassified",
        value: unclassifiedPayments,
        color: "#CBD5E1",
      });
    }

    const totalReceived = filteredSales.reduce(
      (sum, sale) => sum + number(sale.paid_amount),
      0,
    );

    const collectionRate =
      totalSales > 0 ? Math.min(100, (totalReceived / totalSales) * 100) : 0;

    return {
      totalSales,
      totalItems,
      totalBills: filteredSales.length,

      averageBill:
        filteredSales.length > 0 ? totalSales / filteredSales.length : 0,

      productSales,
      categorySales,
      paymentData,
      totalReceived,
      collectionRate,
    };
  }, [products, filteredSales]);

  // CATEGORY OPTIONS

const categoryOptions = useMemo(() => {
  const categories = [
    ...new Set(
      analytics.productSales
        .map((product) => product.category)
        .filter(Boolean)
    ),
  ].sort();

  return [
    { label: "All Categories", value: "all" },
    ...categories.map((category) => ({
      label: category,
      value: category,
    })),
  ];
}, [analytics.productSales]);

  // SEARCH, CATEGORY FILTER AND SORTING

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    let result = analytics.productSales.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(query) ||
        String(product.product_code || "")
          .toLowerCase()
          .includes(query) ||
        product.category.toLowerCase().includes(query);

      const matchesCategory =
        category === "all" || product.category === category;

      return matchesSearch && matchesCategory;
    });

    if (sort === "no-sales") {
      result = result.filter((product) => product.quantity === 0);
    }

    return [...result].sort((a, b) => {
      switch (sort) {
        case "lowest":
          return a.quantity - b.quantity;

        case "revenue":
          return b.revenue - a.revenue;

        case "low-revenue":
          return a.revenue - b.revenue;

        case "name":
          return a.name.localeCompare(b.name);

        default:
          return b.quantity - a.quantity;
      }
    });
  }, [analytics.productSales, search, category, sort]);

  const chartData = useMemo(
    () =>
      [...analytics.categorySales].sort((a, b) => b[chartMode] - a[chartMode]),
    [analytics.categorySales, chartMode],
  );

  const activePaymentData = analytics.paymentData.filter(
    (item) => item.value > 0,
  );

  const paymentTotal = analytics.paymentData.reduce(
    (sum, item) => sum + item.value,
    0,
  );

  // PRODUCT PERFORMANCE STATUS

  const highestQuantity = Math.max(
    0,
    ...analytics.productSales.map((product) => product.quantity),
  );

  function getPerformance(product) {
    if (product.quantity === 0) {
      return {
        label: "No Sales",
        style: "bg-[#F1F5F9] text-[#64748B]",
      };
    }

    if (highestQuantity > 0 && product.quantity >= highestQuantity * 0.75) {
      return {
        label: "Best Seller",
        style: "bg-[#DCFCE7] text-[#166534]",
      };
    }

    if (product.stock > 0 && product.quantity <= highestQuantity * 0.2) {
      return {
        label: "Slow Moving",
        style: "bg-[#FEF3C7] text-[#B45309]",
      };
    }

    return {
      label: "Good",
      style: "bg-[#CCFBF1] text-[#0F766E]",
    };
  }

  const tableTotals = filteredProducts.reduce(
    (result, product) => ({
      quantity: result.quantity + product.quantity,
      revenue: result.revenue + product.revenue,
    }),
    { quantity: 0, revenue: 0 },
  );

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#142D2A]">Sales</h1>

          <p className="mt-1 text-sm text-[#64748B]">
            Track product sales and business performance.
          </p>
        </div>

        <CustomSelect
          options={dateOptions}
          value={period}
          onChange={setPeriod}
          icon={CalendarDays}
          label="Sales date range"
          className="w-full sm:w-48"
        />
      </div>

      {/* CUSTOM DATE RANGE */}

      {period === "custom" && (
        <div className="flex flex-wrap items-end gap-4 rounded-xl border border-[#E2E8E5] bg-white p-4">
          <div className="flex-1">
            <label className="mb-2 block text-sm font-medium text-[#142D2A]">
              Start Date
            </label>

            <input
              type="date"
              value={customStart}
              max={customEnd}
              onChange={(e) => setCustomStart(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8E5] bg-[#F5F9F8] px-3 py-2.5 text-sm outline-none focus:border-[#0F766E]"
            />
          </div>

          <div className="flex-1">
            <label className="mb-2 block text-sm font-medium text-[#142D2A]">
              End Date
            </label>

            <input
              type="date"
              value={customEnd}
              min={customStart}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8E5] bg-[#F5F9F8] px-3 py-2.5 text-sm outline-none focus:border-[#0F766E]"
            />
          </div>

          {invalidRange && (
            <p className="w-full text-sm text-red-600">
              Please select a valid date range.
            </p>
          )}
        </div>
      )}

      {/* STATISTICS CARDS */}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatCard
          label="Total Sales"
          value={money(analytics.totalSales)}
          icon={IndianRupee}
        />

        <StatCard
          label="Items Sold"
          value={`${analytics.totalItems} pcs`}
          icon={ShoppingBag}
        />

        <StatCard
          label="Total Bills"
          value={analytics.totalBills}
          icon={ReceiptText}
        />

        <StatCard
          label="Average Bill Value"
          value={money(analytics.averageBill)}
          icon={TrendingUp}
        />
      </div>

      {/* CHARTS SECTION */}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* CATEGORY-WISE SALES */}

        <div className="min-w-0 rounded-2xl border border-[#E2E8E5] bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <ChartNoAxesColumnIncreasing
                  size={19}
                  className="text-[#0F766E]"
                />

                <h2 className="font-semibold text-[#142D2A]">
                  Sales by Category
                </h2>
              </div>

              <p className="mt-1 text-xs text-[#64748B]">
                Compare clothing category performance.
              </p>
            </div>

            <div className="flex rounded-lg bg-[#F5F9F8] p-1">
              {[
                {
                  label: "Quantity",
                  value: "quantity",
                },
                {
                  label: "Revenue",
                  value: "revenue",
                },
              ].map((item) => (
                <button
                  key={item.value}
                  onClick={() => setChartMode(item.value)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    chartMode === item.value
                      ? "bg-[#0F766E] text-white"
                      : "text-[#64748B]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {chartData.length > 0 ? (
            <div className="mt-5 max-h-80 overflow-y-auto">
              <div
                style={{
                  height: Math.max(210, chartData.length * 38),
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{
                      top: 5,
                      right: 15,
                      left: 0,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      horizontal={false}
                      stroke="#E2E8E5"
                      strokeDasharray="4 4"
                    />

                    <XAxis
                      type="number"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={chartMode === "revenue"}
                      tickFormatter={(value) =>
                        chartMode === "revenue"
                          ? `₹${value.toLocaleString("en-IN")}`
                          : value
                      }
                    />

                    <YAxis
                      type="category"
                      dataKey="name"
                      width={90}
                      tick={{
                        fontSize: 12,
                        fill: "#64748B",
                      }}
                      tickLine={false}
                      axisLine={false}
                    />

                    <Tooltip
                      cursor={{ fill: "#F5F9F8" }}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #E2E8E5",
                        fontSize: "12px",
                      }}
                      formatter={(value) => [
                        chartMode === "revenue" ? money(value) : `${value} pcs`,
                        chartMode === "revenue" ? "Revenue" : "Quantity Sold",
                      ]}
                    />

                    <Bar
                      dataKey={chartMode}
                      fill="#0F766E"
                      radius={[0, 5, 5, 0]}
                      barSize={20}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="flex h-56 flex-col items-center justify-center text-[#64748B]">
              <ChartNoAxesColumnIncreasing
                size={34}
                className="text-[#CBD5E1]"
              />

              <p className="mt-3 text-sm">No category sales in this period.</p>
            </div>
          )}
        </div>

        {/* PAYMENT SUMMARY */}

        <div className="min-w-0 rounded-2xl border border-[#E2E8E5] bg-white p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <ChartPie size={19} className="text-[#0F766E]" />

            <h2 className="font-semibold text-[#142D2A]">Payment Summary</h2>
          </div>

          <p className="mt-1 text-xs text-[#64748B]">
            Payment breakdown for selected sales.
          </p>

          <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row">
            {/* DONUT CHART */}

            <div className="relative h-48 w-48 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={
                      activePaymentData.length
                        ? activePaymentData
                        : [
                            {
                              name: "No Sales",
                              value: 1,
                              color: "#E2E8E5",
                            },
                          ]
                    }
                    dataKey="value"
                    nameKey="name"
                    innerRadius="70%"
                    outerRadius="94%"
                    paddingAngle={activePaymentData.length > 1 ? 3 : 0}
                    stroke="none"
                    startAngle={90}
                    endAngle={-270}
                  >
                    {(activePaymentData.length
                      ? activePaymentData
                      : [{ color: "#E2E8E5" }]
                    ).map((item, index) => (
                      <Cell key={index} fill={item.color} />
                    ))}
                  </Pie>

                  {activePaymentData.length > 0 && (
                    <Tooltip
                      formatter={(value) => money(value)}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #E2E8E5",
                        fontSize: "12px",
                      }}
                    />
                  )}
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-xs text-[#64748B]">Total Sales</p>

                <p className="mt-1 max-w-32 break-all text-center text-lg font-bold text-[#142D2A]">
                  {money(analytics.totalSales)}
                </p>
              </div>
            </div>

            {/* PAYMENT LEGEND */}

            <div className="w-full flex-1 space-y-4">
              {analytics.paymentData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 shrink-0 rounded-sm"
                      style={{
                        backgroundColor: item.color,
                      }}
                    />

                    <div>
                      <p className="text-sm font-medium text-[#142D2A]">
                        {item.name}
                      </p>

                      <p className="text-xs text-[#64748B]">
                        {paymentTotal > 0
                          ? ((item.value / paymentTotal) * 100).toFixed(1)
                          : "0.0"}
                        %
                      </p>
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-[#142D2A]">
                    {money(item.value)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* COLLECTION RATE */}

          <div className="mt-4 border-t border-[#E2E8E5] pt-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs text-[#64748B]">Payment Collection Rate</p>

              <p className="text-sm font-semibold text-[#166534]">
                {analytics.collectionRate.toFixed(1)}%
              </p>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-[#E2E8E5]">
              <div
                className="h-full rounded-full bg-[#0F766E] transition-all duration-500"
                style={{
                  width: `${analytics.collectionRate}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* PRODUCT-WISE SALES TABLE */}

      <div className="rounded-2xl border border-[#E2E8E5] bg-white">
        {/* TABLE HEADER */}

        <div className="border-b border-[#E2E8E5] p-4 sm:p-5">
          <h2 className="text-lg font-semibold text-[#142D2A]">
            Product-wise Sales
          </h2>

          <p className="mt-1 text-sm text-[#64748B]">
            Track quantity sold, revenue and remaining stock for every product.
          </p>

          {/* SEARCH AND FILTERS */}

          <div className="mt-5 flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product name or code..."
                className="min-h-11 w-full rounded-xl border border-[#E2E8E5] bg-[#F5F9F8] py-2.5 pl-11 pr-4 text-sm text-[#142D2A] outline-none transition focus:border-[#0F766E]"
              />
            </div>

            <CustomSelect
              options={categoryOptions}
              value={category}
              onChange={setCategory}
              label="Filter product category"
              className="w-full lg:w-48"
            />

            <CustomSelect
              options={sortOptions}
              value={sort}
              onChange={setSort}
              icon={SlidersHorizontal}
              label="Sort product sales"
              className="w-full lg:w-52"
            />
          </div>

          <p className="mt-4 text-xs text-[#64748B]">
            Showing {filteredProducts.length} of {analytics.productSales.length}{" "}
            products
          </p>
        </div>

        {/* DESKTOP TABLE */}

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F5F9F8]">
              <tr>
                {[
                  "Product",
                  "Category",
                  "Qty Sold",
                  "Sales Revenue",
                  "Current Stock",
                  "Performance",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap px-5 py-4 text-xs font-semibold text-[#64748B]"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E2E8E5]">
              {filteredProducts.map((product) => {
                const performance = getPerformance(product);

                return (
                  <tr
                    key={product.id}
                    className="transition hover:bg-[#F5F9F8]"
                  >
                    {/* PRODUCT */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
                          <Package size={19} />
                        </div>

                        <div>
                          <p className="font-semibold text-[#142D2A]">
                            {product.name}
                          </p>

                          <p className="mt-0.5 text-xs text-[#64748B]">
                            {product.product_code}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* CATEGORY */}

                    <td className="whitespace-nowrap px-5 py-4 text-[#64748B]">
                      {product.category}
                    </td>

                    {/* SOLD QUANTITY */}

                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#142D2A]">
                      {product.quantity}{" "}
                      <span className="text-xs font-normal text-[#64748B]">
                        pcs
                      </span>
                    </td>

                    {/* REVENUE */}

                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#142D2A]">
                      {money(product.revenue)}
                    </td>

                    {/* CURRENT STOCK */}

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`font-medium ${
                          product.stock === 0
                            ? "text-red-600"
                            : product.stock !== null && product.stock <= 5
                              ? "text-[#B45309]"
                              : "text-[#142D2A]"
                        }`}
                      >
                        {product.stock === null ? "-" : `${product.stock} pcs`}
                      </span>
                    </td>

                    {/* PERFORMANCE */}

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium ${performance.style}`}
                      >
                        {performance.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>

            {filteredProducts.length > 0 && (
              <tfoot className="border-t border-[#E2E8E5] bg-[#F5F9F8]">
                <tr>
                  <td
                    colSpan={2}
                    className="px-5 py-4 font-semibold text-[#142D2A]"
                  >
                    Total
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 font-bold text-[#142D2A]">
                    {tableTotals.quantity} pcs
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 font-bold text-[#0F766E]">
                    {money(tableTotals.revenue)}
                  </td>

                  <td colSpan={2} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* MOBILE PRODUCT CARDS */}

        <div className="divide-y divide-[#E2E8E5] md:hidden">
          {filteredProducts.map((product) => {
            const performance = getPerformance(product);

            return (
              <div key={product.id} className="space-y-4 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
                      <Package size={19} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-[#142D2A]">
                        {product.name}
                      </p>

                      <p className="mt-1 text-xs text-[#64748B]">
                        {product.product_code} · {product.category}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-medium ${performance.style}`}
                  >
                    {performance.label}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F5F9F8] p-3">
                  <div>
                    <p className="text-xs text-[#64748B]">Sold</p>

                    <p className="mt-1 text-sm font-semibold text-[#142D2A]">
                      {product.quantity} pcs
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#64748B]">Revenue</p>

                    <p className="mt-1 break-words text-sm font-semibold text-[#0F766E]">
                      {money(product.revenue)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#64748B]">Stock Left</p>

                    <p className="mt-1 text-sm font-semibold text-[#142D2A]">
                      {product.stock === null ? "-" : `${product.stock} pcs`}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* EMPTY STATE */}

        {filteredProducts.length === 0 && (
          <div className="flex flex-col items-center justify-center px-4 py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F5F9F8]">
              <Package size={30} className="text-[#94A3B8]" />
            </div>

            <p className="mt-4 font-semibold text-[#142D2A]">
              No products found
            </p>

            <p className="mt-1 text-center text-sm text-[#64748B]">
              Try changing your search or filters.
            </p>

            <button
              onClick={() => {
                setSearch("");
                setCategory("all");
                setSort("highest");
              }}
              className="mt-4 rounded-lg bg-[#CCFBF1] px-4 py-2 text-sm font-medium text-[#0F766E]"
            >
              Clear Filters
            </button>
          </div>
        )}

        <div className="border-t border-[#E2E8E5] px-5 py-3 text-xs text-[#64748B]">
          Sales quantities and revenue reflect the selected period. Stock
          reflects current inventory.
        </div>
      </div>
    </div>
  );
}
