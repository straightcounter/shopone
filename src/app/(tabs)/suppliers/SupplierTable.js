import Link from "next/link";
import {
  Eye,
  Pencil,
  Trash2,
  Truck,
  Plus,
} from "lucide-react";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

export default function SupplierTable({
  suppliers,
  onEdit,
  onDelete,
  onAdd,
  hasSuppliers,
}) {
  if (suppliers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#CCFBF1]">
          <Truck
            size={28}
            className="text-[#0F766E]"
            strokeWidth={1.7}
          />
        </div>

        <h3 className="mt-4 font-semibold text-[#142D2A]">
          {hasSuppliers
            ? "No matching suppliers"
            : "No suppliers yet"}
        </h3>

        <p className="mt-2 max-w-sm text-sm text-[#64748B]">
          {hasSuppliers
            ? "Try changing your search or filter."
            : "Add your first supplier to start managing purchases and supplier payments."}
        </p>

        {!hasSuppliers && (
          <button
            onClick={onAdd}
            className="mt-5 flex items-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#115E59]"
          >
            <Plus size={17} />
            Add First Supplier
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left">
        <thead className="bg-[#F5F9F8]">
          <tr>
            {[
              "Supplier",
              "Phone Number",
              "Total Purchases",
              "Outstanding Due",
              "Actions",
            ].map((heading) => (
              <th
                key={heading}
                className="whitespace-nowrap px-5 py-3.5 text-xs font-semibold text-[#64748B]"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-[#E2E8E5]">
          {suppliers.map((supplier) => {
            const initials = supplier.name
              ?.trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((word) => word[0])
              .join("")
              .toUpperCase();

            const due = Number(
              supplier.outstanding_due || 0
            );

            return (
              <tr
                key={supplier.id}
                className="transition-colors hover:bg-[#F5F9F8]/60"
              >
                {/* Supplier */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#CCFBF1] text-sm font-bold text-[#0F766E]">
                      {initials || "S"}
                    </div>

                    <div className="min-w-0">
                      <Link
                        href={`/suppliers/${supplier.id}`}
                        className="text-sm font-semibold text-[#142D2A] hover:text-[#0F766E]"
                      >
                        {supplier.name}
                      </Link>

                      <p
                        title={supplier.address || ""}
                        className="mt-1 max-w-[200px] truncate text-xs text-[#64748B]"
                      >
                        {supplier.address || "No address added"}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Phone */}
                <td className="whitespace-nowrap px-5 py-4 text-sm text-[#64748B]">
                  {supplier.phone || "—"}
                </td>

                {/* Purchase Amount */}
                <td className="px-5 py-4">
                  <p className="whitespace-nowrap text-sm font-semibold text-[#142D2A]">
                    {formatCurrency(supplier.total_purchases)}
                  </p>

                  <p className="mt-1 text-xs text-[#64748B]">
                    {supplier.purchase_count || 0} purchases
                  </p>
                </td>

                {/* Outstanding Due */}
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                      due > 0
                        ? "bg-[#FEF3C7] text-[#B45309]"
                        : "bg-[#DCFCE7] text-[#166534]"
                    }`}
                  >
                    {formatCurrency(due)}
                  </span>
                </td>

                {/* Actions */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/suppliers/${supplier.id}`}
                      title="View supplier"
                      aria-label={`View ${supplier.name}`}
                      className="rounded-lg p-2 text-[#64748B] transition-colors hover:bg-[#CCFBF1] hover:text-[#0F766E]"
                    >
                      <Eye size={17} />
                    </Link>

                    <button
                      onClick={() => onEdit(supplier)}
                      title="Edit supplier"
                      aria-label={`Edit ${supplier.name}`}
                      className="rounded-lg p-2 text-[#64748B] transition-colors hover:bg-[#CCFBF1] hover:text-[#0F766E]"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => onDelete(supplier)}
                      title="Delete supplier"
                      aria-label={`Delete ${supplier.name}`}
                      className="rounded-lg p-2 text-[#64748B] transition-colors hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}