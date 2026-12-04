"use client";

import { useState, useEffect } from "react";
import { X, Plus, Package, PackagePlus } from "lucide-react";
import toast from "react-hot-toast";

const inputClass =
  "h-11 w-full rounded-xl border border-[#E2E8E5] bg-white px-3 text-sm text-[#142D2A] outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#CCFBF1]";

export default function PurchaseItemModal({ products, onClose, onAdd }) {
  const [mode, setMode] = useState(products.length > 0 ? "existing" : "new");

  const [productId, setProductId] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");

  const selectedProduct = products.find((product) => product.id === productId);

  const itemTotal = Number(quantity || 0) * Number(purchasePrice || 0);

  useEffect(() => {
    function handleEscape(e) {
      if (e.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  function handleProductChange(id) {
    setProductId(id);

    const product = products.find((item) => item.id === id);

    setPurchasePrice(product?.average_purchase_cost ?? "");
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setProductId("");
    setPurchasePrice("");
    setQuantity("1");
  }

  function handleAdd() {
    if (mode === "existing" && !selectedProduct) {
      return toast.error("Please select a product.");
    }

    if (mode === "new" && !name.trim()) {
      return toast.error("Please enter the product name.");
    }

    if (!Number.isSafeInteger(Number(quantity)) || Number(quantity) <= 0) {
      return toast.error("Please enter a valid quantity.");
    }

    if (
      purchasePrice === "" ||
      !Number.isFinite(Number(purchasePrice)) ||
      Number(purchasePrice) < 0
    ) {
      return toast.error("Please enter a valid purchase price.");
    }

    if (
      mode === "new" &&
      sellingPrice !== "" &&
      (!Number.isFinite(Number(sellingPrice)) || Number(sellingPrice) < 0)
    ) {
      return toast.error("Please enter a valid selling price.");
    }

    const item = {
      product_id: mode === "existing" ? selectedProduct.id : null,

      name: mode === "existing" ? selectedProduct.name : name.trim(),

      category:
        mode === "existing" ? selectedProduct.category || "" : category.trim(),

      quantity: Number(quantity),

      purchase_price: Number(purchasePrice),

      selling_price:
        mode === "existing"
          ? selectedProduct.selling_price
          : sellingPrice === ""
            ? null
            : Number(sellingPrice),
    };

    onAdd(item);
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="purchase-item-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8E5] p-5">
          <div>
            <h2
              id="purchase-item-title"
              className="text-lg font-semibold text-[#142D2A]"
            >
              Add Purchase Item
            </h2>

            <p className="mt-1 text-xs text-[#64748B]">
              Select or register a product.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-[#64748B] hover:bg-[#F5F9F8]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {/* Product Mode */}
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F5F9F8] p-1">
            <button
              type="button"
              onClick={() => changeMode("existing")}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-xs font-semibold transition-colors ${
                mode === "existing"
                  ? "bg-[#0F766E] text-white"
                  : "text-[#64748B]"
              }`}
            >
              <Package size={16} />
              Existing Product
            </button>

            <button
              type="button"
              onClick={() => changeMode("new")}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-xs font-semibold transition-colors ${
                mode === "new" ? "bg-[#0F766E] text-white" : "text-[#64748B]"
              }`}
            >
              <PackagePlus size={16} />
              New Product
            </button>
          </div>

          {mode === "existing" ? (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium text-[#142D2A]">
                  Select Product *
                </label>

                <select
                  value={productId}
                  onChange={(e) => handleProductChange(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Choose product</option>

                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({product.product_code})
                    </option>
                  ))}
                </select>

                {products.length === 0 && (
                  <p className="mt-2 text-xs text-[#64748B]">
                    No existing products. Use the New Product tab.
                  </p>
                )}
              </div>

              {selectedProduct && (
                <div className="space-y-3 rounded-xl border border-[#E2E8E5] bg-[#F5F9F8] p-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#64748B]">Current Stock</span>
                    <span className="font-semibold text-[#142D2A]">
                      {selectedProduct.stock_quantity} units
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-[#64748B]">
                      Average Purchase Cost
                    </span>
                    <span className="font-semibold text-[#142D2A]">
                      ₹{selectedProduct.average_purchase_cost ?? "Not set"}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-[#64748B]">Selling Price</span>
                    <span className="font-semibold text-[#142D2A]">
                      {selectedProduct.selling_price == null
                        ? "Not set"
                        : `₹${selectedProduct.selling_price}`}
                    </span>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium text-[#142D2A]">
                  Product Name *
                </label>

                <input
                  type="text"
                  placeholder="e.g. White Collar Shirt"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#142D2A]">
                  Category
                </label>

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select category</option>
                  <option value="Shirts">Shirts</option>
                  <option value="T-Shirts">T-Shirts</option>
                  <option value="Jeans">Jeans</option>
                  <option value="Trousers">Trousers</option>
                  <option value="Jackets">Jackets</option>
                  <option value="Hoodies">Hoodies</option>
                  <option value="Shorts">Shorts</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </>
          )}

          {/* Quantity and Cost */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#142D2A]">
                Quantity *
              </label>

              <input
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#142D2A]">
                Purchase Price (₹) *
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {mode === "new" && (
            <div>
              <label className="mb-2 block text-sm font-medium text-[#142D2A]">
                Default Selling Price (₹)
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Optional"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                className={inputClass}
              />

              <p className="mt-1.5 text-xs text-[#64748B]">
                You can update the selling price later in inventory.
              </p>
            </div>
          )}

          {/* Item Total */}
          <div className="flex items-center justify-between rounded-xl bg-[#CCFBF1] p-4">
            <span className="text-sm font-medium text-[#0F766E]">
              Item Total
            </span>

            <span className="text-xl font-bold text-[#0F766E]">
              ₹
              {itemTotal.toLocaleString("en-IN", {
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 border-t border-[#E2E8E5] p-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E2E8E5] px-5 py-2.5 text-sm font-medium text-[#64748B]"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleAdd}
            className="flex items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59]"
          >
            <Plus size={17} />
            Add Product
          </button>
        </div>
      </div>
    </div>
  );
}
