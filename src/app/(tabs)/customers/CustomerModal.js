"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Loader2 } from "lucide-react";
import { addCustomer, updateCustomer } from "@/app/actions/customers";

export default function CustomerModal({ customer, onClose }) {
  const router = useRouter();

  const [form, setForm] = useState({
    name: customer?.name || "",
    phone: customer?.phone || "",
    address: customer?.address || "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = customer
        ? await updateCustomer(customer.id, form)
        : await addCustomer(form);

      if (!result.success) {
        setError(result.message);
        return;
      }

      router.refresh();
      onClose();
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#E2E8E5] bg-[#F5F9F8] px-4 py-3 text-sm text-[#142D2A] outline-none focus:border-[#0F766E]";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={customer ? "Edit customer" : "Add customer"}
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#142D2A]">
            {customer ? "Edit Customer" : "Add Customer"}
          </h2>

          <button
            aria-label="Close"
            onClick={onClose}
            disabled={loading}
            className="text-[#64748B]"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#142D2A]">
              Customer Name *
            </label>
            <input
              required
              className={inputClass}
              placeholder="Enter customer name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#142D2A]">
              Mobile Number *
            </label>

            <input
              required
              type="tel"
              inputMode="numeric"
              maxLength={10}
              pattern="[0-9]{10}"
              className={inputClass}
              placeholder="Enter 10-digit mobile number"
              value={form.phone}
              onChange={(e) =>
                setForm({
                  ...form,
                  phone: e.target.value.replace(/\D/g, ""),
                })
              }
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#142D2A]">
              Address (Optional)
            </label>

            <textarea
              rows={3}
              className={inputClass}
              placeholder="Enter customer address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 rounded-xl border border-[#E2E8E5] py-3 text-sm text-[#64748B]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F766E] py-3 text-sm font-medium text-white hover:bg-[#115E59] disabled:opacity-50"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}

              {loading
                ? "Saving..."
                : customer
                  ? "Save Changes"
                  : "Add Customer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
