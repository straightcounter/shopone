
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  ShoppingBag,
  Plus,
} from "lucide-react";
import Sidebar from "@/components/Sidebar";

const pageTitles = {
  dashboard: "Dashboard",
  suppliers: "Suppliers",
  purchases: "Purchases",
  inventory: "Inventory",
  customers: "Customers",
  sales: "Sales",
  bills: "Bills",
  marketing: "Marketing",
  catalogue: "Catalogue",
  reports: "Reports",
  settings: "Settings",
};

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  const segment = pathname.split("/").filter(Boolean)[0];
  const pageTitle = pageTitles[segment] || "ShopOne";

  return (
    <div className="min-h-screen bg-[#F5F9F8]">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Right content area */}
      <div className="min-h-screen lg:pl-[260px]">
        {/* Top Header */}
        {/* <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-[#E2E8E5] bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg p-2 text-[#142D2A] hover:bg-[#F5F9F8] lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-[11px] font-medium text-[#64748B]">
                ShopOne / Overview
              </p>
              <h2 className="text-lg font-semibold tracking-tight text-[#142D2A]">
                {pageTitle}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/bills/create"
              className="flex h-9 items-center gap-2 rounded-lg border border-[#E2E8E5] bg-white px-3 text-xs font-semibold text-[#0F766E] transition-colors hover:border-[#0F766E] hover:bg-[#CCFBF1] sm:text-sm"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">New Bill</span>
              <span className="sm:hidden">Bill</span>
            </Link>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0F766E]">
              <ShoppingBag size={17} />
            </div>
          </div>
        </header> */}

        {/* Dynamic page content */}
        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
