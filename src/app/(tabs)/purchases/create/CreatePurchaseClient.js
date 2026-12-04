"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

import {
  ArrowLeft,
  Plus,
  Trash2,
  PackagePlus,
  Save,
  Loader2,
  AlertCircle,
} from "lucide-react";

import PurchaseItemModal from "./PurchaseItemModal";
import PurchaseSummary from "./PurchaseSummary";
import { createPurchase } from "@/app/actions/purchases";

const inputClass =
  "h-11 w-full rounded-xl border border-[#E2E8E5] bg-white px-3 text-sm text-[#142D2A] outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#CCFBF1]";

const formatCurrency = (amount) =>
  Number(amount).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

const roundMoney = (value) => Math.round(value * 100) / 100;

export default function CreatePurchaseClient({ suppliers, products, error }) {
  const router = useRouter();

  const [supplierId, setSupplierId] = useState("");

  const [purchaseDate, setPurchaseDate] = useState(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date()),
  );

  const [items, setItems] = useState([]);
  const [paidAmount, setPaidAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const totalAmount = roundMoney(
    items.reduce(
      (sum, item) =>
        sum + roundMoney(Number(item.quantity) * Number(item.purchase_price)),
      0,
    ),
  );

  const totalQuantity = items.reduce(
    (sum, item) => sum + Number(item.quantity),
    0,
  );

  const dueAmount = roundMoney(totalAmount - Number(paidAmount || 0));

  // Add product to purchase
  function handleAddItem(item) {
    const duplicate = items.some((existing) => {
      if (item.product_id) {
        return existing.product_id === item.product_id;
      }

      return (
        !existing.product_id &&
        existing.name.trim().toLowerCase() === item.name.trim().toLowerCase() &&
        existing.category.trim().toLowerCase() ===
          item.category.trim().toLowerCase()
      );
    });

    if (duplicate) {
      toast.error("Product already added. Update its quantity.");
      return false;
    }

    setItems((previous) => [
      ...previous,
      {
        ...item,
        row_id: crypto.randomUUID(),
      },
    ]);

    setModalOpen(false);
    return true;
  }

  // Update quantity or purchase price
  function updateItem(rowId, field, value) {
    setItems((previous) =>
      previous.map((item) =>
        item.row_id === rowId ? { ...item, [field]: value } : item,
      ),
    );
  }

  // Remove item
  function removeItem(rowId) {
    setItems((previous) => previous.filter((item) => item.row_id !== rowId));
  }

  // Save purchase
  async function handleSubmit(e) {
    e.preventDefault();

    if (loading || error) return;

    if (!supplierId) {
      return toast.error("Please select a supplier.");
    }

    if (!purchaseDate) {
      return toast.error("Please select a purchase date.");
    }

    if (items.length === 0) {
      return toast.error("Please add at least one product.");
    }

    const invalidItem = items.some(
      (item) =>
        !Number.isSafeInteger(Number(item.quantity)) ||
        Number(item.quantity) <= 0 ||
        item.purchase_price === "" ||
        !Number.isFinite(Number(item.purchase_price)) ||
        Number(item.purchase_price) < 0,
    );

    if (invalidItem) {
      return toast.error("Please enter valid quantities and prices.");
    }

    const paid = Number(paidAmount || 0);

    if (!Number.isFinite(paid) || paid < 0) {
      return toast.error("Enter a valid paid amount.");
    }

    if (paid > totalAmount) {
      return toast.error("Paid amount cannot exceed the purchase total.");
    }

    setLoading(true);

    const toastId = toast.loading("Recording purchase...");

    try {
      const payload = {
        supplier_id: supplierId,
        purchase_date: purchaseDate,
        paid_amount: paid,
        payment_method: paid > 0 ? paymentMethod : null,

        items: items.map(({ row_id, ...item }) => ({
          ...item,
          quantity: Number(item.quantity),
          purchase_price: Number(item.purchase_price),
          selling_price:
            item.selling_price === "" || item.selling_price == null
              ? null
              : Number(item.selling_price),
        })),
      };

      const result = await createPurchase(payload);

      if (!result.success) {
        toast.error(result.message || "Unable to save purchase.", {
          id: toastId,
        });
        return;
      }

      toast.success("Purchase recorded successfully.", {
        id: toastId,
      });

      router.push("/purchases");
      router.refresh();
    } catch (err) {
      toast.error("Something went wrong.", {
        id: toastId,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/purchases"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E2E8E5] bg-white text-[#142D2A] hover:bg-[#CCFBF1]"
        >
          <ArrowLeft size={20} />
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-[#142D2A]">New Purchase</h1>

          <p className="mt-1 text-sm text-[#64748B]">
            Record purchases and update inventory.
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {/* Purchase Information */}
      <div className="rounded-2xl border border-[#E2E8E5] bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-[#142D2A]">Purchase Information</h2>

        <p className="mt-1 text-xs text-[#64748B]">
          Select supplier and purchase date.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#142D2A]">
              Supplier *
            </label>

            <select
              required
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              className={inputClass}
            >
              <option value="">Select supplier</option>

              {suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.name}
                  {supplier.phone ? ` - ${supplier.phone}` : ""}
                </option>
              ))}
            </select>

            {suppliers.length === 0 && !error && (
              <p className="mt-2 text-xs text-[#B45309]">
                No suppliers found.{" "}
                <Link href="/suppliers" className="font-semibold underline">
                  Add a supplier first
                </Link>
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#142D2A]">
              Purchase Date *
            </label>

            <input
              required
              type="date"
              value={purchaseDate}
              onChange={(e) => setPurchaseDate(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Purchase Items */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8E5] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8E5] p-5">
          <div>
            <h2 className="font-semibold text-[#142D2A]">Purchase Items</h2>

            <p className="mt-1 text-xs text-[#64748B]">
              Add new or existing products.
            </p>
          </div>

          <button
            type="button"
            disabled={loading || !!error}
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-[#CCFBF1] px-4 py-2.5 text-sm font-semibold text-[#0F766E] hover:bg-[#99F6E4] disabled:opacity-50"
          >
            <Plus size={17} />
            Add Product
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#CCFBF1]">
              <PackagePlus size={30} className="text-[#0F766E]" />
            </div>

            <h3 className="mt-4 font-semibold text-[#142D2A]">
              No products added
            </h3>

            <p className="mt-1 text-sm text-[#64748B]">
              Add products to record this purchase.
            </p>

            <button
              type="button"
              disabled={loading || !!error}
              onClick={() => setModalOpen(true)}
              className="mt-4 text-sm font-semibold text-[#0F766E]"
            >
              + Add First Product
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead className="bg-[#F5F9F8]">
                <tr>
                  {[
                    "Product",
                    "Quantity",
                    "Cost / Unit",
                    "Selling Price",
                    "Total",
                    "",
                  ].map((heading, index) => (
                    <th
                      key={index}
                      className="px-5 py-3 text-xs font-semibold text-[#64748B]"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E2E8E5]">
                {items.map((item) => (
                  <tr key={item.row_id}>
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-[#142D2A]">
                        {item.name}
                      </p>

                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-xs text-[#64748B]">
                          {item.category || "Uncategorized"}
                        </span>

                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-medium ${
                            item.product_id
                              ? "bg-[#F5F9F8] text-[#64748B]"
                              : "bg-[#CCFBF1] text-[#0F766E]"
                          }`}
                        >
                          {item.product_id ? "Existing" : "New"}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <input
                        required
                        type="number"
                        min="1"
                        step="1"
                        value={item.quantity}
                        disabled={loading}
                        onChange={(e) =>
                          updateItem(item.row_id, "quantity", e.target.value)
                        }
                        className="h-10 w-20 rounded-lg border border-[#E2E8E5] px-3 text-sm outline-none focus:border-[#0F766E]"
                      />
                    </td>

                    <td className="px-5 py-4">
                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.purchase_price}
                        disabled={loading}
                        onChange={(e) =>
                          updateItem(
                            item.row_id,
                            "purchase_price",
                            e.target.value,
                          )
                        }
                        className="h-10 w-28 rounded-lg border border-[#E2E8E5] px-3 text-sm outline-none focus:border-[#0F766E]"
                      />
                    </td>

                    <td className="px-5 py-4 text-sm text-[#64748B]">
                      {item.selling_price == null || item.selling_price === ""
                        ? "Not set"
                        : formatCurrency(item.selling_price)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-[#142D2A]">
                      {formatCurrency(
                        roundMoney(
                          Number(item.quantity) * Number(item.purchase_price),
                        ),
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        disabled={loading}
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeItem(item.row_id)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {items.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8E5] bg-[#F5F9F8] px-5 py-4">
            <p className="text-sm text-[#64748B]">
              {items.length} products · {totalQuantity} units
            </p>

            <p className="font-semibold text-[#142D2A]">
              {formatCurrency(totalAmount)}
            </p>
          </div>
        )}
      </div>

      {/* Payment Summary */}
      <PurchaseSummary
        totalAmount={totalAmount}
        paidAmount={paidAmount}
        setPaidAmount={setPaidAmount}
        dueAmount={dueAmount}
        paymentMethod={paymentMethod}
        setPaymentMethod={setPaymentMethod}
        loading={loading}
      />

      {/* Footer Actions */}
      <div className="flex flex-wrap justify-end gap-3">
        <Link
          href="/purchases"
          className="flex h-11 items-center justify-center rounded-xl border border-[#E2E8E5] bg-white px-6 text-sm font-medium text-[#64748B] hover:bg-[#F5F9F8]"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={loading || !!error}
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-6 text-sm font-semibold text-white hover:bg-[#115E59] disabled:opacity-50"
        >
          {loading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Save size={18} />
          )}

          {loading ? "Saving Purchase..." : "Save Purchase"}
        </button>
      </div>

      {modalOpen && (
        <PurchaseItemModal
          products={products}
          onClose={() => setModalOpen(false)}
          onAdd={handleAddItem}
        />
      )}
    </form>
  );
}
