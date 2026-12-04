import {
  Package,
  Pencil,
  ChevronRight,
  AlertCircle,
} from "lucide-react";

const currency = (value) =>
  value == null
    ? "Not set"
    : Number(value).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
      });

export default function InventoryTable({ products, onView, onEdit }) {
  if (!products.length) {
    return (
      <div className="flex flex-col items-center px-5 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#CCFBF1] text-[#0F766E]">
          <Package size={30} />
        </div>

        <h3 className="mt-4 font-semibold text-[#142D2A]">No products found</h3>

        <p className="mt-1 text-sm text-[#64748B]">
          Add a product or change your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left">
        <thead className="border-y border-[#E2E8E5] bg-[#F5F9F8]">
          <tr>
            {[
              "Product",
              "Category",
              "Available Stock",
              "Avg. Purchase Cost",
              "Selling Price",
              "Status",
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
          {products.map((product) => {
            const stock = Number(product.stock_quantity);

            const status =
              stock <= 0
                ? {
                    label: "Out of Stock",
                    style: "bg-[#FEE2E2] text-[#DC2626]",
                  }
                : stock <= 5
                  ? {
                      label: "Low Stock",
                      style: "bg-[#FEF3C7] text-[#B45309]",
                    }
                  : {
                      label: "In Stock",
                      style: "bg-[#DCFCE7] text-[#166534]",
                    };

            return (
              <tr
                key={product.id}
                onClick={() => onView(product)}
                className="cursor-pointer transition-colors hover:bg-[#F0FDFA]"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
                      <Package size={19} />
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onView(product);
                        }}
                        className="text-left text-sm font-semibold text-[#142D2A] hover:text-[#0F766E]"
                      >
                        {product.name}
                      </button>

                      <p className="mt-1 text-xs text-[#64748B]">
                        {product.product_code}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 text-sm text-[#64748B]">
                  {product.category || "Uncategorized"}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`text-sm font-semibold ${
                      stock <= 0
                        ? "text-[#DC2626]"
                        : stock <= 5
                          ? "text-[#B45309]"
                          : "text-[#142D2A]"
                    }`}
                  >
                    {stock} pcs
                  </span>
                </td>

                <td className="px-5 py-4 text-sm font-medium text-[#142D2A]">
                  {currency(product.average_purchase_cost)}
                </td>

                <td className="px-5 py-4 text-sm font-semibold">
                  {product.selling_price == null ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(product);
                      }}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#FDE68A] bg-[#FEF3C7] px-2.5 py-1.5 text-xs font-medium text-[#B45309] transition-colors hover:bg-[#FDE68A]"
                    >
                      <AlertCircle size={14} />
                      Set Price
                      <Pencil size={12} />
                    </button>
                  ) : (
                    <span className="text-[#0F766E]">
                      {currency(product.selling_price)}
                    </span>
                  )}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium ${status.style}`}
                  >
                    {status.label}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      title="Edit product"
                      aria-label={`Edit ${product.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(product);
                      }}
                      className="rounded-lg p-2 text-[#64748B] hover:bg-[#CCFBF1] hover:text-[#0F766E]"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      aria-label={`View ${product.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onView(product);
                      }}
                      className="rounded-lg p-2 text-[#64748B] hover:bg-[#CCFBF1] hover:text-[#0F766E]"
                    >
                      <ChevronRight size={18} />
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
