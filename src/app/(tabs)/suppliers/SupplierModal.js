"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { X, Truck, Loader2, AlertCircle } from "lucide-react";
import { createSupplier, updateSupplier } from "@/app/actions/suppliers";
import toast from "react-hot-toast";

export default function SupplierModal({ supplier, onClose }) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEdit = Boolean(supplier);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && !loading) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [loading, onClose]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);

    try {
      const result = isEdit
        ? await updateSupplier(supplier.id, formData)
        : await createSupplier(formData);

      if (!result.success) {
        setError(result.message || "Something went wrong.");
        return;
      }

      toast.success("Supplier Updated")
      router.refresh();
      onClose();
    } catch {
      setError("Unable to save supplier. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#E2E8E5] bg-white px-3.5 py-3 text-sm text-[#142D2A] outline-none transition-all placeholder:text-[#94A3B8] focus:border-[#0F766E] focus:ring-2 focus:ring-[#CCFBF1]";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">

      {/* Backdrop */}
      <div
        onClick={() => !loading && onClose()}
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="supplier-modal-title"
        className="relative max-h-[90vh] w-full max-w-[480px] overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >

        {/* Header */}
        <div className="flex items-center gap-3 border-b border-[#E2E8E5] p-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#CCFBF1]">
            <Truck size={23} className="text-[#0F766E]" />
          </div>

          <div className="flex-1">
            <h2
              id="supplier-modal-title"
              className="text-lg font-bold text-[#142D2A]"
            >
              {isEdit ? "Edit Supplier" : "Add New Supplier"}
            </h2>

            <p className="mt-1 text-xs text-[#64748B]">
              {isEdit
                ? "Update supplier information."
                : "Register a supplier for future purchases."}
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-[#64748B] hover:bg-[#F5F9F8]"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 p-5">

            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={17} />
                {error}
              </div>
            )}

            {/* Supplier Name */}
            <div>
              <label
                htmlFor="supplier-name"
                className="mb-2 block text-sm font-medium text-[#142D2A]"
              >
                Supplier Name{" "}
                <span className="text-red-500">*</span>
              </label>

              <input
                id="supplier-name"
                name="name"
                type="text"
                required
                autoFocus
                disabled={loading}
                defaultValue={supplier?.name || ""}
                placeholder="e.g. ABC Traders"
                className={inputClass}
              />
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="supplier-phone"
                className="mb-2 block text-sm font-medium text-[#142D2A]"
              >
                Phone Number
              </label>

              <input
                id="supplier-phone"
                name="phone"
                type="tel"
                disabled={loading}
                defaultValue={supplier?.phone || ""}
                placeholder="Enter phone number"
                className={inputClass}
              />
            </div>

            {/* Address */}
            <div>
              <label
                htmlFor="supplier-address"
                className="mb-2 block text-sm font-medium text-[#142D2A]"
              >
                Address
              </label>

              <textarea
                id="supplier-address"
                name="address"
                rows={3}
                disabled={loading}
                defaultValue={supplier?.address || ""}
                placeholder="Enter supplier address"
                className={`${inputClass} resize-none`}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t border-[#E2E8E5] bg-[#F5F9F8]/50 p-5">
            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              className="rounded-xl border border-[#E2E8E5] bg-white px-5 py-2.5 text-sm font-medium text-[#64748B] hover:bg-[#F5F9F8]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] disabled:opacity-60"
            >
              {loading && (
                <Loader2 size={17} className="animate-spin" />
              )}

              {loading
                ? "Saving..."
                : isEdit
                ? "Save Changes"
                : "Save Supplier"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}