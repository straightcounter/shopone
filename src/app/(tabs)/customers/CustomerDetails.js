
"use client";

import { useEffect, useState } from "react";
import {
  X,
  UserRound,
  Wallet,
  MessageCircle,
  Loader2,
} from "lucide-react";

import { getCustomerDetails } from "@/app/actions/customers";
import ReceivePaymentModal from "./ReceivePaymentModal";

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
      })
    : "-";

export default function CustomerDetails({ customerId, onClose }) {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPayment, setShowPayment] = useState(false);
  const [tab, setTab] = useState("bills");

  async function loadCustomer() {
    setLoading(true);
    setError("");

    try {
      const result = await getCustomerDetails(customerId);

      if (result.success) {
        setCustomer(result.data);
      } else {
        setError(result.message);
      }
    } catch {
      setError("Unable to load customer details.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCustomer();
  }, [customerId]);

  function sendReminder() {
    const message = `Hello ${customer.name}, this is a friendly reminder that your pending payment is ${money(
      customer.pending_amount
    )}. Kindly clear the outstanding amount at your convenience. Thank you!`;

    const phone = customer.phone.replace(/\D/g, "");

    window.open(
      `https://wa.me/91${phone}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  const payments = (customer?.sales || [])
    .flatMap((sale) =>
      (sale.payments || []).map((payment) => ({
        ...payment,
        invoice_number: sale.invoice_number,
      }))
    )
    .sort(
      (a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
    );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm">

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Customer details"
        className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-[#F5F9F8] shadow-xl"
      >

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E2E8E5] bg-white p-5">
          <h2 className="text-lg font-bold text-[#142D2A]">
            Customer Details
          </h2>

          <button
            aria-label="Close"
            onClick={onClose}
            className="text-[#64748B]"
          >
            <X size={22} />
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-[#0F766E]" />
          </div>
        ) : error ? (
          <p role="alert" className="p-6 text-red-700">
            {error}
          </p>
        ) : customer && (
          <div className="space-y-5 p-4 sm:p-6">

            {/* CUSTOMER PROFILE */}

            <div className="flex items-center gap-4 rounded-2xl border border-[#E2E8E5] bg-white p-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0F766E]">
                <UserRound size={26} />
              </div>

              <div>
                <h3 className="text-lg font-bold text-[#142D2A]">
                  {customer.name}
                </h3>

                <p className="text-sm text-[#64748B]">
                  {customer.phone}
                </p>

                {customer.address && (
                  <p className="mt-1 text-xs text-[#64748B]">
                    {customer.address}
                  </p>
                )}
              </div>
            </div>

            {/* STATISTICS */}

            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  label: "Total Bills",
                  value: customer.total_orders,
                },
                {
                  label: "Total Purchase",
                  value: money(customer.total_purchase),
                },
                {
                  label: "Total Paid",
                  value: money(customer.total_paid),
                },
                {
                  label: "Pending Amount",
                  value: money(customer.pending_amount),
                  pending: true,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-[#E2E8E5] bg-white p-4"
                >
                  <p className="text-xs text-[#64748B]">
                    {stat.label}
                  </p>

                  <p className={`mt-2 text-xl font-bold ${
                    stat.pending
                      ? "text-[#B45309]"
                      : "text-[#142D2A]"
                  }`}>
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* PAYMENT ACTIONS */}

            {customer.pending_amount > 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  onClick={() => setShowPayment(true)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] py-3 text-sm font-medium text-white"
                >
                  <Wallet size={18} />
                  Receive Payment
                </button>

                <button
                  onClick={sendReminder}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#CCFBF1] py-3 text-sm font-medium text-[#0F766E]"
                >
                  <MessageCircle size={18} />
                  WhatsApp Reminder
                </button>
              </div>
            )}

            {/* HISTORY TABS */}

            <div className="overflow-hidden rounded-2xl border border-[#E2E8E5] bg-white">

              <div className="flex gap-2 border-b border-[#E2E8E5] p-3">
                {[
                  { value: "bills", label: "Purchase History" },
                  { value: "payments", label: "Payment History" },
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => setTab(item.value)}
                    className={`rounded-lg px-3 py-2 text-sm font-medium ${
                      tab === item.value
                        ? "bg-[#CCFBF1] text-[#0F766E]"
                        : "text-[#64748B]"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {tab === "bills" ? (
                <div className="divide-y divide-[#E2E8E5]">
                  {customer.sales.map((sale) => (
                    <div key={sale.id} className="p-4">

                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[#142D2A]">
                            {sale.invoice_number}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {formatDate(sale.sale_date)}
                          </p>
                        </div>

                        <span className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                          sale.pending_amount > 0
                            ? "bg-[#FEF3C7] text-[#B45309]"
                            : "bg-[#DCFCE7] text-[#166534]"
                        }`}>
                          {sale.pending_amount === 0
                            ? "Paid"
                            : Number(sale.paid_amount) > 0
                              ? "Partial"
                              : "Unpaid"}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-[#F5F9F8] p-3">
                        <div>
                          <p className="text-xs text-[#64748B]">
                            Bill Total
                          </p>
                          <p className="mt-1 text-sm font-semibold">
                            {money(sale.total_amount)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-[#64748B]">
                            Paid
                          </p>
                          <p className="mt-1 text-sm font-semibold text-[#166534]">
                            {money(sale.paid_amount)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-[#64748B]">
                            Pending
                          </p>
                          <p className="mt-1 text-sm font-semibold text-[#B45309]">
                            {money(sale.pending_amount)}
                          </p>
                        </div>
                      </div>

                      <details className="mt-3 text-sm">
                        <summary className="cursor-pointer font-medium text-[#0F766E]">
                          View Purchased Items
                        </summary>

                        <div className="mt-3 space-y-2">
                          {(sale.sale_items || []).map((item) => (
                            <div
                              key={item.id}
                              className="flex justify-between gap-2 text-[#64748B]"
                            >
                              <span>
                                {item.products?.name || "Product"}
                                {" × "}
                                {item.quantity}
                              </span>

                              <span>
                                {money(
                                  item.quantity * item.selling_price
                                )}
                              </span>
                            </div>
                          ))}
                        </div>
                      </details>
                    </div>
                  ))}

                  {customer.sales.length === 0 && (
                    <p className="p-8 text-center text-sm text-[#64748B]">
                      No purchases yet.
                    </p>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-[#E2E8E5]">
                  {payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between gap-3 p-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#142D2A]">
                          {payment.invoice_number}
                        </p>

                        <p className="mt-1 text-xs text-[#64748B]">
                          {formatDate(payment.payment_date)}
                          {" · "}
                          {payment.payment_method}
                        </p>
                      </div>

                      <p className="font-semibold text-[#166534]">
                        +{money(payment.amount)}
                      </p>
                    </div>
                  ))}

                  {payments.length === 0 && (
                    <p className="p-8 text-center text-sm text-[#64748B]">
                      No payments recorded.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {showPayment && customer && (
        <ReceivePaymentModal
          customer={customer}
          onClose={() => setShowPayment(false)}
          onSuccess={() => {
            setShowPayment(false);
            loadCustomer();
          }}
        />
      )}
    </div>
  );
}