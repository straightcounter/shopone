import { Package, Boxes, Wallet, AlertTriangle } from "lucide-react";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

export default function InventoryStats({ products }) {
  const totalStock = products.reduce(
    (sum, product) => sum + Number(product.stock_quantity || 0),
    0,
  );

  const inventoryValue = products.reduce(
    (sum, product) =>
      sum +
      Number(product.stock_quantity || 0) *
        Number(product.average_purchase_cost || 0),
    0,
  );

  const lowStock = products.filter(
    (product) => Number(product.stock_quantity) <= 5,
  ).length;

  const stats = [
    {
      label: "Total Products",
      value: products.length,
      description: "Registered products",
      icon: Package,
      bg: "bg-[#CCFBF1]",
      color: "text-[#0F766E]",
      accent: "bg-[#0F766E]",
    },
    {
      label: "Total Stock",
      value: totalStock.toLocaleString("en-IN"),
      description: "Available units",
      icon: Boxes,
      bg: "bg-[#CCFBF1]",
      color: "text-[#142D2A]",
      accent: "bg-[#64748B]",
    },
    {
      label: "Inventory Value",
      value: formatCurrency(inventoryValue),
      description: "Current stock at purchase cost",
      icon: Wallet,
      bg: "bg-[#CCFBF1]",
      color: "text-[#0F766E]",
      accent: "bg-[#0F766E]",
    },
    {
      label: "Low Stock Products",
      value: lowStock,
      description: "5 or fewer units available",
      icon: AlertTriangle,
      bg: lowStock > 0 ? "bg-[#FEE2E2]" : "bg-[#DCFCE7]",
      color: lowStock > 0 ? "text-[#DC2626]" : "text-[#166534]",
      accent: lowStock > 0 ? "bg-[#EF4444]" : "bg-[#22C55E]",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="relative overflow-hidden rounded-2xl border border-[#E2E8E5] bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div
              className={`absolute inset-x-0 top-0 h-[3px] ${stat.accent}`}
            />

            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-[#64748B]">{stat.label}</p>

              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.bg}`}
              >
                <Icon size={20} strokeWidth={1.8} className={stat.color} />
              </div>
            </div>

            <h2
              className={`mt-3 break-words text-2xl font-bold tracking-tight tabular-nums ${stat.color}`}
            >
              {stat.value}
            </h2>

            <p className="mt-1 text-xs text-[#64748B]">{stat.description}</p>
          </div>
        );
      })}
    </div>
  );
}
