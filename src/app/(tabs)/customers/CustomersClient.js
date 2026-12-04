"use client";

import { useState } from "react";
import {
  Users,
  UserPlus,
  Wallet,
  Clock,
  Search,
  Plus,
  Pencil,
  ChevronRight,
  UserRound,
} from "lucide-react";

import CustomerModal from "./CustomerModal";
import CustomerDetails from "./CustomerDetails";

const money = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

export default function CustomersClient({ customers = [] }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const currentMonth = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  });

  const newCustomers = customers.filter(
    (customer) =>
      currentMonth.format(new Date(customer.created_at)) ===
      currentMonth.format(new Date()),
  ).length;

  const dueCustomers = customers.filter(
    (customer) => customer.pending_amount > 0,
  ).length;

  const totalPending = customers.reduce(
    (sum, customer) => sum + customer.pending_amount,
    0,
  );

  const stats = [
    {
      label: "Total Customers",
      value: customers.length,
      icon: Users,
      color: "teal",
    },
    {
      label: "New This Month",
      value: newCustomers,
      icon: UserPlus,
      color: "teal",
    },
    {
      label: "Customers With Dues",
      value: dueCustomers,
      icon: Clock,
      color: "amber",
    },
    {
      label: "Total Pending Amount",
      value: money(totalPending),
      icon: Wallet,
      color: "amber",
    },
  ];

  const filteredCustomers = customers.filter((customer) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      customer.name?.toLowerCase().includes(query) ||
      customer.phone?.includes(query);

    const matchesFilter =
      filter === "all" ||
      (filter === "pending" && customer.pending_amount > 0) ||
      (filter === "paid" && customer.pending_amount === 0);

    return matchesSearch && matchesFilter;
  });

  function openAddModal() {
    setEditingCustomer(null);
    setShowModal(true);
  }

  function openEditModal(customer) {
    setEditingCustomer(customer);
    setShowModal(true);
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142D2A]">Customers</h1>

          <p className="mt-1 text-sm text-[#64748B]">
            Manage customers, purchases and pending payments.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-xl bg-[#0F766E] px-4 py-3 text-sm font-medium text-white hover:bg-[#115E59]"
        >
          <Plus size={18} />
          Add Customer
        </button>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const isAmber = stat.color === "amber";

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E2E8E5] bg-white p-4"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  isAmber
                    ? "bg-[#FEF3C7] text-[#B45309]"
                    : "bg-[#CCFBF1] text-[#0F766E]"
                }`}
              >
                <Icon size={20} />
              </div>

              <p className="mt-4 text-xs text-[#64748B] sm:text-sm">
                {stat.label}
              </p>

              <h2
                className={`mt-1 break-words text-xl font-bold sm:text-2xl ${
                  isAmber ? "text-[#B45309]" : "text-[#142D2A]"
                }`}
              >
                {stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* CUSTOMERS LIST */}

      <div className="overflow-hidden rounded-2xl border border-[#E2E8E5] bg-white">
        {/* SEARCH AND FILTERS */}

        <div className="space-y-4 border-b border-[#E2E8E5] p-4">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or mobile number..."
              className="w-full rounded-xl border border-[#E2E8E5] bg-[#F5F9F8] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#0F766E]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { value: "all", label: "All Customers" },
              { value: "pending", label: "Pending Dues" },
              { value: "paid", label: "No Dues" },
            ].map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`rounded-lg px-3 py-2 text-xs font-medium sm:text-sm ${
                  filter === item.value
                    ? "bg-[#CCFBF1] text-[#0F766E]"
                    : "bg-[#F5F9F8] text-[#64748B]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <p className="text-xs text-[#64748B]">
            Showing {filteredCustomers.length} customers
          </p>
        </div>

        {/* DESKTOP TABLE */}

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F5F9F8] text-[#64748B]">
              <tr>
                {[
                  "Customer",
                  "Total Bills",
                  "Total Purchase",
                  "Total Paid",
                  "Pending Amount",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap px-5 py-4 font-medium"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.map((customer) => (
                <tr
                  key={customer.id}
                  className="border-t border-[#E2E8E5] hover:bg-[#F5F9F8]"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0F766E]">
                        <UserRound size={18} />
                      </div>

                      <div>
                        <p className="font-semibold text-[#142D2A]">
                          {customer.name}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {customer.phone}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">{customer.total_orders}</td>

                  <td className="whitespace-nowrap px-5 py-4">
                    {money(customer.total_purchase)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    {money(customer.total_paid)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                        customer.pending_amount > 0
                          ? "bg-[#FEF3C7] text-[#B45309]"
                          : "bg-[#DCFCE7] text-[#166534]"
                      }`}
                    >
                      {customer.pending_amount > 0
                        ? money(customer.pending_amount)
                        : "No Dues"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        title="Edit customer"
                        onClick={() => openEditModal(customer)}
                        className="rounded-lg p-2 text-[#64748B] hover:bg-[#CCFBF1] hover:text-[#0F766E]"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => setSelectedCustomer(customer.id)}
                        className="flex items-center gap-1 whitespace-nowrap rounded-lg bg-[#CCFBF1] px-3 py-2 text-xs font-medium text-[#0F766E]"
                      >
                        View
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* MOBILE CUSTOMER CARDS */}

        <div className="divide-y divide-[#E2E8E5] md:hidden">
          {filteredCustomers.map((customer) => (
            <div key={customer.id} className="space-y-4 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0F766E]">
                    <UserRound size={18} />
                  </div>

                  <div>
                    <p className="font-semibold text-[#142D2A]">
                      {customer.name}
                    </p>
                    <p className="text-xs text-[#64748B]">{customer.phone}</p>
                  </div>
                </div>

                <button
                  aria-label="Edit customer"
                  onClick={() => openEditModal(customer)}
                  className="rounded-lg bg-[#F5F9F8] p-2 text-[#64748B]"
                >
                  <Pencil size={16} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F5F9F8] p-3">
                <div>
                  <p className="text-xs text-[#64748B]">Total Purchase</p>
                  <p className="mt-1 font-semibold text-[#142D2A]">
                    {money(customer.total_purchase)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#64748B]">Pending Amount</p>
                  <p
                    className={`mt-1 font-semibold ${
                      customer.pending_amount > 0
                        ? "text-[#B45309]"
                        : "text-[#166534]"
                    }`}
                  >
                    {money(customer.pending_amount)}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedCustomer(customer.id)}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#CCFBF1] py-2.5 text-sm font-medium text-[#0F766E]"
              >
                View Customer
                <ChevronRight size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* EMPTY STATE */}

        {filteredCustomers.length === 0 && (
          <div className="py-14 text-center">
            <Users size={36} className="mx-auto text-[#94A3B8]" />
            <p className="mt-3 font-medium text-[#142D2A]">
              No customers found
            </p>
            <p className="mt-1 text-sm text-[#64748B]">
              Add a customer or change your search filters.
            </p>
          </div>
        )}
      </div>

      {/* MODALS */}

      {showModal && (
        <CustomerModal
          customer={editingCustomer}
          onClose={() => setShowModal(false)}
        />
      )}

      {selectedCustomer && (
        <CustomerDetails
          customerId={selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
        />
      )}
    </div>
  );
}
