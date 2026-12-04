import { Truck, ShoppingBag, Wallet } from "lucide-react";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

export default function SupplierStats({ suppliers }) {
  const totalPurchases = suppliers.reduce(
    (sum, supplier) =>
      sum + Number(supplier.total_purchases || 0),
    0
  );

  const totalDue = suppliers.reduce(
    (sum, supplier) =>
      sum + Number(supplier.outstanding_due || 0),
    0
  );

  const stats = [
    {
      label: "Total Suppliers",
      value: suppliers.length,
      description: "Registered suppliers",
      icon: Truck,
      iconBg: "bg-[#CCFBF1]",
      iconColor: "text-[#0F766E]",
    },
    {
      label: "Total Purchases",
      value: formatCurrency(totalPurchases),
      description: "Lifetime purchase value",
      icon: ShoppingBag,
      iconBg: "bg-[#CCFBF1]",
      iconColor: "text-[#0F766E]",
    },
    {
      label: "Outstanding Dues",
      value: formatCurrency(totalDue),
      description: "Pending supplier payments",
      icon: Wallet,
      iconBg: "bg-[#FEF3C7]",
      iconColor: "text-[#B45309]",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#E2E8E5] bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-[#64748B]">
                {stat.label}
              </p>

              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconBg}`}
              >
                <Icon
                  size={21}
                  className={stat.iconColor}
                  strokeWidth={1.8}
                />
              </div>
            </div>

            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#142D2A]">
              {stat.value}
            </h2>

            <p className="mt-1 text-xs text-[#64748B]">
              {stat.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}