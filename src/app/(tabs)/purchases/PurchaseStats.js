import {
  ShoppingBag,
  ReceiptText,
  Wallet,
  Clock,
} from "lucide-react";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

export default function PurchaseStats({ purchases }) {
  const totalAmount = purchases.reduce(
    (sum, item) => sum + Number(item.total_amount || 0),
    0,
  );

  const totalPaid = purchases.reduce(
    (sum, item) => sum + Number(item.paid_amount || 0),
    0,
  );

  const totalDue = Number(
    (totalAmount - totalPaid).toFixed(2)
  );

  const stats = [
    {
      label: "Total Purchases",
      value: formatCurrency(totalAmount),
      description: "Lifetime purchase value",
      icon: ShoppingBag,
      bg: "bg-[#CCFBF1]",
      color: "text-[#0F766E]",
      valueColor: "text-[#0F766E]",
      accent: "bg-[#0F766E]",
    },
    {
      label: "Purchase Orders",
      value: purchases.length,
      description: "Recorded transactions",
      icon: ReceiptText,
      bg: "bg-[#CCFBF1]",
      color: "text-[#0F766E]",
      valueColor: "text-[#142D2A]",
      accent: "bg-[#64748B]",
    },
    {
      label: "Total Paid",
      value: formatCurrency(totalPaid),
      description: "Payments to suppliers",
      icon: Wallet,
      bg: "bg-[#DCFCE7]",
      color: "text-[#166534]",
      valueColor: "text-[#166534]",
      accent: "bg-[#22C55E]",
    },
    {
      label: "Outstanding Dues",
      value: formatCurrency(totalDue),
      description: "Pending supplier payments",
      icon: Clock,
      bg:
        totalDue > 0
          ? "bg-[#FEE2E2]"
          : "bg-[#DCFCE7]",
      color:
        totalDue > 0
          ? "text-[#DC2626]"
          : "text-[#166534]",
      valueColor:
        totalDue > 0
          ? "text-[#DC2626]"
          : "text-[#166534]",
      accent:
        totalDue > 0
          ? "bg-[#EF4444]"
          : "bg-[#22C55E]",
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
            {/* Top Accent Line */}

            <div
              className={`absolute inset-x-0 top-0 h-[3px] ${stat.accent}`}
            />

            {/* Label and Icon */}

            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-[#64748B]">
                {stat.label}
              </p>

              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.bg}`}
              >
                <Icon
                  size={20}
                  className={stat.color}
                  strokeWidth={1.8}
                />
              </div>
            </div>

            {/* Highlighted Value */}

            <h2
              className={`mt-3 break-words text-2xl font-bold tracking-tight tabular-nums ${stat.valueColor}`}
            >
              {stat.value}
            </h2>

            {/* Description */}

            <p className="mt-1 text-xs text-[#64748B]">
              {stat.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}