"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { PackagePlus, Pencil, X, Info } from "lucide-react";
import toast from "react-hot-toast";
import { createProduct, updateProduct } from "@/app/actions/inventory";


const categories = [
  "Shirts",
  "T-Shirts",
  "Jeans",
  "Trousers",
  "Jackets",
  "Hoodies",
  "Shorts",
  "Other",
];

const inputClass =
  "mt-1.5 h-11 w-full rounded-xl border border-[#E2E8E5] bg-white px-3 text-sm text-[#142D2A] outline-none transition-all focus:border-[#0F766E] focus:ring-2 focus:ring-[#CCFBF1]";

export default function ProductModal({ product, onClose }) {
  const router = useRouter();
  const isEdit = Boolean(product);

  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: product?.name || "",
    category: product?.category || "",
    stock_quantity: product?.stock_quantity ?? "",
    average_purchase_cost: product?.average_purchase_cost ?? "",
    selling_price: product?.selling_price ?? "",
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    function handleEscape(e) {
      if (e.key === "Escape" && !loading) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => document.removeEventListener("keydown", handleEscape);
  }, [loading, onClose]);

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    const toastId = toast.loading(
      isEdit ? "Updating product..." : "Adding product...",
    );

    try {
      const result = isEdit
        ? await updateProduct(product.id, form)
        : await createProduct(form);

      if (!result.success) {
        toast.error(result.message, { id: toastId });
        return;
      }

      toast.success(
        isEdit
          ? "Product updated successfully."
          : "Product added successfully.",
        { id: toastId },
      );

      router.refresh();
      onClose();
    } catch {
      toast.error("Something went wrong.", {
        id: toastId,
      });
    } finally {
      setLoading(false);
    }
  }

  if (!mounted) return null;

  const categoryOptions = [
    ...new Set([
      ...categories,
      ...(product?.category ? [product.category] : []),
    ]),
  ];

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div
        onClick={() => !loading && onClose()}
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? "Edit Product" : "Add Product"}
        className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}

        <div className="flex items-center gap-3 border-b border-[#E2E8E5] p-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
            {isEdit ? <Pencil size={22} /> : <PackagePlus size={24} />}
          </div>

          <div className="flex-1">
            <h2 className="text-lg font-bold text-[#142D2A]">
              {isEdit ? "Edit Product" : "Add Product"}
            </h2>

            <p className="mt-1 text-xs text-[#64748B]">
              {isEdit
                ? "Update product information"
                : "Add existing stock to inventory"}
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 text-[#64748B] hover:bg-[#F5F9F8]"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <fieldset disabled={loading} className="space-y-4 p-5">
            {/* Product Name */}

            <label className="block text-sm font-medium text-[#142D2A]">
              Product Name *
              <input
                required
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="e.g. White Collar Shirt"
                className={inputClass}
              />
            </label>

            {/* Category */}

            <label className="block text-sm font-medium text-[#142D2A]">
              Category *
              <select
                required
                value={form.category}
                onChange={(e) => updateField("category", e.target.value)}
                className={inputClass}
              >
                <option value="">Select category</option>

                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            {/* Stock and Cost */}

            {!isEdit && (
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm font-medium text-[#142D2A]">
                  Opening Stock *
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={form.stock_quantity}
                    onChange={(e) =>
                      updateField("stock_quantity", e.target.value)
                    }
                    placeholder="0"
                    className={inputClass}
                  />
                </label>

                <label className="text-sm font-medium text-[#142D2A]">
                  Purchase Cost (₹) *
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.average_purchase_cost}
                    onChange={(e) =>
                      updateField("average_purchase_cost", e.target.value)
                    }
                    placeholder="0.00"
                    className={inputClass}
                  />
                </label>
              </div>
            )}

            {/* Selling Price */}

            <label className="block text-sm font-medium text-[#142D2A]">
              Selling Price (₹)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.selling_price}
                onChange={(e) => updateField("selling_price", e.target.value)}
                placeholder="Optional"
                className={inputClass}
              />
            </label>

            {/* Stock Value Preview */}

            {!isEdit && (
              <div className="flex items-center justify-between rounded-xl border border-[#E2E8E5] bg-[#F5F9F8] p-4">
                <span className="text-sm text-[#64748B]">
                  Opening Stock Value
                </span>

                <span className="font-bold text-[#0F766E]">
                  {(
                    Number(form.stock_quantity || 0) *
                    Number(form.average_purchase_cost || 0)
                  ).toLocaleString("en-IN", {
                    style: "currency",
                    currency: "INR",
                  })}
                </span>
              </div>
            )}

            <div className="flex items-start gap-3 rounded-xl bg-[#F0FDFA] p-3 text-[#0F766E]">
              <Info size={18} className="mt-0.5 shrink-0" />

              <p className="text-xs leading-relaxed">
                {isEdit
                  ? "Stock quantity and average purchase cost cannot be edited here."
                  : "Opening stock is added directly to inventory without creating a purchase record or supplier dues."}
              </p>
            </div>
          </fieldset>

          {/* Footer */}

          <div className="flex gap-3 border-t border-[#E2E8E5] p-5">
            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              className="h-11 flex-1 rounded-xl border border-[#E2E8E5] text-sm font-semibold text-[#64748B] hover:bg-[#F5F9F8]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="h-11 flex-1 rounded-xl bg-[#0F766E] text-sm font-semibold text-white transition-colors hover:bg-[#115E59] disabled:opacity-60"
            >
              {loading ? "Saving..." : isEdit ? "Save Changes" : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
