export default function PurchaseSummary({
  totalAmount,
  paidAmount,
  setPaidAmount,
  dueAmount,
  paymentMethod,
  setPaymentMethod,
  loading,
}) {
  const paid = Number(paidAmount || 0);

  const invalidPayment =
    !Number.isFinite(paid) || paid < 0 || paid > totalAmount;

  const formatCurrency = (amount) =>
    Number(amount).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
    });

  const inputClass =
    "h-11 w-full rounded-xl border border-[#E2E8E5] bg-white px-3 text-sm text-[#142D2A] outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#CCFBF1]";

  return (
    <div className="rounded-2xl border border-[#E2E8E5] bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-[#142D2A]">Payment Details</h2>

      <p className="mt-1 text-xs text-[#64748B]">
        Record payment and calculate outstanding dues.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Payment Inputs */}
        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#142D2A]">
              Amount Paid (₹)
            </label>

            <input
              type="number"
              min="0"
              max={totalAmount}
              step="0.01"
              placeholder="0.00"
              value={paidAmount}
              disabled={loading}
              onChange={(e) => setPaidAmount(e.target.value)}
              className={inputClass}
            />

            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => setPaidAmount("0")}
                className="rounded-lg border border-[#E2E8E5] px-3 py-1.5 text-xs font-medium text-[#64748B] hover:bg-[#F5F9F8]"
              >
                Unpaid
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => setPaidAmount((totalAmount / 2).toFixed(2))}
                className="rounded-lg border border-[#E2E8E5] px-3 py-1.5 text-xs font-medium text-[#64748B] hover:bg-[#F5F9F8]"
              >
                Pay 50%
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => setPaidAmount(totalAmount.toFixed(2))}
                className="rounded-lg bg-[#CCFBF1] px-3 py-1.5 text-xs font-semibold text-[#0F766E]"
              >
                Pay Full Amount
              </button>
            </div>

            {invalidPayment && (
              <p className="mt-2 text-xs text-red-600">
                Paid amount must be between zero and the purchase total.
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#142D2A]">
              Payment Method
            </label>

            <select
              value={paymentMethod}
              disabled={paid <= 0 || loading}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className={`${inputClass} disabled:bg-[#F5F9F8] disabled:opacity-60`}
            >
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cheque">Cheque</option>
            </select>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="space-y-4 rounded-xl border border-[#E2E8E5] bg-[#F5F9F8] p-5">
          <h3 className="text-sm font-semibold text-[#142D2A]">
            Purchase Summary
          </h3>

          <div className="flex justify-between gap-3 text-sm">
            <span className="text-[#64748B]">Total Purchase Amount</span>

            <span className="font-semibold text-[#142D2A]">
              {formatCurrency(totalAmount)}
            </span>
          </div>

          <div className="flex justify-between gap-3 text-sm">
            <span className="text-[#64748B]">Amount Paid</span>

            <span className="font-semibold text-[#166534]">
              {formatCurrency(paid)}
            </span>
          </div>

          <div className="border-t border-[#E2E8E5]" />

          <div
            className={`flex items-center justify-between gap-3 rounded-xl p-4 ${
              invalidPayment
                ? "bg-red-100 text-red-700"
                : dueAmount === 0
                  ? "bg-[#DCFCE7] text-[#166534]"
                  : "bg-[#FEF3C7] text-[#B45309]"
            }`}
          >
            <span className="text-sm font-medium">Remaining Due</span>

            <span className="text-xl font-bold">
              {invalidPayment ? "Invalid" : formatCurrency(dueAmount)}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-[#64748B]">Payment Status</span>

            <span
              className={`rounded-md px-2.5 py-1.5 font-semibold ${
                invalidPayment
                  ? "bg-red-100 text-red-700"
                  : totalAmount === 0
                    ? "bg-[#E2E8E5] text-[#64748B]"
                    : dueAmount === 0
                      ? "bg-[#DCFCE7] text-[#166534]"
                      : paid === 0
                        ? "bg-red-100 text-red-700"
                        : "bg-[#FEF3C7] text-[#B45309]"
              }`}
            >
              {invalidPayment
                ? "Invalid"
                : totalAmount === 0
                  ? "No Amount"
                  : dueAmount === 0
                    ? "Paid"
                    : paid === 0
                      ? "Unpaid"
                      : "Partially Paid"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
