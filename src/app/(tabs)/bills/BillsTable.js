import { Eye, ReceiptText, ChevronRight } from "lucide-react";

const currency = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

const formatDate = (date) =>
  date
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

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
    className: "bg-[#FEE2E2] text-[#DC2626]",
  },
};

export default function BillsTable({ bills = [], onView }) {
  if (!bills.length) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center p-6 text-center">
        <div className="rounded-full bg-[#F5F9F8] p-5">
          <ReceiptText size={36} className="text-[#0F766E]" />
        </div>

        <h3 className="mt-4 font-semibold text-[#142D2A]">No bills found</h3>

        <p className="mt-1 text-sm text-[#64748B]">
          Create a new bill or change your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1050px] text-left">
        <thead className="border-y border-[#E2E8E5] bg-[#F5F9F8]">
          <tr className="text-xs font-semibold text-[#64748B]">
            {[
              "Invoice Number",
              "Customer",
              "Bill Date",
              "Total Amount",
              "Amount Paid",
              "Due Amount",
              "Payment",
              "Status",
              "Actions",
            ].map((heading) => (
              <th key={heading} className="whitespace-nowrap px-4 py-3.5">
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-[#E2E8E5]">
          {bills.map((bill) => {
            const status =
              statusStyles[bill.payment_status] || statusStyles.unpaid;

            return (
              <tr
                key={bill.id}
                onClick={() => onView(bill.id)}
                className="cursor-pointer transition-colors hover:bg-[#F5F9F8]"
              >
                <td className="whitespace-nowrap px-4 py-4">
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-[#CCFBF1] p-2 text-[#0F766E]">
                      <ReceiptText size={17} />
                    </div>

                    <span className="text-sm font-semibold text-[#0F766E]">
                      {bill.invoice_number}
                    </span>
                  </div>
                </td>

                <td className="px-4 py-4">
                  <p className="whitespace-nowrap text-sm font-medium text-[#142D2A]">
                    {bill.customer_name}
                  </p>

                  <p className="mt-1 text-xs text-[#64748B]">
                    {bill.customer_phone || "—"}
                  </p>
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-sm text-[#64748B]">
                  {formatDate(bill.sale_date)}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-[#142D2A]">
                  {currency(bill.total_amount)}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-[#166534]">
                  {currency(bill.paid_amount)}
                </td>

                <td
                  className={`whitespace-nowrap px-4 py-4 text-sm font-medium ${
                    bill.due_amount > 0 ? "text-[#DC2626]" : "text-[#64748B]"
                  }`}
                >
                  {currency(bill.due_amount)}
                </td>

                <td className="px-4 py-4 text-xs font-medium uppercase text-[#64748B]">
                  {bill.payment_method || "—"}
                </td>

                <td className="px-4 py-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}
                  >
                    {status.label}
                  </span>
                </td>

                <td className="px-4 py-4">
                  <button
                    type="button"
                    title="View bill"
                    aria-label={`View ${bill.invoice_number}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onView(bill.id);
                    }}
                    className="flex items-center gap-1 rounded-lg p-2 text-[#64748B] hover:bg-[#CCFBF1] hover:text-[#0F766E]"
                  >
                    <Eye size={18} />
                    <ChevronRight size={15} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
