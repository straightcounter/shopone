"use client";

import { useState, useMemo } from "react";
import {
  Plus,
  Search,
  SlidersHorizontal,
  AlertCircle,
} from "lucide-react";

import SupplierStats from "./SupplierStats";
import SupplierTable from "./SupplierTable";
import SupplierModal from "./SupplierModal";
import DeleteSupplierModal from "./DeleteSupplierModal";

export default function SuppliersClient({ suppliers, error }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const pageSize = 10;

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((supplier) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        supplier.name?.toLowerCase().includes(query) ||
        supplier.phone?.includes(query) ||
        supplier.address?.toLowerCase().includes(query);

      const due = Number(supplier.outstanding_due || 0);

      const matchesFilter =
        filter === "all" ||
        (filter === "pending" && due > 0) ||
        (filter === "cleared" && due <= 0);

      return matchesSearch && matchesFilter;
    });
  }, [suppliers, search, filter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSuppliers.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleSuppliers = filteredSuppliers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  function handleAdd() {
    setSelectedSupplier(null);
    setModalOpen(true);
  }

  function handleEdit(supplier) {
    setSelectedSupplier(supplier);
    setModalOpen(true);
  }

  function handleClose() {
    setModalOpen(false);
    setSelectedSupplier(null);
  }

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#142D2A]">
            Suppliers
          </h1>

          <p className="mt-1 text-sm text-[#64748B]">
            Manage your suppliers, purchases and outstanding payments.
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#115E59]"
        >
          <Plus size={18} />
          Add Supplier
        </button>
      </div>

      {/* Error State */}
      {error ? (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} />
          <span>Unable to load suppliers. {error}</span>
        </div>
      ) : (
        <>
          {/* Statistics */}
          <SupplierStats suppliers={suppliers} />

          {/* Supplier List */}
          <div className="overflow-hidden rounded-2xl border border-[#E2E8E5] bg-white shadow-sm">

            {/* Table Header */}
            <div className="flex flex-col gap-4 border-b border-[#E2E8E5] p-5 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <h2 className="text-base font-semibold text-[#142D2A]">
                  All Suppliers
                </h2>

                <p className="mt-1 text-xs text-[#64748B]">
                  {suppliers.length} registered suppliers
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">

                {/* Search */}
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]"
                  />

                  <input
                    type="text"
                    placeholder="Search suppliers..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    className="h-10 w-full rounded-lg border border-[#E2E8E5] bg-[#F5F9F8] pl-10 pr-4 text-sm text-[#142D2A] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#0F766E] sm:w-[240px]"
                  />
                </div>

                {/* Filter */}
                <div className="relative">
                  <SlidersHorizontal
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]"
                  />

                  <select
                    value={filter}
                    onChange={(e) => {
                      setFilter(e.target.value);
                      setPage(1);
                    }}
                    className="h-10 w-full rounded-lg border border-[#E2E8E5] bg-white pl-9 pr-8 text-sm text-[#142D2A] outline-none focus:border-[#0F766E]"
                  >
                    <option value="all">All Suppliers</option>
                    <option value="pending">Pending Dues</option>
                    <option value="cleared">No Dues</option>
                  </select>
                </div>
              </div>
            </div>

            <SupplierTable
              suppliers={visibleSuppliers}
              onEdit={handleEdit}
              onDelete={setDeleteTarget}
              onAdd={handleAdd}
              hasSuppliers={suppliers.length > 0}
            />

            {/* Pagination */}
            {filteredSuppliers.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8E5] px-5 py-4">
                <p className="text-xs text-[#64748B]">
                  Showing {(currentPage - 1) * pageSize + 1}–
                  {Math.min(
                    currentPage * pageSize,
                    filteredSuppliers.length
                  )}{" "}
                  of {filteredSuppliers.length} suppliers
                </p>

                <div className="flex items-center gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setPage(currentPage - 1)}
                    className="rounded-lg border border-[#E2E8E5] px-3 py-2 text-xs font-medium text-[#64748B] hover:bg-[#F5F9F8] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="rounded-lg bg-[#CCFBF1] px-3 py-2 text-xs font-semibold text-[#0F766E]">
                    {currentPage} / {totalPages}
                  </span>

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setPage(currentPage + 1)}
                    className="rounded-lg border border-[#E2E8E5] px-3 py-2 text-xs font-medium text-[#64748B] hover:bg-[#F5F9F8] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <SupplierModal
          supplier={selectedSupplier}
          onClose={handleClose}
        />
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <DeleteSupplierModal
          supplier={deleteTarget}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}