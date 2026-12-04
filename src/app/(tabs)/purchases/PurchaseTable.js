import Link from "next/link";
import {
  ShoppingBag,
  Plus,
  ReceiptText,
} from "lucide-react";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const statusStyles = {
  paid: {
    label: "Paid",
    className: "bg-[#DCFCE7] text-[#166534]",
  },
  partial: {
    label: "Partial",
    className: "bg-[#FEF3C7] text-[#B45309]",
  },
  unpaid: {
    label: "Unpaid",
    className: "bg-[#FEE2E2] text-[#991B1B]",
  },
};

export default function PurchaseTable({
  purchases,
  hasPurchases,
  onView,
}) {
  if (purchases.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#CCFBF1]">
          <ShoppingBag
            size={28}
            className="text-[#0F766E]"
            strokeWidth={1.7}
          />
        </div>

        <h3 className="mt-4 font-semibold text-[#142D2A]">
          {hasPurchases
            ? "No matching purchases"
            : "No purchases yet"}
        </h3>

        <p className="mt-2 max-w-sm text-sm text-[#64748B]">
          {hasPurchases
            ? "Try changing your search or payment filter."
            : "Record your first purchase to start adding stock to your inventory."}
        </p>

        {!hasPurchases && (
          <Link
            href="/purchases/create"
            className="mt-5 flex items-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#115E59]"
          >
            <Plus size={17} />
            Record First Purchase
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[950px] text-left">
        <thead className="bg-[#F5F9F8]">
          <tr>
            {[
              "Purchase ID",
              "Supplier",
              "Date",
              "Total Amount",
              "Paid Amount",
              "Due Amount",
              "Status",
            ].map((heading) => (
              <th
                key={heading}
                className="whitespace-nowrap px-5 py-3.5 text-xs font-semibold text-[#64748B]"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-[#E2E8E5]">
          {purchases.map((purchase) => {
            const status =
              statusStyles[purchase.payment_status] ||
              statusStyles.unpaid;

            return (
              <tr
                key={purchase.id}
                 onClick={() => onView(purchase)}
                className="transition-colors hover:bg-[#F5F9F8]/60"
              >
                {/* Purchase ID */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#CCFBF1]">
                      <ReceiptText
                        size={19}
                        className="text-[#0F766E]"
                      />
                    </div>

                    <div>
                      <p className="whitespace-nowrap text-sm font-semibold text-[#0F766E]">
                        {purchase.purchase_number}
                      </p>

                      <p className="mt-1 whitespace-nowrap text-xs text-[#64748B]">
                        {purchase.item_count} items ·{" "}
                        {purchase.total_quantity} units
                      </p>
                    </div>
                  </div>
                </td>

                {/* Supplier */}
                <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-[#142D2A]">
                  {purchase.supplier_name}
                </td>

                {/* Date */}
                <td className="whitespace-nowrap px-5 py-4 text-sm text-[#64748B]">
                  {new Date(
                    `${purchase.purchase_date}T00:00:00`
                  ).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </td>

                {/* Total */}
                <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-[#142D2A]">
                  {formatCurrency(purchase.total_amount)}
                </td>

                {/* Paid */}
                <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-[#166534]">
                  {formatCurrency(purchase.paid_amount)}
                </td>

                {/* Due */}
                <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-[#B45309]">
                  {formatCurrency(purchase.due_amount)}
                </td>

                {/* Status */}
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex rounded-lg px-2.5 py-1.5 text-xs font-semibold ${status.className}`}
                  >
                    {status.label}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}