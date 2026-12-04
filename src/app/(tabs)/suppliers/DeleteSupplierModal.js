"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Trash2,
  AlertTriangle,
  Loader2,
  X,
} from "lucide-react";
import { deleteSupplier } from "@/app/actions/suppliers";
import toast from "react-hot-toast";

export default function DeleteSupplierModal({
  supplier,
  onClose,
}) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const hasPurchases =
    Number(supplier.purchase_count || 0) > 0;

  async function handleDelete() {
    if (loading || hasPurchases) return;

    setLoading(true);
    setError("");

    try {
      const result = await deleteSupplier(supplier.id);

      if (!result.success) {
        setError(result.message || "Unable to delete supplier.");
        return;
      }

      toast.success("Supplier Deleted")
      router.refresh();
      onClose();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        onClick={() => !loading && onClose()}
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-supplier-title"
        className="relative w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-2xl"
      >
        <button
          onClick={onClose}
          disabled={loading}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-lg p-2 text-[#64748B] hover:bg-[#F5F9F8]"
        >
          <X size={19} />
        </button>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FEE2E2]">
          <Trash2 size={23} className="text-[#991B1B]" />
        </div>

        <h2
          id="delete-supplier-title"
          className="mt-4 text-lg font-bold text-[#142D2A]"
        >
          Delete Supplier?
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-[#142D2A]">
            {supplier.name}
          </span>
          ? This action cannot be undone.
        </p>

        {hasPurchases && (
          <div className="mt-4 flex items-start gap-3 rounded-xl bg-[#FEF3C7] p-3 text-sm text-[#B45309]">
            <AlertTriangle size={19} className="shrink-0" />

            <div>
              <p className="font-semibold">
                Supplier cannot be deleted
              </p>

              <p className="mt-1 text-xs leading-relaxed">
                This supplier has {supplier.purchase_count} associated
                purchase records. Deleting it would affect your
                transaction history.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-xl border border-[#E2E8E5] px-4 py-2.5 text-sm font-medium text-[#64748B] hover:bg-[#F5F9F8]"
          >
            {hasPurchases ? "Close" : "Cancel"}
          </button>

          {!hasPurchases && (
            <button
              onClick={handleDelete}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-[#B91C1C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#991B1B] disabled:opacity-60"
            >
              {loading && (
                <Loader2 size={16} className="animate-spin" />
              )}

              {loading ? "Deleting..." : "Delete Supplier"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}