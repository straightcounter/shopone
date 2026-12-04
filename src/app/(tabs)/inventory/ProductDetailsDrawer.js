"use client";

import { useEffect, useState } from "react";
import { Package, Pencil, History, AlertCircle } from "lucide-react";

import { getProductDetails } from "@/app/actions/inventory";
import DetailsDrawer from "@/components/DetailsDrawer";

const currency = (value) =>
  value == null
    ? "Not set"
    : Number(value).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
      });

export default function ProductDetailsDrawer({
  open,
  productId,
  onClose,
  onEdit,
}) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!open || !productId) return;

    let cancelled = false;

    async function loadProduct() {
      setLoading(true);
      setError("");
      setProduct(null);

      try {
        const result = await getProductDetails(productId);

        if (cancelled) return;

        if (!result.success) {
          setError(result.message);
          return;
        }

        setProduct(result.data);
      } catch {
        if (!cancelled) {
          setError("Unable to load product details.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProduct();

    return () => {
      cancelled = true;
    };
  }, [open, productId, retry]);

  const current = product?.id === productId ? product : null;

  const stock = Number(current?.stock_quantity || 0);
  const cost = Number(current?.average_purchase_cost || 0);

  const profit =
    current?.selling_price == null
      ? null
      : Number(current.selling_price) - cost;

  const stats = [
    {
      label: "Available Stock",
      value: `${stock} pcs`,
      color: "text-[#0F766E]",
    },
    {
      label: "Avg. Purchase Cost",
      value: currency(cost),
      color: "text-[#142D2A]",
    },
    {
      label: "Selling Price",
      value: currency(current?.selling_price),
      color: "text-[#0F766E]",
    },
    {
      label: "Est. Gross Profit / Unit",
      value: currency(profit),
      color:
        profit == null
          ? "text-[#64748B]"
          : profit < 0
            ? "text-[#DC2626]"
            : "text-[#166534]",
    },
  ];

  return (
    <DetailsDrawer
      open={open}
      onClose={onClose}
      title="Product Details"
      subtitle={current?.product_code || "Inventory information"}
      footer={
        <button
          type="button"
          disabled={!current || loading}
          onClick={() => onEdit(current)}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] text-sm font-semibold text-white hover:bg-[#115E59] disabled:opacity-50"
        >
          <Pencil size={16} />
          Edit Product
        </button>
      }
    >
      {loading ? (
        <div className="animate-pulse space-y-4">
          <div className="h-28 rounded-2xl bg-[#E2E8E5]" />

          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-24 rounded-xl bg-[#E2E8E5]" />
            ))}
          </div>

          <div className="h-24 rounded-xl bg-[#E2E8E5]" />
          <div className="h-40 rounded-xl bg-[#E2E8E5]" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-[#E2E8E5] bg-white p-6 text-center">
          <AlertCircle size={28} className="mx-auto text-[#DC2626]" />

          <p className="mt-3 text-sm text-[#64748B]">{error}</p>

          <button
            type="button"
            onClick={() => setRetry((value) => value + 1)}
            className="mt-4 rounded-lg bg-[#CCFBF1] px-4 py-2 text-sm font-semibold text-[#0F766E]"
          >
            Try Again
          </button>
        </div>
      ) : current ? (
        <div className="space-y-5">
          {/* Product Information */}

          <div className="flex items-center gap-4 rounded-2xl border border-[#E2E8E5] bg-white p-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#CCFBF1] text-[#0F766E]">
              <Package size={32} />
            </div>

            <div>
              <h3 className="font-bold text-[#142D2A]">{current.name}</h3>

              <p className="mt-1 text-sm text-[#64748B]">
                {current.category || "Uncategorized"}
              </p>

              <p
                className={`mt-2 text-xs font-semibold ${
                  stock <= 0
                    ? "text-[#DC2626]"
                    : stock <= 5
                      ? "text-[#B45309]"
                      : "text-[#166534]"
                }`}
              >
                {stock <= 0
                  ? "Out of Stock"
                  : stock <= 5
                    ? "Low Stock"
                    : "In Stock"}
              </p>
            </div>
          </div>

          {/* Product Stats */}

          <div className="grid grid-cols-2 gap-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-[#E2E8E5] bg-white p-4"
              >
                <p className="text-xs text-[#64748B]">{stat.label}</p>

                <h3
                  className={`mt-2 break-words text-xl font-bold ${stat.color}`}
                >
                  {stat.value}
                </h3>
              </div>
            ))}
          </div>

          {/* Inventory Value */}

          <div className="rounded-2xl border border-[#E2E8E5] bg-white p-4">
            <p className="text-sm text-[#64748B]">Current Inventory Value</p>

            <h3 className="mt-2 text-2xl font-bold text-[#0F766E]">
              {currency(stock * cost)}
            </h3>
          </div>

          {/* Purchase History */}

          <section>
            <div className="mb-3 flex items-center gap-2">
              <History size={18} className="text-[#0F766E]" />

              <h3 className="font-semibold text-[#142D2A]">Purchase History</h3>
            </div>

            {!current.purchase_history?.length ? (
              <div className="rounded-xl border border-dashed border-[#E2E8E5] bg-white p-6 text-center">
                <History size={25} className="mx-auto text-[#94A3B8]" />

                <p className="mt-3 text-sm font-medium text-[#142D2A]">
                  No purchase history
                </p>

                <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                  No supplier purchases have been recorded for this product yet.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {current.purchase_history.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#E2E8E5] bg-white p-4"
                  >
                    <div className="flex justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[#0F766E]">
                          {item.purchases?.purchase_number}
                        </p>

                        <p className="mt-1 text-xs text-[#64748B]">
                          {item.purchases?.suppliers?.name ||
                            "Unknown Supplier"}
                        </p>

                        <p className="mt-1 text-xs text-[#64748B]">
                          {item.purchases?.purchase_date}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-semibold text-[#142D2A]">
                          {item.quantity} pcs
                        </p>

                        <p className="mt-1 text-xs text-[#64748B]">
                          {currency(item.purchase_price)} / unit
                        </p>

                        <p className="mt-1 text-sm font-bold text-[#0F766E]">
                          {currency(item.line_total)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : null}
    </DetailsDrawer>
  );
}
