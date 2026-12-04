"use client";

import { useState, useMemo, useCallback } from "react";

import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";

import InventoryTable from "./InventoryTable";
import InventoryStats from "./InventoryStats";
import ProductModal from "./ProductModal";
import ProductDetailsDrawer from "./ProductDetailsDrawer";

const PAGE_SIZE = 10;

const filterClass =
  "h-10 rounded-xl border border-[#E2E8E5] bg-white px-3 text-sm text-[#64748B] outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#CCFBF1]";

export default function InventoryClient({ products = [], error }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [stockStatus, setStockStatus] = useState("all");
  const [sortBy, setSortBy] = useState("latest");
  const [page, setPage] = useState(1);

  // Add/Edit Modal

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Details Drawer

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);

  // Get categories dynamically

  const categories = useMemo(() => {
    return [
      ...new Set(products.map((product) => product.category).filter(Boolean)),
    ].sort();
  }, [products]);

  // Filter and sort products

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = products.filter((product) => {
      const matchesSearch =
        product.name?.toLowerCase().includes(query) ||
        product.product_code?.toLowerCase().includes(query);

      const matchesCategory =
        category === "all" || product.category === category;

      const stock = Number(product.stock_quantity || 0);

      let matchesStock = true;

      if (stockStatus === "in_stock") {
        matchesStock = stock > 5;
      }

      if (stockStatus === "low_stock") {
        matchesStock = stock > 0 && stock <= 5;
      }

      if (stockStatus === "out_of_stock") {
        matchesStock = stock <= 0;
      }

      return matchesSearch && matchesCategory && matchesStock;
    });

    if (sortBy === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sortBy === "stock_low") {
      result.sort(
        (a, b) => Number(a.stock_quantity) - Number(b.stock_quantity),
      );
    }

    if (sortBy === "stock_high") {
      result.sort(
        (a, b) => Number(b.stock_quantity) - Number(a.stock_quantity),
      );
    }

    if (sortBy === "price_low") {
      result.sort(
        (a, b) =>
          Number(a.selling_price ?? Infinity) -
          Number(b.selling_price ?? Infinity),
      );
    }

    return result;
  }, [products, search, category, stockStatus, sortBy]);

  // Pagination

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PAGE_SIZE),
  );

  const currentPage = Math.min(page, totalPages);

  const startIndex = (currentPage - 1) * PAGE_SIZE;

  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  // Open Add Modal

  function handleAddProduct() {
    setEditingProduct(null);
    setModalOpen(true);
  }

  // Open Edit Modal

  function handleEditProduct(product) {
    setDrawerOpen(false);
    setEditingProduct(product);
    setModalOpen(true);
  }

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setEditingProduct(null);
  }, []);

  // Open Details Drawer

  function handleViewProduct(product) {
    setSelectedProductId(product.id);
    setDrawerOpen(true);
  }

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#142D2A]">
            Inventory
          </h1>

          <p className="mt-1 text-sm text-[#64748B]">
            Manage your products, stock and pricing.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddProduct}
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#115E59] active:scale-[0.98]"
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* Error State */}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#DC2626]">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Summary Cards */}

      {!error && <InventoryStats products={products} />}

      {/* Inventory Table Container */}

      <div className="overflow-hidden rounded-2xl border border-[#E2E8E5] bg-white shadow-sm">
        {/* Search and Filters */}

        <div className="flex flex-wrap items-center gap-3 p-4">
          <div className="relative min-w-[200px] flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            />

            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search product name or code..."
              className="h-10 w-full rounded-xl border border-[#E2E8E5] pl-10 pr-3 text-sm text-[#142D2A] outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#CCFBF1]"
            />
          </div>

          {/* Category Filter */}

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className={filterClass}
          >
            <option value="all">All Categories</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          {/* Stock Filter */}

          <select
            value={stockStatus}
            onChange={(e) => {
              setStockStatus(e.target.value);
              setPage(1);
            }}
            className={filterClass}
          >
            <option value="all">All Stock Status</option>
            <option value="in_stock">In Stock</option>
            <option value="low_stock">Low Stock</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>

          {/* Sorting */}

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className={filterClass}
          >
            <option value="latest">Recently Added</option>
            <option value="name">Name A–Z</option>
            <option value="stock_low">Stock: Low to High</option>
            <option value="stock_high">Stock: High to Low</option>
            <option value="price_low">Price: Low to High</option>
          </select>
        </div>

        {/* Table */}

        <InventoryTable
          products={paginatedProducts}
          onView={handleViewProduct}
          onEdit={handleEditProduct}
        />

        {/* Pagination */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8E5] p-4">
          <p className="text-sm text-[#64748B]">
            Showing {filteredProducts.length ? startIndex + 1 : 0}
            {" – "}
            {Math.min(startIndex + PAGE_SIZE, filteredProducts.length)}
            {" of "}
            {filteredProducts.length} products
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              className="rounded-lg border border-[#E2E8E5] p-2 text-[#64748B] hover:bg-[#F5F9F8] disabled:opacity-40"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="rounded-lg bg-[#CCFBF1] px-3 py-2 text-xs font-semibold text-[#0F766E]">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
              className="rounded-lg border border-[#E2E8E5] p-2 text-[#64748B] hover:bg-[#F5F9F8] disabled:opacity-40"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit Product Modal */}

      {modalOpen && (
        <ProductModal
          key={editingProduct?.id || "new"}
          product={editingProduct}
          onClose={handleCloseModal}
        />
      )}

      {/* Product Details Drawer */}

      <ProductDetailsDrawer
        open={drawerOpen}
        productId={selectedProductId}
        onClose={handleCloseDrawer}
        onEdit={handleEditProduct}
      />
    </div>
  );
}
