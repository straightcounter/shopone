"use client";

import { useState, useMemo, useCallback } from "react";

import Link from "next/link";

import {
  Plus,
  Search,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  ReceiptText,
} from "lucide-react";

import BillDetailsDrawer from "./BillDetailsDrawer";
import BillStats from "./BillStats";
import BillsTable from "./BillsTable";

const PAGE_SIZE = 10;

const inputClass =
  "rounded-lg border border-[#E2E8E5] bg-white px-3 py-2.5 text-sm text-[#142D2A] outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#CCFBF1]";

const getToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

function getPreviousMonth(today) {
  const [year, month] = today.split("-").map(Number);

  const previousYear = month === 1 ? year - 1 : year;
  const previousMonth = month === 1 ? 12 : month - 1;

  return `${previousYear}-${String(previousMonth).padStart(2, "0")}`;
}

export default function BillsClient({ bills = [], error }) {
  const today = getToday();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [period, setPeriod] = useState("this_month");

  const [selectedMonth, setSelectedMonth] = useState(today.slice(0, 7));

  const [startDate, setStartDate] = useState(`${today.slice(0, 7)}-01`);

  const [endDate, setEndDate] = useState(today);

  const [page, setPage] = useState(1);

  // DRAWER STATES

  const [drawerOpen, setDrawerOpen] = useState(false);

  const [selectedBillId, setSelectedBillId] = useState(null);

  // ==========================================
  // DATE FILTER
  // ==========================================

  const invalidRange =
    period === "custom" && (!startDate || !endDate || startDate > endDate);

  const periodBills = useMemo(() => {
    if (invalidRange) return [];

    return bills.filter((bill) => {
      const date = bill.sale_date;

      if (period === "today") {
        return date === today;
      }

      if (period === "this_month") {
        return date.startsWith(today.slice(0, 7));
      }

      if (period === "last_month") {
        return date.startsWith(getPreviousMonth(today));
      }

      if (period === "selected_month") {
        return Boolean(selectedMonth) && date.startsWith(selectedMonth);
      }

      if (period === "custom") {
        return date >= startDate && date <= endDate;
      }

      return true;
    });
  }, [bills, period, today, selectedMonth, startDate, endDate, invalidRange]);

  // ==========================================
  // SEARCH AND STATUS FILTER
  // ==========================================

  const filteredBills = useMemo(() => {
    const query = search.trim().toLowerCase();

    return periodBills.filter((bill) => {
      const matchesSearch =
        `${bill.invoice_number} ${bill.customer_name} ${bill.customer_phone}`
          .toLowerCase()
          .includes(query);

      const matchesStatus = status === "all" || bill.payment_status === status;

      return matchesSearch && matchesStatus;
    });
  }, [periodBills, search, status]);

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalPages = Math.max(1, Math.ceil(filteredBills.length / PAGE_SIZE));

  const currentPage = Math.min(page, totalPages);

  const startIndex = (currentPage - 1) * PAGE_SIZE;

  const paginatedBills = filteredBills.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  // ==========================================
  // BILL DRAWER
  // ==========================================

  function handleViewBill(id) {
    setSelectedBillId(id);
    setDrawerOpen(true);
  }

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  function resetFilters() {
    setSearch("");
    setStatus("all");
    setPeriod("this_month");
    setSelectedMonth(today.slice(0, 7));
    setStartDate(`${today.slice(0, 7)}-01`);
    setEndDate(today);
    setPage(1);
  }

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}

      {/* PAGE HEADER WITH DATE FILTER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Heading */}
        <div>
          <h1 className="text-2xl font-bold text-[#142D2A]">All Bills</h1>

          <p className="mt-1 text-sm text-[#64748B]">
            Manage customer invoices and track payments.
          </p>
        </div>

        {/* Header Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Date Filter */}
          <div className="relative">
            <CalendarDays
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#0F766E]"
            />

            <select
              value={period}
              onChange={(e) => {
                setPeriod(e.target.value);
                setPage(1);
              }}
              className={`${inputClass} h-11 pl-10 pr-4`}
            >
              <option value="today">Today</option>
              <option value="this_month">This Month</option>
              <option value="last_month">Last Month</option>
              <option value="selected_month">Select Month</option>
              <option value="custom">Custom Range</option>
              <option value="all">All Time</option>
            </select>
          </div>

          {/* Select Month */}
          {period === "selected_month" && (
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(e.target.value);
                setPage(1);
              }}
              className={`${inputClass} h-11`}
            />
          )}

          {/* Custom Date Range */}
          {period === "custom" && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                aria-label="Start date"
                value={startDate}
                max={endDate || undefined}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
                className={`${inputClass} h-11`}
              />

              <span className="text-sm text-[#64748B]">to</span>

              <input
                type="date"
                aria-label="End date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                className={`${inputClass} h-11`}
              />
            </div>
          )}

          {/* Reset Date Filter */}
          {period !== "this_month" && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-medium text-[#0F766E] hover:underline"
            >
              Reset
            </button>
          )}

          {/* Create Bill */}
          <Link
            href="/bills/create"
            className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#115E59]"
          >
            <Plus size={19} />
            Create Bill
          </Link>
        </div>
      </div>

      {/* INVALID DATE RANGE */}

      {invalidRange && (
        <p className="text-sm text-[#DC2626]">
          Select a valid start and end date.
        </p>
      )}

      {/* ERROR */}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-4 text-sm text-[#DC2626]">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* STATISTICS */}

      {!error && !invalidRange && <BillStats bills={periodBills} />}

      {/* BILL HISTORY */}

      <section className="overflow-hidden rounded-xl border border-[#E2E8E5] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#CCFBF1] p-2 text-[#0F766E]">
              <ReceiptText size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-[#142D2A]">Bill History</h2>

              <p className="text-xs text-[#64748B]">
                {filteredBills.length} matching invoices
              </p>
            </div>
          </div>
        </div>

        {/* SEARCH AND FILTERS */}

        <div className="flex flex-col gap-3 px-5 pb-5 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-3 text-[#64748B]"
            />

            <input
              type="search"
              placeholder="Search invoice, customer or mobile number..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className={`${inputClass} w-full pl-10`}
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="all">All Status</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="unpaid">Unpaid</option>
          </select>
        </div>

        {/* TABLE */}

        {!error && (
          <BillsTable bills={paginatedBills} onView={handleViewBill} />
        )}

        {/* PAGINATION */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8E5] p-4">
          <p className="text-sm text-[#64748B]">
            Showing {filteredBills.length ? startIndex + 1 : 0}–
            {Math.min(startIndex + PAGE_SIZE, filteredBills.length)} of{" "}
            {filteredBills.length} bills
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              className="rounded-lg border border-[#E2E8E5] p-2 text-[#64748B] hover:bg-[#CCFBF1] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="rounded-lg bg-[#CCFBF1] px-3 py-2 text-sm font-medium text-[#0F766E]">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
              className="rounded-lg border border-[#E2E8E5] p-2 text-[#64748B] hover:bg-[#CCFBF1] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* DETAILS DRAWER */}

      <BillDetailsDrawer
        open={drawerOpen}
        billId={selectedBillId}
        onClose={handleCloseDrawer}
      />
    </div>
  );
}
