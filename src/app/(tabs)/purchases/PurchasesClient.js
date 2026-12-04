"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  SlidersHorizontal,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import PurchaseStats from "./PurchaseStats";
import PurchaseTable from "./PurchaseTable";

import { useCallback } from "react";
import PurchaseDetailsDrawer from "./PurchaseDetailsDrawer";

export default function PurchasesClient({ purchases, error }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedPurchaseId, setSelectedPurchaseId] = useState(null);

  const pageSize = 10;

  const filteredPurchases = useMemo(() => {
    const query = search.trim().toLowerCase();

    return purchases.filter((purchase) => {
      const matchesSearch =
        purchase.purchase_number?.toLowerCase().includes(query) ||
        purchase.supplier_name?.toLowerCase().includes(query);

      const matchesFilter =
        filter === "all" || purchase.payment_status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [purchases, search, filter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPurchases.length / pageSize),
  );

  const currentPage = Math.min(page, totalPages);

  const visiblePurchases = filteredPurchases.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  function handleViewPurchase(purchase) {
    setSelectedPurchaseId(purchase.id);
    setDrawerOpen(true);
  }

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#142D2A]">
            Purchases
          </h1>

          <p className="mt-1 text-sm text-[#64748B]">
            Manage stock purchases and supplier payments.
          </p>
        </div>

        <Link
          href="/purchases/create"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#115E59]"
        >
          <Plus size={18} />
          New Purchase
        </Link>
      </div>

      {error ? (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} />
          Unable to load purchases. {error}
        </div>
      ) : (
        <>
          <PurchaseStats purchases={purchases} />

          <div className="overflow-hidden rounded-2xl border border-[#E2E8E5] bg-white shadow-sm">
            {/* Table Header */}
            <div className="flex flex-col gap-4 border-b border-[#E2E8E5] p-5 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <h2 className="font-semibold text-[#142D2A]">
                  Purchase History
                </h2>

                <p className="mt-1 text-xs text-[#64748B]">
                  {purchases.length} recorded purchases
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
                    value={search}
                    placeholder="Search purchases..."
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    className="h-10 w-full rounded-lg border border-[#E2E8E5] bg-[#F5F9F8] pl-10 pr-4 text-sm text-[#142D2A] outline-none focus:border-[#0F766E] sm:w-[240px]"
                  />
                </div>

                {/* Status Filter */}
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
                    <option value="all">All Payments</option>
                    <option value="paid">Paid</option>
                    <option value="partial">Partially Paid</option>
                    <option value="unpaid">Unpaid</option>
                  </select>
                </div>
              </div>
            </div>

            <PurchaseTable
              purchases={visiblePurchases}
              hasPurchases={purchases.length > 0}
              onView={handleViewPurchase}
            />

            {/* Pagination */}
            {filteredPurchases.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8E5] px-5 py-4">
                <p className="text-xs text-[#64748B]">
                  Showing {(currentPage - 1) * pageSize + 1}–
                  {Math.min(currentPage * pageSize, filteredPurchases.length)}{" "}
                  of {filteredPurchases.length} purchases
                </p>

                <div className="flex items-center gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setPage(currentPage - 1)}
                    aria-label="Previous page"
                    className="rounded-lg border border-[#E2E8E5] p-2 text-[#64748B] hover:bg-[#F5F9F8] disabled:opacity-40"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <span className="rounded-lg bg-[#CCFBF1] px-3 py-2 text-xs font-semibold text-[#0F766E]">
                    {currentPage} / {totalPages}
                  </span>

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setPage(currentPage + 1)}
                    aria-label="Next page"
                    className="rounded-lg border border-[#E2E8E5] p-2 text-[#64748B] hover:bg-[#F5F9F8] disabled:opacity-40"
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      <PurchaseDetailsDrawer
        open={drawerOpen}
        purchaseId={selectedPurchaseId}
        onClose={handleCloseDrawer}
      />
    </div>
  );
}
