"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import toast from "react-hot-toast";

import {
  UserRound,
  Package,
  Wallet,
  Loader2,
  AlertCircle,
  ArrowLeftRight,
  Download,
  MessageCircle,
} from "lucide-react";

import { getBillDetails } from "@/app/actions/billing";
import DetailsDrawer from "@/components/DetailsDrawer";
import { useRouter } from "next/navigation";
import ReceivePaymentModal from "./ReceivePaymentModal";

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

export default function BillDetailsDrawer({ open, billId, onClose }) {
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const router = useRouter();
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  // ==========================================
  // FETCH BILL DETAILS
  // ==========================================

  useEffect(() => {
    if (!open || !billId) return;

    let cancelled = false;

    async function fetchBill() {
      setLoading(true);
      setError("");
      setBill(null);

      try {
        const result = await getBillDetails(billId);

        if (cancelled) return;

        if (!result.success) {
          setError(result.message || "Unable to fetch bill details.");
          return;
        }

        setBill(result.data);
      } catch {
        if (!cancelled) {
          setError("Unable to fetch bill details.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchBill();

    return () => {
      cancelled = true;
    };
  }, [open, billId, retry]);

  const currentBill = bill?.id === billId ? bill : null;

  // ==========================================
  // BILL ACTION HANDLERS
  // ==========================================

  function handleReceivePayment() {
    if (!currentBill) return;

    if (Number(currentBill.due_amount) <= 0) {
      toast.error("This bill is already fully paid.");
      return;
    }

    setPaymentModalOpen(true);
  }

  function handlePaymentSuccess() {
    setPaymentModalOpen(false);
    setLoading(true);

    // Refresh bill details
    setRetry((prev) => prev + 1);

    // Refresh All Bills table and statistics
    router.refresh();
  }

  function handleDownloadBill() {
    toast("Invoice PDF will be available soon.");
  }

  function handleShareWhatsApp() {
    if (!currentBill) return;

    let phone = String(currentBill.customer_phone || "").replace(/\D/g, "");

    if (phone.length === 10) {
      phone = `91${phone}`;
    }

    if (phone && !/^[1-9]\d{7,14}$/.test(phone)) {
      toast.error("Invalid customer mobile number.");
      return;
    }

    const invoiceUrl = `${window.location.origin}/customer/${currentBill.id}`;

    const message = [
      `Hello ${currentBill.customer_name || "Customer"}! `,
      "",
      "Thank you for shopping with us.",
      "",
      `Invoice: ${currentBill.invoice_number}`,
      `Total Amount: ${currency(currentBill.total_amount)}`,
      "",
      "View and download your invoice:",
      invoiceUrl,
      "",
      "Thank you! Visit us again.",
    ].join("\n");

    const whatsappUrl = phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  }

  useEffect(() => {
    setPaymentModalOpen(false);
  }, [open, billId]);

  return (
    <>
      <DetailsDrawer
        open={open}
        onClose={onClose}
        title="Bill Details"
        subtitle={
          currentBill
            ? `${currentBill.invoice_number} · ${formatDate(
                currentBill.sale_date,
              )}`
            : "View invoice information"
        }
        // ==========================================
        // DRAWER FOOTER
        // ==========================================

        footer={
          currentBill && !loading && !error ? (
            <div className="space-y-2.5">
              {/* RECEIVE REMAINING PAYMENT */}

              {Number(currentBill.due_amount) > 0 && (
                <button
                  type="button"
                  onClick={handleReceivePayment}
                  className="flex w-full items-center justify-between gap-3 rounded-xl bg-[#0F766E] px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#115E59]"
                >
                  <span className="flex items-center gap-2">
                    <Wallet size={19} />
                    Receive Payment
                  </span>

                  <span className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold">
                    {currency(currentBill.due_amount)}
                  </span>
                </button>
              )}

              {/* EXCHANGE PRODUCT */}

              {currentBill.sale_items?.length > 0 && (
                <Link
                  href={`/bills/exchange/${currentBill.id}`}
                  onClick={onClose}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#99F6E4] bg-[#CCFBF1] px-4 py-3 text-sm font-semibold text-[#0F766E] transition-colors hover:bg-[#99F6E4]"
                >
                  <ArrowLeftRight size={18} />
                  Exchange Product
                </Link>
              )}

              {/* DOWNLOAD AND SHARE */}

              <div className="grid grid-cols-2 gap-2.5">
                {/* DOWNLOAD BILL */}

                <button
                  type="button"
                  onClick={handleDownloadBill}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#E2E8E5] bg-white px-3 py-3 text-xs font-semibold text-[#142D2A] transition-colors hover:border-[#0F766E] hover:bg-[#F5F9F8] sm:text-sm"
                >
                  <Download size={17} className="shrink-0" />
                  Download Bill
                </button>

                {/* SHARE WHATSAPP */}

                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] px-3 py-3 text-xs font-semibold text-[#166534] transition-colors hover:bg-[#BBF7D0] sm:text-sm"
                >
                  <MessageCircle size={17} className="shrink-0" />
                  Share WhatsApp
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl border border-[#E2E8E5] bg-white px-4 py-3 text-sm font-medium text-[#142D2A] hover:bg-[#F5F9F8]"
            >
              Close
            </button>
          )
        }
      >
        {/* LOADING STATE */}

        {loading || (!currentBill && !error) ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
            <Loader2 size={30} className="animate-spin text-[#0F766E]" />

            <p className="text-sm text-[#64748B]">Loading bill details...</p>
          </div>
        ) : error ? (
          /* ERROR STATE */

          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <AlertCircle size={32} className="text-[#DC2626]" />

            <p className="text-sm text-[#DC2626]">{error}</p>

            <button
              type="button"
              onClick={() => setRetry((prev) => prev + 1)}
              className="rounded-lg bg-[#0F766E] px-4 py-2 text-sm text-white hover:bg-[#115E59]"
            >
              Try Again
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* ==========================================
              CUSTOMER INFORMATION
          ========================================== */}

            <section className="rounded-xl border border-[#E2E8E5] bg-[#F5F9F8] p-4">
              <div className="flex items-center gap-2">
                <UserRound size={18} className="text-[#0F766E]" />

                <h3 className="text-sm font-semibold text-[#142D2A]">
                  Customer Information
                </h3>
              </div>

              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-[#142D2A]">
                    {currentBill.customer_name}
                  </p>

                  <p className="mt-1 text-sm text-[#64748B]">
                    {currentBill.customer_phone || "Walk-in sale"}
                  </p>

                  {currentBill.customers?.address && (
                    <p className="mt-1 text-xs text-[#64748B]">
                      {currentBill.customers.address}
                    </p>
                  )}
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    currentBill.payment_status === "paid"
                      ? "bg-[#DCFCE7] text-[#166534]"
                      : currentBill.payment_status === "partial"
                        ? "bg-[#FEF3C7] text-[#B45309]"
                        : "bg-[#FEE2E2] text-[#DC2626]"
                  }`}
                >
                  {currentBill.payment_status}
                </span>
              </div>
            </section>

            {/* ==========================================
              PURCHASED PRODUCTS
          ========================================== */}

            <section>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-[#142D2A]">
                  Purchased Products
                </h3>

                <span className="text-xs text-[#64748B]">
                  {currentBill.total_quantity} units
                </span>
              </div>

              <div className="mt-3 divide-y divide-[#E2E8E5] rounded-xl border border-[#E2E8E5]">
                {(currentBill.sale_items || []).map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-3">
                    <div className="rounded-lg bg-[#CCFBF1] p-3 text-[#0F766E]">
                      <Package size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#142D2A]">
                        {item.products?.name || "Product"}
                      </p>

                      <p className="mt-1 text-xs text-[#64748B]">
                        {item.products?.product_code || "—"}
                      </p>

                      <p className="mt-1 text-xs text-[#64748B]">
                        {item.quantity} × {currency(item.selling_price)}
                      </p>
                    </div>

                    <p className="whitespace-nowrap text-sm font-semibold text-[#0F766E]">
                      {currency(
                        Number(item.quantity) * Number(item.selling_price),
                      )}
                    </p>
                  </div>
                ))}

                {!currentBill.sale_items?.length && (
                  <p className="p-5 text-center text-sm text-[#64748B]">
                    No products found.
                  </p>
                )}
              </div>
            </section>

            {/* ==========================================
              PAYMENT SUMMARY
          ========================================== */}

            <section className="space-y-4 rounded-xl border border-[#E2E8E5] p-4">
              <h3 className="font-semibold text-[#142D2A]">Payment Summary</h3>

              {/* SUBTOTAL */}

              <div className="flex justify-between text-sm">
                <span className="text-[#64748B]">Subtotal</span>

                <span className="font-medium text-[#142D2A]">
                  {currency(currentBill.subtotal)}
                </span>
              </div>

              {/* DISCOUNT */}

              <div className="flex justify-between text-sm">
                <span className="text-[#64748B]">Discount</span>

                <span className="font-medium text-[#B45309]">
                  - {currency(currentBill.discount)}
                </span>
              </div>

              {/* TOTAL BILL */}

              <div className="flex items-center justify-between rounded-lg bg-[#CCFBF1] p-4">
                <span className="font-semibold text-[#0F766E]">Total Bill</span>

                <span className="text-xl font-bold text-[#0F766E]">
                  {currency(currentBill.total_amount)}
                </span>
              </div>

              {/* AMOUNT RECEIVED */}

              <div className="flex justify-between text-sm">
                <span className="text-[#64748B]">Amount Received</span>

                <span className="font-semibold text-[#166534]">
                  {currency(currentBill.paid_amount)}
                </span>
              </div>

              {/* OUTSTANDING DUE */}

              <div className="flex justify-between text-sm">
                <span className="text-[#64748B]">Outstanding Due</span>

                <span
                  className={`font-semibold ${
                    Number(currentBill.due_amount) > 0
                      ? "text-[#DC2626]"
                      : "text-[#166534]"
                  }`}
                >
                  {currency(currentBill.due_amount)}
                </span>
              </div>

              {/* PENDING PAYMENT NOTICE */}

              {Number(currentBill.due_amount) > 0 && (
                <div className="flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FEF3C7] p-3">
                  <AlertCircle
                    size={17}
                    className="mt-0.5 shrink-0 text-[#B45309]"
                  />

                  <p className="text-xs leading-relaxed text-[#B45309]">
                    This bill has a pending payment of{" "}
                    <span className="font-semibold">
                      {currency(currentBill.due_amount)}
                    </span>
                    . Use Receive Payment to record the remaining amount.
                  </p>
                </div>
              )}
            </section>

            {/* ==========================================
              PAYMENT HISTORY
          ========================================== */}

            <section>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-[#142D2A]">
                  Payment History
                </h3>

                <span className="text-xs text-[#64748B]">
                  {currentBill.payments?.length || 0} payments
                </span>
              </div>

              <div className="mt-3 divide-y divide-[#E2E8E5] rounded-xl border border-[#E2E8E5]">
                {(currentBill.payments || [])
                  .slice()
                  .sort((a, b) => b.payment_date.localeCompare(a.payment_date))
                  .map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center gap-3 p-3"
                    >
                      <div className="rounded-lg bg-[#DCFCE7] p-2.5 text-[#166534]">
                        <Wallet size={19} />
                      </div>

                      <div className="flex-1">
                        <p className="text-sm font-medium uppercase text-[#142D2A]">
                          {payment.payment_method}
                        </p>

                        <p className="mt-1 text-xs text-[#64748B]">
                          {formatDate(payment.payment_date)}
                        </p>
                      </div>

                      <p className="text-sm font-semibold text-[#166534]">
                        {currency(payment.amount)}
                      </p>
                    </div>
                  ))}

                {!currentBill.payments?.length && (
                  <p className="p-5 text-center text-sm text-[#64748B]">
                    No payments recorded.
                  </p>
                )}
              </div>
            </section>
          </div>
        )}
      </DetailsDrawer>

      {open && paymentModalOpen && currentBill && (
        <ReceivePaymentModal
          key={currentBill.id}
          bill={currentBill}
          onClose={() => {
            setPaymentModalOpen(false);
            setLoading(true);
            setRetry((prev) => prev + 1);
            router.refresh();
          }}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </>
  );
}
