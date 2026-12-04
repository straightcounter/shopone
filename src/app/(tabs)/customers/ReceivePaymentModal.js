"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Loader2, Wallet } from "lucide-react";
import { receiveCustomerPayment } from "@/app/actions/customers";

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

export default function ReceivePaymentModal({ customer, onClose, onSuccess }) {
  const router = useRouter();

  const pendingBills = customer.sales.filter((sale) => sale.pending_amount > 0);

  const [saleId, setSaleId] = useState(pendingBills[0]?.id || "");

  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedBill = pendingBills.find((sale) => sale.id === saleId);

  const pending = selectedBill?.pending_amount || 0;

  const remaining = Math.max(0, pending - Number(amount || 0));

  const isValid =
    selectedBill &&
    Number.isFinite(Number(amount)) &&
    Number(amount) > 0 &&
    Number(amount) <= pending;

  async function handleSubmit(e) {
    e.preventDefault();

    if (!isValid || loading) return;

    setLoading(true);
    setError("");

    try {
      const result = await receiveCustomerPayment({
        saleId,
        customerId: customer.id,
        amount: Number(amount),
        paymentMethod,
      });

      if (!result.success) {
        setError(result.message);
        return;
      }

      router.refresh();
      onSuccess();
    } catch {
      setError("Unable to confirm payment. Verify before retrying.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Receive payment"
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#142D2A]">
              Receive Payment
            </h2>

            <p className="mt-1 text-sm text-[#64748B]">{customer.name}</p>
          </div>

          <button
            aria-label="Close"
            onClick={onClose}
            disabled={loading}
            className="text-[#64748B]"
          >
            <X size={22} />
          </button>
        </div>

        <div className="my-5 rounded-xl bg-[#FEF3C7] p-4">
          <p className="text-sm text-[#B45309]">Total Outstanding</p>

          <p className="mt-1 text-2xl font-bold text-[#B45309]">
            {money(customer.pending_amount)}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#142D2A]">
              Select Pending Invoice
            </label>

            <select
              value={saleId}
              onChange={(e) => {
                setSaleId(e.target.value);
                setAmount("");
                setError("");
              }}
              className="w-full rounded-xl border border-[#E2E8E5] bg-[#F5F9F8] p-3 text-sm outline-none focus:border-[#0F766E]"
            >
              {pendingBills.map((sale) => (
                <option key={sale.id} value={sale.id}>
                  {sale.invoice_number} — Due {money(sale.pending_amount)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#142D2A]">
              Payment Amount (₹)
            </label>

            <input
              type="number"
              min="0.01"
              max={pending}
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter received amount"
              className="w-full rounded-xl border border-[#E2E8E5] bg-[#F5F9F8] p-3 outline-none focus:border-[#0F766E]"
            />

            <button
              type="button"
              onClick={() => setAmount(String(pending))}
              className="mt-2 text-sm font-medium text-[#0F766E]"
            >
              Pay Full Amount
            </button>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#142D2A]">
              Payment Method
            </label>

            <div className="grid grid-cols-2 gap-3">
              {["Cash", "UPI"].map((method) => (
                <button
                  type="button"
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={`rounded-xl border py-3 text-sm font-medium ${
                    paymentMethod === method
                      ? "border-[#0F766E] bg-[#CCFBF1] text-[#0F766E]"
                      : "border-[#E2E8E5] text-[#64748B]"
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-[#F5F9F8] p-4">
            <span className="text-sm text-[#64748B]">
              Remaining Invoice Due
            </span>

            <span className="font-bold text-[#B45309]">{money(remaining)}</span>
          </div>

          {Number(amount) > pending && (
            <p className="text-sm text-red-600">
              Amount cannot exceed pending dues.
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !isValid}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] py-3 font-medium text-white hover:bg-[#115E59] disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Wallet size={18} />
            )}

            {loading ? "Recording Payment..." : "Confirm Payment"}
          </button>
        </form>
      </div>
    </div>
  );
}
