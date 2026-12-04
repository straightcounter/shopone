"use client";

import { useMemo, useState } from "react";

import {
  IndianRupee,
  TrendingUp,
  Package,
  Percent,
  Wallet,
  Users,
  Truck,
  CalendarDays,
  ChevronDown,
  ArrowDownLeft,
  ArrowUpRight,
  Trophy,
  Lightbulb,
  AlertTriangle,
  ShoppingBag,
  Check,
  Boxes,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// SAMPLE DATA

const REPORTS = {
  today: {
    sales: 12500,
    cost: 7800,
    bills: 15,
    units: 24,
    received: 11000,
    paid: 5000,
    previousSales: 10800,
    labels: ["10 AM", "12 PM", "2 PM", "4 PM", "6 PM"],
  },

  yesterday: {
    sales: 10800,
    cost: 6800,
    bills: 12,
    units: 21,
    received: 9500,
    paid: 3500,
    previousSales: 9800,
    labels: ["10 AM", "12 PM", "2 PM", "4 PM", "6 PM"],
  },

  week: {
    sales: 78500,
    cost: 48200,
    bills: 92,
    units: 145,
    received: 71000,
    paid: 35000,
    previousSales: 69500,
    labels: ["Mon", "Tue", "Wed", "Thu"],
  },

  month: {
    sales: 285000,
    cost: 174500,
    bills: 342,
    units: 586,
    received: 262000,
    paid: 145000,
    previousSales: 241500,
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
  },

  year: {
    sales: 2850000,
    cost: 1790000,
    bills: 3420,
    units: 5860,
    received: 2620000,
    paid: 1450000,
    previousSales: 2400000,
    labels: [
      "Jan", "Feb", "Mar", "Apr",
      "May", "Jun", "Jul", "Aug",
      "Sep", "Oct", "Nov", "Dec",
    ],
  },

  all: {
    sales: 4850000,
    cost: 2980000,
    bills: 5820,
    units: 9860,
    received: 4600000,
    paid: 2650000,
    previousSales: null,
    labels: ["2024", "2025", "2026"],
  },
};

const PERIODS = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "This Week", value: "week" },
  { label: "This Month", value: "month" },
  { label: "This Year", value: "year" },
  { label: "All Time", value: "all" },
];

const PRODUCTS = [
  {
    name: "Premium Cotton Shirt",
    code: "PR_101",
    category: "Shirts",
    revenueShare: 0.24,
    profitShare: 0.28,
    quantityShare: 0.24,
  },
  {
    name: "Slim Fit Jeans",
    code: "PR_102",
    category: "Jeans",
    revenueShare: 0.29,
    profitShare: 0.23,
    quantityShare: 0.19,
  },
  {
    name: "Oversized T-Shirt",
    code: "PR_103",
    category: "T-Shirts",
    revenueShare: 0.18,
    profitShare: 0.21,
    quantityShare: 0.28,
  },
  {
    name: "Traditional Kurta",
    code: "PR_104",
    category: "Kurtas",
    revenueShare: 0.17,
    profitShare: 0.18,
    quantityShare: 0.13,
  },
  {
    name: "Classic Hoodie",
    code: "PR_105",
    category: "Hoodies",
    revenueShare: 0.12,
    profitShare: 0.10,
    quantityShare: 0.16,
  },
];

const DEAD_STOCK = [
  {
    name: "Printed Casual Shirt",
    code: "PR_108",
    category: "Shirts",
    stock: 20,
    cost: 300,
    days: 42,
  },
  {
    name: "Grey Hoodie",
    code: "PR_112",
    category: "Hoodies",
    stock: 15,
    cost: 500,
    days: 38,
  },
  {
    name: "Regular Fit Jeans",
    code: "PR_115",
    category: "Jeans",
    stock: 10,
    cost: 500,
    days: 35,
  },
  {
    name: "Checked Casual Shirt",
    code: "PR_118",
    category: "Shirts",
    stock: 8,
    cost: 350,
    days: 24,
  },
  {
    name: "Black Cotton Kurta",
    code: "PR_120",
    category: "Kurtas",
    stock: 12,
    cost: 400,
    days: 18,
  },
];

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const number = (value) =>
  new Intl.NumberFormat("en-IN").format(value);

const compactMoney = (value) => {
  if (Math.abs(value) >= 100000) {
    return `₹${Number((value / 100000).toFixed(1))}L`;
  }

  if (Math.abs(value) >= 1000) {
    return `₹${Number((value / 1000).toFixed(1))}k`;
  }

  return `₹${value}`;
};

const TOOLTIP_STYLE = {
  borderRadius: "12px",
  border: "1px solid #E2E8E5",
  fontSize: "12px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
};

// REUSABLE COMPONENTS

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  variant = "default",
}) {
  const colors = {
    default: "bg-[#CCFBF1] text-[#0F766E]",
    success: "bg-[#DCFCE7] text-[#166534]",
    warning: "bg-[#FEF3C7] text-[#B45309]",
    danger: "bg-[#FEE2E2] text-[#B91C1C]",
  };

  return (
    <div className="h-full rounded-xl border border-[#E2E8E5] bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-[#64748B] sm:text-sm">
          {title}
        </p>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${colors[variant]}`}
        >
          <Icon size={20} />
        </div>
      </div>

      <h2
        className={`mt-3 break-words text-xl font-bold sm:text-2xl ${
          variant === "success"
            ? "text-[#166534]"
            : variant === "danger"
              ? "text-[#B91C1C]"
              : "text-[#142D2A]"
        }`}
      >
        {value}
      </h2>

      <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
        {description}
      </p>
    </div>
  );
}

function Panel({ title, description, action, children }) {
  return (
    <div className="min-w-0 rounded-xl border border-[#E2E8E5] bg-white p-4 sm:p-5">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-[#142D2A]">
            {title}
          </h2>

          {description && (
            <p className="mt-1 text-xs text-[#64748B]">
              {description}
            </p>
          )}
        </div>

        {action}
      </div>

      {children}
    </div>
  );
}

function SectionHeading({ title, description }) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-[#142D2A]">
        {title}
      </h2>

      <p className="mt-1 text-xs text-[#64748B]">
        {description}
      </p>
    </div>
  );
}

function CustomSelect({ value, onChange, options, icon: Icon }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setOpen(false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full min-w-36 items-center justify-between gap-3 rounded-lg border border-[#E2E8E5] bg-white px-3 py-2.5 text-sm font-medium text-[#142D2A] hover:border-[#0F766E]"
      >
        <span className="flex items-center gap-2">
          {Icon && (
            <Icon size={16} className="text-[#0F766E]" />
          )}

          {options.find((item) => item.value === value)?.label}
        </span>

        <ChevronDown
          size={15}
          className={`text-[#64748B] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 min-w-full rounded-xl border border-[#E2E8E5] bg-white p-1.5 shadow-lg">
          {options.map((item) => (
            <button
              type="button"
              key={item.value}
              onClick={() => {
                onChange(item.value);
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-left text-sm ${
                value === item.value
                  ? "bg-[#CCFBF1] font-medium text-[#0F766E]"
                  : "text-[#142D2A] hover:bg-[#F5F9F8]"
              }`}
            >
              {item.label}

              {value === item.value && <Check size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Insight({ icon: Icon, title, description, warning }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-[#E2E8E5] p-4">
      <div
        className={`shrink-0 rounded-lg p-2.5 ${
          warning
            ? "bg-[#FEF3C7] text-[#B45309]"
            : "bg-[#CCFBF1] text-[#0F766E]"
        }`}
      >
        <Icon size={20} />
      </div>

      <div>
        <h3 className="text-sm font-semibold text-[#142D2A]">
          {title}
        </h3>

        <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
          {description}
        </p>
      </div>
    </div>
  );
}

// MAIN REPORTS PAGE

export default function ReportsPage() {
  const [period, setPeriod] = useState("month");
  const [ranking, setRanking] = useState("profit");
  const [stockDays, setStockDays] = useState("30");

  const data = REPORTS[period];

  const profit = data.sales - data.cost;

  const margin = data.sales
    ? (profit / data.sales) * 100
    : 0;

  const growth =
    data.previousSales === null
      ? null
      : ((data.sales - data.previousSales) /
          data.previousSales) *
        100;

  const averageBill = data.bills
    ? data.sales / data.bills
    : 0;

  const cashFlow = data.received - data.paid;

  // CURRENT INVENTORY AND DUES

  const inventoryCost = 185000;
  const inventorySellingValue = 277000;
  const inventoryProfit =
    inventorySellingValue - inventoryCost;

  const customerDues = 24500;
  const supplierDues = 38000;

  // CHART DATA

  const chartData = useMemo(() => {
    const weights = data.labels.map(
      (_, index) => 1 + index * 0.17
    );

    const totalWeight = weights.reduce(
      (sum, value) => sum + value,
      0
    );

    let allocatedSales = 0;
    let allocatedCost = 0;

    return data.labels.map((label, index) => {
      const last = index === data.labels.length - 1;

      const sales = last
        ? data.sales - allocatedSales
        : Math.round(
            (data.sales * weights[index]) / totalWeight
          );

      const cost = last
        ? data.cost - allocatedCost
        : Math.round(
            (data.cost * weights[index]) / totalWeight
          );

      allocatedSales += sales;
      allocatedCost += cost;

      return {
        label,
        sales,
        cost,
        profit: sales - cost,
      };
    });
  }, [data]);

  const profitBreakdown = [
    {
      name: "Gross Profit",
      value: profit,
      color: "#0F766E",
    },
    {
      name: "Product Cost",
      value: data.cost,
      color: "#E2E8E5",
    },
  ];

  // PRODUCT PERFORMANCE

  const productPerformance = useMemo(() => {
    let allocatedRevenue = 0;
    let allocatedProfit = 0;
    let allocatedUnits = 0;

    return PRODUCTS.map((product, index) => {
      const last = index === PRODUCTS.length - 1;

      const revenue = last
        ? data.sales - allocatedRevenue
        : Math.round(data.sales * product.revenueShare);

      const productProfit = last
        ? profit - allocatedProfit
        : Math.round(profit * product.profitShare);

      const quantity = last
        ? data.units - allocatedUnits
        : Math.round(data.units * product.quantityShare);

      allocatedRevenue += revenue;
      allocatedProfit += productProfit;
      allocatedUnits += quantity;

      return {
        ...product,
        revenue,
        profit: productProfit,
        quantity,
        cost: revenue - productProfit,
        margin: revenue
          ? (productProfit / revenue) * 100
          : 0,
      };
    });
  }, [data, profit]);

  const rankedProducts = useMemo(
    () =>
      [...productPerformance].sort(
        (a, b) => b[ranking] - a[ranking]
      ),
    [productPerformance, ranking]
  );

  const maxRanking = Math.max(
    ...rankedProducts.map((product) => product[ranking]),
    1
  );

  const categoryPerformance = useMemo(() => {
    const categories = {};

    productPerformance.forEach((product) => {
      const key = product.category;

      if (!categories[key]) {
        categories[key] = {
          category: key,
          quantity: 0,
          revenue: 0,
          profit: 0,
          cost: 0,
        };
      }

      categories[key].quantity += product.quantity;
      categories[key].revenue += product.revenue;
      categories[key].profit += product.profit;
      categories[key].cost += product.cost;
    });

    return Object.values(categories)
      .map((category) => ({
        ...category,
        margin: category.revenue
          ? (category.profit / category.revenue) * 100
          : 0,
      }))
      .sort((a, b) => b.profit - a.profit);
  }, [productPerformance]);

  const bestProduct = [...productPerformance].sort(
    (a, b) => b.profit - a.profit
  )[0];

  const bestCategory = categoryPerformance[0];

  // SLOW-MOVING INVENTORY

  const slowStock = DEAD_STOCK.filter(
    (product) => product.days >= Number(stockDays)
  );

  const blockedMoney = slowStock.reduce(
    (sum, product) => sum + product.stock * product.cost,
    0
  );

  const blockedUnits = slowStock.reduce(
    (sum, product) => sum + product.stock,
    0
  );

  return (
    <div className="min-w-0 space-y-6 pb-8">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#142D2A]">
            Business Reports
          </h1>

          <p className="mt-1 text-sm text-[#64748B]">
            Understand your profits, finances and business performance.
          </p>
        </div>

        <CustomSelect
          value={period}
          onChange={setPeriod}
          options={PERIODS}
          icon={CalendarDays}
        />
      </div>

      {/* DEMO NOTICE */}

      <div className="flex items-center gap-2 rounded-lg border border-[#E2E8E5] bg-[#F5F9F8] px-4 py-2.5 text-xs text-[#64748B]">
        <Lightbulb size={15} className="shrink-0 text-[#0F766E]" />

        Preview mode — reports are currently displaying sample business data.
      </div>

      {/* FINANCIAL OVERVIEW */}

      <SectionHeading
        title="Financial Overview"
        description="Your earnings and profitability in the selected period."
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          title="Total Sales"
          value={money(data.sales)}
          description={
            growth === null
              ? "Lifetime sales revenue"
              : `${growth >= 0 ? "+" : ""}${growth.toFixed(1)}% vs previous period`
          }
          icon={IndianRupee}
        />

        <StatCard
          title="Gross Profit"
          value={money(profit)}
          description="Before operating expenses"
          icon={TrendingUp}
          variant="success"
        />

        <StatCard
          title="Product Cost"
          value={money(data.cost)}
          description="Cost of products actually sold"
          icon={Package}
          variant="warning"
        />

        <StatCard
          title="Profit Margin"
          value={`${margin.toFixed(1)}%`}
          description="Gross profit percentage"
          icon={Percent}
          variant="success"
        />
      </div>

      {/* PERFORMANCE AND PROFIT BREAKDOWN */}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <Panel
            title="Business Performance"
            description="Compare sales, product costs and gross profit."
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barGap={4}>
                  <CartesianGrid
                    stroke="#E2E8E5"
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#64748B" }}
                  />

                  <YAxis
                    width={60}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={compactMoney}
                    tick={{ fontSize: 11, fill: "#64748B" }}
                  />

                  <Tooltip
                    formatter={(value) => money(value)}
                    contentStyle={TOOLTIP_STYLE}
                    cursor={{ fill: "#F5F9F8" }}
                  />

                  <Legend
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: 12 }}
                  />

                  <Bar
                    name="Sales"
                    dataKey="sales"
                    fill="#0F766E"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={30}
                  />

                  <Bar
                    name="Product Cost"
                    dataKey="cost"
                    fill="#FBBF24"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={30}
                  />

                  <Bar
                    name="Gross Profit"
                    dataKey="profit"
                    fill="#86EFAC"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={30}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        <Panel
          title="Profit Breakdown"
          description="Understand where your sales revenue goes."
        >
          <div className="relative h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={profitBreakdown}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={74}
                  paddingAngle={3}
                  stroke="none"
                >
                  {profitBreakdown.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value) => money(value)}
                  contentStyle={TOOLTIP_STYLE}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-[#142D2A]">
                {margin.toFixed(1)}%
              </span>

              <span className="text-xs text-[#64748B]">
                Gross Margin
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {profitBreakdown.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2 text-xs text-[#64748B]">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />

                  {item.name}
                </span>

                <span className="text-sm font-semibold text-[#142D2A]">
                  {money(item.value)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-lg bg-[#F5F9F8] p-3">
            <p className="text-xs leading-relaxed text-[#142D2A]">
              For every ₹100 of sales, your shop earns
              approximately{" "}
              <span className="font-bold text-[#0F766E]">
                ₹{margin.toFixed(0)}
              </span>{" "}
              in gross profit.
            </p>
          </div>
        </Panel>
      </div>

      {/* CASH FLOW */}

      <SectionHeading
        title="Money In & Money Out"
        description="Actual recorded customer and supplier payments."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <StatCard
          title="Money Received"
          value={money(data.received)}
          description="Customer payments received"
          icon={ArrowDownLeft}
          variant="success"
        />

        <StatCard
          title="Money Paid"
          value={money(data.paid)}
          description="Payments made to suppliers"
          icon={ArrowUpRight}
          variant="danger"
        />

        <StatCard
          title="Net Recorded Cash Flow"
          value={`${cashFlow >= 0 ? "+" : "-"}${money(
            Math.abs(cashFlow)
          )}`}
          description="Money received minus supplier payments"
          icon={Wallet}
          variant={cashFlow >= 0 ? "success" : "danger"}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel
          title="Customer Collections"
          description="Payment method breakdown"
        >
          {[
            {
              name: "Cash",
              value: Math.round(data.received * 0.42),
              color: "#0F766E",
            },
            {
              name: "UPI",
              value:
                data.received -
                Math.round(data.received * 0.42),
              color: "#5EEAD4",
            },
          ].map((item) => (
            <div key={item.name} className="mb-4 last:mb-0">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm text-[#64748B]">
                  {item.name}
                </span>

                <span className="text-sm font-semibold text-[#142D2A]">
                  {money(item.value)}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-[#F5F9F8]">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${(item.value / data.received) * 100}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </Panel>

        <Panel
          title="Supplier Payments"
          description="Payment method breakdown"
        >
          {[
            {
              name: "Cash",
              value: Math.round(data.paid * 0.35),
              color: "#0F766E",
            },
            {
              name: "UPI",
              value:
                data.paid -
                Math.round(data.paid * 0.35),
              color: "#5EEAD4",
            },
          ].map((item) => (
            <div key={item.name} className="mb-4 last:mb-0">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm text-[#64748B]">
                  {item.name}
                </span>

                <span className="text-sm font-semibold text-[#142D2A]">
                  {money(item.value)}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-[#F5F9F8]">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${(item.value / data.paid) * 100}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </Panel>
      </div>

      {/* PRODUCT PERFORMANCE */}

      <Panel
        title="Best Performing Products"
        description="Discover which products contribute the most to your business."
        action={
          <div className="flex rounded-lg bg-[#F5F9F8] p-1">
            {[
              { label: "Profit", value: "profit" },
              { label: "Revenue", value: "revenue" },
              { label: "Quantity", value: "quantity" },
            ].map((item) => (
              <button
                type="button"
                key={item.value}
                onClick={() => setRanking(item.value)}
                className={`rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                  ranking === item.value
                    ? "bg-[#0F766E] text-white"
                    : "text-[#64748B] hover:text-[#0F766E]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        }
      >
        <div className="space-y-5">
          {rankedProducts.map((product, index) => (
            <div key={product.code}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${
                      index === 0
                        ? "bg-[#FEF3C7] text-[#B45309]"
                        : "bg-[#F5F9F8] text-[#64748B]"
                    }`}
                  >
                    {index === 0 ? (
                      <Trophy size={17} />
                    ) : (
                      index + 1
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#142D2A]">
                      {product.name}
                    </p>

                    <p className="text-xs text-[#64748B]">
                      {product.code} · {product.category}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 text-sm font-bold text-[#0F766E]">
                  {ranking === "quantity"
                    ? `${product.quantity} pcs`
                    : money(product[ranking])}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-[#F5F9F8]">
                <div
                  className="h-full rounded-full bg-[#0F766E] transition-all duration-500"
                  style={{
                    width: `${(product[ranking] / maxRanking) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </Panel>

      {/* CATEGORY PERFORMANCE */}

      <Panel
        title="Category-wise Profitability"
        description="Understand which clothing categories are generating the highest returns."
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-[#F5F9F8] text-xs text-[#64748B]">
              <tr>
                <th className="rounded-l-lg px-4 py-3 font-medium">
                  Category
                </th>

                <th className="px-4 py-3 text-right font-medium">
                  Units Sold
                </th>

                <th className="px-4 py-3 text-right font-medium">
                  Revenue
                </th>

                <th className="px-4 py-3 text-right font-medium">
                  Product Cost
                </th>

                <th className="px-4 py-3 text-right font-medium">
                  Gross Profit
                </th>

                <th className="rounded-r-lg px-4 py-3 text-right font-medium">
                  Margin
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E2E8E5]">
              {categoryPerformance.map((category) => (
                <tr
                  key={category.category}
                  className="hover:bg-[#F5F9F8]"
                >
                  <td className="px-4 py-4 font-medium text-[#142D2A]">
                    {category.category}
                  </td>

                  <td className="px-4 py-4 text-right text-[#64748B]">
                    {number(category.quantity)}
                  </td>

                  <td className="px-4 py-4 text-right text-[#142D2A]">
                    {money(category.revenue)}
                  </td>

                  <td className="px-4 py-4 text-right text-[#64748B]">
                    {money(category.cost)}
                  </td>

                  <td className="px-4 py-4 text-right font-semibold text-[#166534]">
                    {money(category.profit)}
                  </td>

                  <td className="px-4 py-4 text-right">
                    <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-medium text-[#166534]">
                      {category.margin.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>

            <tfoot className="border-t border-[#E2E8E5] bg-[#F5F9F8] font-semibold text-[#142D2A]">
              <tr>
                <td className="px-4 py-3">Total</td>

                <td className="px-4 py-3 text-right">
                  {number(data.units)}
                </td>

                <td className="px-4 py-3 text-right">
                  {money(data.sales)}
                </td>

                <td className="px-4 py-3 text-right">
                  {money(data.cost)}
                </td>

                <td className="px-4 py-3 text-right text-[#166534]">
                  {money(profit)}
                </td>

                <td className="px-4 py-3 text-right">
                  {margin.toFixed(1)}%
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Panel>

      {/* CURRENT FINANCIAL POSITION */}

      <SectionHeading
        title="Current Financial Position"
        description="Your current inventory value and outstanding balances, independent of the date filter."
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          title="Money to Receive"
          value={money(customerDues)}
          description="Outstanding customer payments"
          icon={Users}
          variant="success"
        />

        <StatCard
          title="Money to Pay"
          value={money(supplierDues)}
          description="Outstanding supplier payments"
          icon={Truck}
          variant="warning"
        />

        <StatCard
          title="Stock Investment"
          value={money(inventoryCost)}
          description="Money invested in available stock"
          icon={Package}
        />

        <StatCard
          title="Potential Stock Profit"
          value={money(inventoryProfit)}
          description="If all stock sells at default prices"
          icon={TrendingUp}
          variant="success"
        />
      </div>

      {/* INVENTORY VALUATION */}

      <Panel
        title="Inventory Valuation"
        description="Understand the current financial value of your remaining stock."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#F5F9F8] p-4">
            <Boxes size={22} className="text-[#0F766E]" />

            <p className="mt-3 text-xs text-[#64748B]">
              Current Stock Cost
            </p>

            <h3 className="mt-1 text-xl font-bold text-[#142D2A]">
              {money(inventoryCost)}
            </h3>
          </div>

          <div className="rounded-xl bg-[#F5F9F8] p-4">
            <ShoppingBag size={22} className="text-[#0F766E]" />

            <p className="mt-3 text-xs text-[#64748B]">
              Potential Sales Value
            </p>

            <h3 className="mt-1 text-xl font-bold text-[#142D2A]">
              {money(inventorySellingValue)}
            </h3>
          </div>

          <div className="rounded-xl bg-[#DCFCE7] p-4">
            <TrendingUp size={22} className="text-[#166534]" />

            <p className="mt-3 text-xs text-[#166534]">
              Potential Gross Profit
            </p>

            <h3 className="mt-1 text-xl font-bold text-[#166534]">
              {money(inventoryProfit)}
            </h3>
          </div>
        </div>

        <div className="mt-5 flex h-4 overflow-hidden rounded-full bg-[#F5F9F8]">
          <div
            className="bg-[#0F766E]"
            style={{
              width: `${(inventoryCost / inventorySellingValue) * 100}%`,
            }}
          />

          <div
            className="bg-[#86EFAC]"
            style={{
              width: `${(inventoryProfit / inventorySellingValue) * 100}%`,
            }}
          />
        </div>

        <div className="mt-3 flex flex-wrap justify-between gap-3 text-xs text-[#64748B]">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0F766E]" />
            Stock Cost
          </span>

          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#86EFAC]" />
            Potential Gross Profit
          </span>
        </div>
      </Panel>

      {/* SLOW-MOVING STOCK */}

      <Panel
        title="Slow-Moving Stock Analysis"
        description="Identify products that have not sold recently."
        action={
          <CustomSelect
            value={stockDays}
            onChange={setStockDays}
            options={[
              { label: "15+ Days", value: "15" },
              { label: "30+ Days", value: "30" },
              { label: "40+ Days", value: "40" },
              { label: "60+ Days", value: "60" },
            ]}
          />
        }
      >
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4">
            <div className="flex items-center gap-2 text-[#B45309]">
              <AlertTriangle size={17} />

              <p className="text-xs font-medium">
                Money Blocked in Stock
              </p>
            </div>

            <h3 className="mt-2 text-2xl font-bold text-[#B45309]">
              {money(blockedMoney)}
            </h3>
          </div>

          <div className="rounded-xl bg-[#F5F9F8] p-4">
            <p className="text-xs text-[#64748B]">
              Slow-Moving Products
            </p>

            <h3 className="mt-2 text-2xl font-bold text-[#142D2A]">
              {slowStock.length}
            </h3>
          </div>

          <div className="rounded-xl bg-[#F5F9F8] p-4">
            <p className="text-xs text-[#64748B]">
              Unsold Units
            </p>

            <h3 className="mt-2 text-2xl font-bold text-[#142D2A]">
              {blockedUnits} pcs
            </h3>
          </div>
        </div>

        {slowStock.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-[#F5F9F8] text-xs text-[#64748B]">
                <tr>
                  <th className="px-4 py-3 font-medium">
                    Product
                  </th>

                  <th className="px-4 py-3 font-medium">
                    Category
                  </th>

                  <th className="px-4 py-3 text-right font-medium">
                    Stock
                  </th>

                  <th className="px-4 py-3 text-right font-medium">
                    Stock Value
                  </th>

                  <th className="px-4 py-3 text-right font-medium">
                    Days Without Sale
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E2E8E5]">
                {slowStock.map((product) => (
                  <tr
                    key={product.code}
                    className="hover:bg-[#F5F9F8]"
                  >
                    <td className="px-4 py-4">
                      <p className="font-medium text-[#142D2A]">
                        {product.name}
                      </p>

                      <p className="mt-1 text-xs text-[#64748B]">
                        {product.code}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-[#64748B]">
                      {product.category}
                    </td>

                    <td className="px-4 py-4 text-right text-[#142D2A]">
                      {product.stock} pcs
                    </td>

                    <td className="px-4 py-4 text-right font-semibold text-[#142D2A]">
                      {money(product.stock * product.cost)}
                    </td>

                    <td className="px-4 py-4 text-right">
                      <span className="whitespace-nowrap rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-medium text-[#B45309]">
                        {product.days} days
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center py-10">
            <div className="mb-3 rounded-full bg-[#DCFCE7] p-3">
              <Check size={24} className="text-[#166534]" />
            </div>

            <p className="text-sm font-medium text-[#142D2A]">
              No slow-moving products found
            </p>

            <p className="mt-1 text-xs text-[#64748B]">
              No sample products match this threshold.
            </p>
          </div>
        )}
      </Panel>

      {/* ADDITIONAL SALES METRICS */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          title="Average Bill Value"
          value={money(averageBill)}
          description="Average customer spending per invoice"
          icon={ShoppingBag}
        />

        <StatCard
          title="Total Bills"
          value={number(data.bills)}
          description="Invoices in selected period"
          icon={Wallet}
        />

        <StatCard
          title="Products Sold"
          value={`${number(data.units)} pcs`}
          description="Total units sold in selected period"
          icon={Package}
        />
      </div>

      {/* SMART BUSINESS INSIGHTS */}

      <div className="rounded-xl border border-[#E2E8E5] bg-white p-4 sm:p-5">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-[#CCFBF1] p-3">
            <Lightbulb
              size={24}
              className="text-[#0F766E]"
            />
          </div>

          <div>
            <h2 className="font-semibold text-[#142D2A]">
              Smart Business Insights
            </h2>

            <p className="mt-1 text-xs text-[#64748B]">
              Automatically calculated insights to help you make better decisions.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {growth !== null && (
            <Insight
              icon={TrendingUp}
              title={
                growth >= 0
                  ? "Your business is growing"
                  : "Sales need attention"
              }
              description={`Sales ${
                growth >= 0 ? "increased" : "decreased"
              } by ${Math.abs(growth).toFixed(1)}% compared to the previous period.`}
              warning={growth < 0}
            />
          )}

          <Insight
            icon={Trophy}
            title="Most profitable product"
            description={`${bestProduct.name} generated ${money(
              bestProduct.profit
            )} in gross profit during this period.`}
          />

          <Insight
            icon={Package}
            title="Best performing category"
            description={`${bestCategory.category} contributed ${money(
              bestCategory.profit
            )} in gross profit, the highest among all categories.`}
          />

          {blockedMoney > 0 && (
            <Insight
              icon={AlertTriangle}
              title="Money blocked in inventory"
              description={`${money(
                blockedMoney
              )} is invested in ${slowStock.length} products with no sales for ${stockDays} days or more. Consider reviewing their pricing or running an offer.`}
              warning
            />
          )}

          <Insight
            icon={Wallet}
            title="Pending customer collections"
            description={`${money(
              customerDues
            )} is yet to be collected from customers. Follow up on outstanding payments.`}
            warning
          />

          <Insight
            icon={ShoppingBag}
            title="Customer spending"
            description={`Customers spend an average of ${money(
              averageBill
            )} per bill. Product bundles and complementary items may help increase bill value.`}
          />
        </div>
      </div>

      {/* FINANCIAL NOTE */}

      <p className="text-center text-xs leading-relaxed text-[#94A3B8]">
        Gross profit excludes operating expenses. Recorded cash flow
        includes customer and supplier payments only. All figures on
        this preview are illustrative.
      </p>
    </div>
  );
}