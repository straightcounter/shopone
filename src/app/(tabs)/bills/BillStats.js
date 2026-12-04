import { ReceiptText, IndianRupee, Wallet, Clock } from "lucide-react";

const currency = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

export default function BillStats({ bills = [] }) {
  const totalBilled = bills.reduce(
    (sum, bill) => sum + Number(bill.total_amount),
    0,
  );

  const totalPaid = bills.reduce(
    (sum, bill) => sum + Number(bill.paid_amount),
    0,
  );

  const totalDue = bills.reduce(
    (sum, bill) => sum + Number(bill.due_amount),
    0,
  );

  const stats = [
    {
      label: "Total Bills",
      value: bills.length,
      description: "Invoices generated",
      icon: ReceiptText,
      color: "#142D2A",
      background: "#CCFBF1",
      accent: "#0F766E",
    },
    {
      label: "Total Billed",
      value: currency(totalBilled),
      description: "Total invoice amount",
      icon: IndianRupee,
      color: "#0F766E",
      background: "#CCFBF1",
      accent: "#0F766E",
    },
    {
      label: "Amount Received",
      value: currency(totalPaid),
      description: "Payments collected",
      icon: Wallet,
      color: "#166534",
      background: "#DCFCE7",
      accent: "#16A34A",
    },
    {
      label: "Outstanding Due",
      value: currency(totalDue),
      description: "Pending customer payments",
      icon: Clock,
      color: totalDue > 0 ? "#DC2626" : "#166534",
      background: totalDue > 0 ? "#FEE2E2" : "#DCFCE7",
      accent: totalDue > 0 ? "#DC2626" : "#16A34A",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="overflow-hidden rounded-xl border border-[#E2E8E5] bg-white transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="h-[3px]" style={{ backgroundColor: stat.accent }} />

            <div className="p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-[#64748B]">
                  {stat.label}
                </p>

                <div
                  className="rounded-xl p-2.5"
                  style={{
                    backgroundColor: stat.background,
                    color: stat.color,
                  }}
                >
                  <Icon size={21} />
                </div>
              </div>

              <p
                className="mt-3 break-words text-2xl font-bold"
                style={{ color: stat.color }}
              >
                {stat.value}
              </p>

              <p className="mt-2 text-xs text-[#64748B]">{stat.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
