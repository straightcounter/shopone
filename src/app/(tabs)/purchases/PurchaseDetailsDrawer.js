"use client";

import { useEffect, useState } from "react";

import {
  Truck,
  Phone,
  CalendarDays,
  MapPin,
  Package,
  AlertCircle,
  Wallet,
  RefreshCw,
} from "lucide-react";

import { getPurchaseDetails } from "@/app/actions/purchases";
import DetailsDrawer from "@/components/DetailsDrawer";

const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const paymentMethods = {
  cash: "Cash",
  upi: "UPI",
  bank_transfer: "Bank Transfer",
  cheque: "Cheque",
};

const paymentStatuses = {
  paid: {
    label: "Paid",
    className: "bg-[#DCFCE7] text-[#166534]",
  },
  partial: {
    label: "Partially Paid",
    className: "bg-[#FEF3C7] text-[#B45309]",
  },
  unpaid: {
    label: "Unpaid",
    className: "bg-red-100 text-red-700",
  },
};

export default function PurchaseDetailsDrawer({ open, purchaseId, onClose }) {
  const [purchase, setPurchase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!open || !purchaseId) return;

    let cancelled = false;

    async function fetchDetails() {
      setLoading(true);
      setError("");
      setPurchase(null);

      try {
        const result = await getPurchaseDetails(purchaseId);

        if (cancelled) return;

        if (!result.success) {
          setError(result.message);
          return;
        }

        setPurchase(result.data);
      } catch {
        if (!cancelled) {
          setError("Unable to load purchase details.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchDetails();

    return () => {
      cancelled = true;
    };
  }, [open, purchaseId, retry]);

  const status =
    paymentStatuses[purchase?.payment_status] || paymentStatuses.unpaid;

  const currentPurchase = purchase?.id === purchaseId ? purchase : null;

  return (
    <DetailsDrawer
      open={open}
      onClose={onClose}
      title="Purchase Details"
      subtitle={currentPurchase?.purchase_number || "Purchase information"}
      footer={
        <button
          type="button"
          onClick={onClose}
          className="h-11 w-full rounded-xl border border-[#E2E8E5] bg-white text-sm font-semibold text-[#142D2A] transition-colors hover:bg-[#F5F9F8]"
        >
          Close Details
        </button>
      }
    >
      {/* Loading State */}

      {loading ? (
        <PurchaseDetailsSkeleton />
      ) : error ? (
        /* Error State */

        <div className="flex flex-col items-center rounded-2xl border border-[#E2E8E5] bg-white p-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-500">
            <AlertCircle size={24} />
          </div>

          <h3 className="mt-4 font-semibold text-[#142D2A]">
            Unable to load details
          </h3>

          <p className="mt-2 text-sm text-[#64748B]">{error}</p>

          <button
            type="button"
            onClick={() => setRetry((prev) => prev + 1)}
            className="mt-5 flex items-center gap-2 rounded-xl bg-[#CCFBF1] px-4 py-2.5 text-sm font-semibold text-[#0F766E]"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      ) : currentPurchase ? (
        <div className="space-y-5">
          {/* Payment Status */}

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#64748B]">
              Payment Status
            </span>

            <span
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${status.className}`}
            >
              {status.label}
            </span>
          </div>

          {/* Supplier Information */}

          <section className="rounded-2xl border border-[#E2E8E5] bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
                <Truck size={24} />
              </div>

              <div>
                <p className="text-xs text-[#64748B]">Supplier</p>

                <h3 className="mt-0.5 font-semibold text-[#142D2A]">
                  {purchase.suppliers?.name || "Unknown Supplier"}
                </h3>
              </div>
            </div>

            <div className="mt-4 space-y-3 border-t border-[#E2E8E5] pt-4">
              {purchase.suppliers?.phone && (
                <div className="flex items-center gap-3 text-sm text-[#64748B]">
                  <Phone size={16} className="shrink-0" />
                  {purchase.suppliers.phone}
                </div>
              )}

              {purchase.suppliers?.address && (
                <div className="flex items-start gap-3 text-sm text-[#64748B]">
                  <MapPin size={16} className="mt-0.5 shrink-0" />
                  {purchase.suppliers.address}
                </div>
              )}

              <div className="flex items-center gap-3 text-sm text-[#64748B]">
                <CalendarDays size={16} className="shrink-0" />

                {formatDate(purchase.purchase_date)}
              </div>
            </div>
          </section>

          {/* Purchased Items */}

          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-[#142D2A]">Purchased Items</h3>

              <span className="text-xs text-[#64748B]">
                {purchase.item_count} products · {purchase.total_quantity} units
              </span>
            </div>

            <div className="space-y-3">
              {(purchase.purchase_items || []).map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#E2E8E5] bg-white p-4"
                >
                  {/* Product Information */}

                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
                      <Package size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="break-words text-sm font-semibold text-[#142D2A]">
                        {item.products?.name || "Unknown Product"}
                      </h4>

                      <p className="mt-1 text-xs text-[#64748B]">
                        {item.products?.product_code || "—"}
                        {" · "}
                        {item.products?.category || "Uncategorized"}
                      </p>
                    </div>
                  </div>

                  {/* Product Pricing */}

                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#E2E8E5] pt-3">
                    <div>
                      <p className="text-xs text-[#64748B]">Quantity</p>

                      <p className="mt-1 text-sm font-semibold text-[#142D2A]">
                        {item.quantity} pcs
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#64748B]">Unit Cost</p>

                      <p className="mt-1 text-sm font-semibold text-[#142D2A]">
                        {formatCurrency(item.purchase_price)}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-[#64748B]">Total</p>

                      <p className="mt-1 break-words text-sm font-bold text-[#0F766E]">
                        {formatCurrency(item.line_total)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {purchase.purchase_items?.length === 0 && (
                <div className="rounded-xl border border-[#E2E8E5] bg-white p-5 text-center text-sm text-[#64748B]">
                  No purchase items found.
                </div>
              )}
            </div>
          </section>

          {/* Payment Summary */}

          <section>
            <div className="mb-3 flex items-center gap-2">
              <Wallet size={18} className="text-[#0F766E]" />

              <h3 className="font-semibold text-[#142D2A]">Payment Summary</h3>
            </div>

            <div className="space-y-4 rounded-2xl border border-[#E2E8E5] bg-white p-4">
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-[#64748B]">Total Purchase Amount</span>

                <span className="font-semibold text-[#142D2A]">
                  {formatCurrency(purchase.total_amount)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-[#64748B]">Amount Paid</span>

                <span className="font-semibold text-[#166534]">
                  {formatCurrency(purchase.paid_amount)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-[#64748B]">Payment Method</span>

                <span className="font-medium text-[#142D2A]">
                  {paymentMethods[purchase.payment_method] ||
                    purchase.payment_method ||
                    "Not Paid"}
                </span>
              </div>

              <div className="border-t border-[#E2E8E5]" />

              <div
                className={`flex items-center justify-between gap-3 rounded-xl p-4 ${
                  purchase.due_amount > 0
                    ? "bg-[#FEF3C7] text-[#B45309]"
                    : "bg-[#DCFCE7] text-[#166534]"
                }`}
              >
                <span className="text-sm font-medium">Outstanding Due</span>

                <span className="text-xl font-bold">
                  {formatCurrency(purchase.due_amount)}
                </span>
              </div>
            </div>
          </section>
        </div>
      ) : (
        <PurchaseDetailsSkeleton />
      )}
    </DetailsDrawer>
  );
}

// LOADING SKELETON

function PurchaseDetailsSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="flex justify-between">
        <div className="h-4 w-28 rounded bg-[#E2E8E5]" />
        <div className="h-6 w-20 rounded-lg bg-[#E2E8E5]" />
      </div>

      <div className="space-y-4 rounded-2xl border border-[#E2E8E5] bg-white p-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-[#E2E8E5]" />

          <div className="space-y-2">
            <div className="h-3 w-16 rounded bg-[#E2E8E5]" />
            <div className="h-4 w-32 rounded bg-[#E2E8E5]" />
          </div>
        </div>

        <div className="h-3 w-40 rounded bg-[#E2E8E5]" />
        <div className="h-3 w-28 rounded bg-[#E2E8E5]" />
      </div>

      <div className="h-5 w-32 rounded bg-[#E2E8E5]" />

      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="space-y-4 rounded-2xl border border-[#E2E8E5] bg-white p-4"
        >
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-[#E2E8E5]" />

            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 rounded bg-[#E2E8E5]" />
              <div className="h-3 w-1/2 rounded bg-[#E2E8E5]" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-[#E2E8E5] pt-4">
            <div className="h-8 rounded bg-[#E2E8E5]" />
            <div className="h-8 rounded bg-[#E2E8E5]" />
            <div className="h-8 rounded bg-[#E2E8E5]" />
          </div>
        </div>
      ))}

      <div className="h-40 rounded-2xl border border-[#E2E8E5] bg-white" />
    </div>
  );
}
