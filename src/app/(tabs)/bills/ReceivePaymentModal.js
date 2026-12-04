"use client";

import {
  useState,
  useEffect,
  useRef,
} from "react";

import { createPortal } from "react-dom";
import toast from "react-hot-toast";

import {
  X,
  Wallet,
  Banknote,
  Smartphone,
  CreditCard,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { receiveBillPayment } from "@/app/actions/billing";

const currency = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

const roundMoney = (value) =>
  Math.round(
    (Number(value) + Number.EPSILON) * 100
  ) / 100;

const paymentMethods = [
  {
    label: "Cash",
    value: "cash",
    icon: Banknote,
  },
  {
    label: "UPI",
    value: "upi",
    icon: Smartphone,
  },
  {
    label: "Card",
    value: "card",
    icon: CreditCard,
  },
];

export default function ReceivePaymentModal({
  bill,
  onClose,
  onSuccess,
}) {
  const [mounted, setMounted] = useState(false);
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState("cash");

  const [loading, setLoading] = useState(false);
  const [verificationRequired, setVerificationRequired] =
    useState(false);

  const [error, setError] = useState("");

  const requestId = useRef(null);
  const submitting = useRef(false);

  const totalAmount = Number(bill.total_amount);
  const previousPaid = Number(bill.paid_amount);
  const outstandingDue = Number(bill.due_amount);

  const enteredAmount = Number(amount || 0);

  const validAmount =
    Number.isFinite(enteredAmount) &&
    enteredAmount > 0 &&
    enteredAmount <= outstandingDue &&
    roundMoney(enteredAmount) === enteredAmount;

  const newPaidAmount = validAmount
    ? roundMoney(previousPaid + enteredAmount)
    : previousPaid;

  const remainingDue = validAmount
    ? roundMoney(outstandingDue - enteredAmount)
    : outstandingDue;

  // MOUNT PORTAL

  useEffect(() => {
    setMounted(true);
  }, []);

  // CLOSE ON ESCAPE

  useEffect(() => {
    function handleEscape(e) {
      if (
        e.key === "Escape" &&
        !submitting.current
      ) {
        e.stopImmediatePropagation();
        onClose();
      }
    }

    window.addEventListener(
      "keydown",
      handleEscape,
      true
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape,
        true
      );
    };
  }, [onClose]);

  // HANDLE AMOUNT CHANGE

  function handleAmountChange(value) {
    setAmount(value);
    setError("");
    requestId.current = null;
  }

  // HANDLE PAYMENT METHOD CHANGE

  function handleMethodChange(value) {
    setPaymentMethod(value);
    requestId.current = null;
    setError("");
  }

  // RECORD PAYMENT

  async function handleSubmit(e) {
    e.preventDefault();

    if (
      submitting.current ||
      verificationRequired
    ) {
      return;
    }

    if (!validAmount) {
      setError(
        "Enter a valid amount within the outstanding balance."
      );

      return;
    }

    submitting.current = true;
    setLoading(true);
    setError("");

    const toastId = toast.loading(
      "Recording payment..."
    );

    try {
      requestId.current ||= crypto.randomUUID();

      const result = await receiveBillPayment({
        sale_id: bill.id,
        amount: enteredAmount,
        payment_method: paymentMethod,
        request_id: requestId.current,
      });

      if (!result.success) {
        const message =
          result.message || "Unable to record payment.";

        setError(message);

        if (result.requires_verification) {
          setVerificationRequired(true);
        }

        toast.error(message, {
          id: toastId,
        });

        return;
      }

      toast.success(
        result.message || "Payment received successfully.",
        {
          id: toastId,
        }
      );

      // Parent refreshes drawer and bill list.
      onSuccess();
    } catch {
      const message =
        "Unable to confirm payment. Verify the bill before retrying.";

      setError(message);
      setVerificationRequired(true);

      toast.error(message, {
        id: toastId,
      });
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">

      {/* BACKDROP */}

      <div
        className="absolute inset-0 bg-[#142D2A]/50 backdrop-blur-sm"
        onClick={() => {
          if (!submitting.current) {
            onClose();
          }
        }}
      />

      {/* MODAL */}

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="receive-payment-title"
        className="relative flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#E2E8E5] bg-white shadow-2xl"
      >

        {/* HEADER */}

        <div className="flex items-center justify-between gap-3 border-b border-[#E2E8E5] p-5">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-[#CCFBF1] p-3 text-[#0F766E]">
              <Wallet size={24} />
            </div>

            <div>
              <h2
                id="receive-payment-title"
                className="text-lg font-bold text-[#142D2A]"
              >
                Receive Payment
              </h2>

              <p className="mt-0.5 text-xs text-[#64748B]">
                {bill.invoice_number} · {bill.customer_name}
              </p>
            </div>

          </div>

          <button
            type="button"
            aria-label="Close payment modal"
            disabled={loading}
            onClick={onClose}
            className="rounded-lg p-2 text-[#64748B] transition-colors hover:bg-[#F5F9F8] disabled:opacity-40"
          >
            <X size={21} />
          </button>

        </div>

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >

          <div className="space-y-5 overflow-y-auto p-5">

            {/* BILL OVERVIEW */}

            <div className="grid grid-cols-2 gap-3">

              <div className="rounded-xl border border-[#E2E8E5] bg-[#F5F9F8] p-3">
                <p className="text-xs font-medium text-[#64748B]">
                  Total Bill
                </p>

                <p className="mt-2 text-lg font-bold text-[#142D2A]">
                  {currency(totalAmount)}
                </p>
              </div>

              <div className="rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] p-3">
                <p className="text-xs font-medium text-[#166534]">
                  Already Paid
                </p>

                <p className="mt-2 text-lg font-bold text-[#166534]">
                  {currency(previousPaid)}
                </p>
              </div>

            </div>

            {/* OUTSTANDING AMOUNT */}

            <div className="rounded-xl border border-[#FDE68A] bg-[#FEF3C7] p-4">

              <p className="text-xs font-medium text-[#B45309]">
                Outstanding Amount
              </p>

              <p className="mt-2 text-2xl font-bold text-[#B45309]">
                {currency(outstandingDue)}
              </p>

            </div>

            {/* PAYMENT AMOUNT */}

            <div>

              <div className="mb-2 flex items-center justify-between">

                <label
                  htmlFor="payment-amount"
                  className="text-sm font-semibold text-[#142D2A]"
                >
                  Amount Received
                </label>

                <button
                  type="button"
                  disabled={loading || verificationRequired}
                  onClick={() =>
                    handleAmountChange(
                      String(outstandingDue)
                    )
                  }
                  className="rounded-lg bg-[#CCFBF1] px-3 py-1.5 text-xs font-semibold text-[#0F766E] hover:bg-[#99F6E4] disabled:opacity-50"
                >
                  Pay Full
                </button>

              </div>

              <div className="relative">

                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-medium text-[#64748B]">
                  ₹
                </span>

                <input
                  id="payment-amount"
                  type="number"
                  min="0.01"
                  max={outstandingDue}
                  step="0.01"
                  autoFocus
                  required
                  disabled={loading || verificationRequired}
                  value={amount}
                  onChange={(e) =>
                    handleAmountChange(e.target.value)
                  }
                  placeholder="Enter amount"
                  className="w-full rounded-xl border border-[#E2E8E5] bg-white py-3 pl-9 pr-4 text-lg font-semibold text-[#142D2A] outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#CCFBF1]"
                />

              </div>

              {amount !== "" && !validAmount && (
                <p className="mt-2 text-xs text-[#DC2626]">
                  Enter an amount between ₹0.01 and{" "}
                  {currency(outstandingDue)}.
                </p>
              )}

            </div>

            {/* PAYMENT METHOD */}

            <div>

              <p className="mb-3 text-sm font-semibold text-[#142D2A]">
                Payment Method
              </p>

              <div className="grid grid-cols-3 gap-2">

                {paymentMethods.map((method) => {
                  const Icon = method.icon;

                  const active =
                    paymentMethod === method.value;

                  return (
                    <button
                      key={method.value}
                      type="button"
                      aria-pressed={active}
                      disabled={
                        loading || verificationRequired
                      }
                      onClick={() =>
                        handleMethodChange(method.value)
                      }
                      className={`flex flex-col items-center justify-center gap-2 rounded-xl border p-3 transition-colors ${
                        active
                          ? "border-[#0F766E] bg-[#CCFBF1] text-[#0F766E]"
                          : "border-[#E2E8E5] bg-white text-[#64748B] hover:bg-[#F5F9F8]"
                      }`}
                    >
                      <Icon size={22} />

                      <span className="text-xs font-semibold">
                        {method.label}
                      </span>
                    </button>
                  );
                })}

              </div>
            </div>

            {/* PAYMENT SUMMARY */}

            <div className="space-y-3 rounded-xl border border-[#E2E8E5] bg-[#F5F9F8] p-4">

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-[#64748B]">
                  Total Paid After Payment
                </span>

                <span className="font-semibold text-[#166534]">
                  {currency(newPaidAmount)}
                </span>
              </div>

              <div className="border-t border-[#E2E8E5]" />

              <div className="flex items-center justify-between gap-3">

                <span className="text-sm font-medium text-[#142D2A]">
                  Remaining Due
                </span>

                <span
                  className={`text-lg font-bold ${
                    remainingDue > 0
                      ? "text-[#DC2626]"
                      : "text-[#166534]"
                  }`}
                >
                  {currency(remainingDue)}
                </span>

              </div>

              {validAmount && remainingDue === 0 && (
                <div className="flex items-center gap-2 rounded-lg bg-[#DCFCE7] p-3 text-xs font-medium text-[#166534]">
                  <CheckCircle2 size={17} />

                  This payment will fully settle the bill.
                </div>
              )}

            </div>

            {/* ERROR MESSAGE */}

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-3">

                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0 text-[#DC2626]"
                />

                <p className="text-xs leading-relaxed text-[#DC2626]">
                  {error}
                </p>

              </div>
            )}

          </div>

          {/* FOOTER */}

          <div className="flex gap-3 border-t border-[#E2E8E5] bg-white p-5">

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-[#E2E8E5] px-4 py-3 text-sm font-semibold text-[#64748B] hover:bg-[#F5F9F8] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                loading ||
                !validAmount ||
                verificationRequired
              }
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />

                  Recording...
                </>
              ) : (
                <>
                  <Wallet size={18} />

                  Record Payment
                </>
              )}
            </button>

          </div>

        </form>

      </div>

    </div>,

    document.body
  );
}