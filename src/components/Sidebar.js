"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Truck,
  PackagePlus,
  Boxes,
  Users,
  ShoppingCart,
  ReceiptText,
  Megaphone,
  BookOpen,
  ChartNoAxesCombined,
  Settings,
  Plus,
  ShoppingBag,
  X,
} from "lucide-react";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Suppliers", href: "/suppliers", icon: Truck },
      { label: "Purchases", href: "/purchases", icon: PackagePlus },
      { label: "Inventory", href: "/inventory", icon: Boxes },
      { label: "Customers", href: "/customers", icon: Users },
      { label: "Bills", href: "/bills", icon: ReceiptText },
      { label: "Sales", href: "/sales", icon: ShoppingCart },
    ],
  },
  {
    title: "GROWTH & INSIGHTS",
    items: [
      { label: "Marketing", href: "/marketing", icon: Megaphone },
      { label: "Catalogue", href: "/catalogue", icon: BookOpen },
      { label: "Reports", href: "/reports", icon: ChartNoAxesCombined },
    ],
  },
];

export default function Sidebar({ open, onClose }) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile Overlay */}

      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col
          border-r border-[#294440] bg-[#142D2A]
          transition-transform duration-300 ease-in-out
          lg:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Logo */}

        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-[#294440] px-5">

          <Link
            href="/dashboard"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E] shadow-lg shadow-black/10">
              <ShoppingBag
                size={21}
                className="text-white"
              />
            </div>

            <div>
              <h1 className="text-[19px] font-bold tracking-tight text-white">
                Shop
                <span className="text-[#5EEAD4]">
                  One
                </span>
              </h1>

              <p className="text-[10px] font-medium tracking-wide text-[#91AAA5]">
                STORE MANAGEMENT
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-2 text-[#A7BDB8] transition-colors hover:bg-[#254B45] hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>

        </div>

        {/* Create New Bill */}

        <div className="px-4 pb-5 pt-5">

          <Link
            href="/bills/create"
            onClick={onClose}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#2A9287] bg-[#0F766E] text-sm font-semibold text-white shadow-lg shadow-black/10 transition-all hover:bg-[#115E59] active:scale-[0.98]"
          >
            <Plus size={18} strokeWidth={2.5} />

            Create New Bill
          </Link>

        </div>

        {/* Navigation */}

        <nav className="min-h-0 flex-1 space-y-6 overflow-y-auto px-3 pb-5">

          {navigation.map((section) => (
            <div key={section.title}>

              {/* Section Heading */}

              <p className="mb-2.5 px-3 text-[10px] font-bold tracking-[0.13em] text-[#91AAA5]">
                {section.title}
              </p>

              <div className="space-y-1">

                {section.items.map((item) => {
                  const Icon = item.icon;

                  const active =
                    pathname === item.href ||
                    pathname.startsWith(item.href + "/");

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={`
                        group relative flex h-10 items-center gap-3
                        rounded-lg px-3 text-[13px] font-medium
                        transition-all duration-200
                        ${
                          active
                            ? "bg-[#254B45] font-semibold text-[#5EEAD4]"
                            : "text-[#C5D5D1] hover:bg-[#1E3D38] hover:text-white"
                        }
                      `}
                    >

                      {/* Active Indicator */}

                      {active && (
                        <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#5EEAD4]" />
                      )}

                      <Icon
                        size={18}
                        strokeWidth={active ? 2.2 : 1.8}
                        className={`
                          shrink-0 transition-colors
                          ${
                            active
                              ? "text-[#5EEAD4]"
                              : "text-[#A7BDB8] group-hover:text-white"
                          }
                        `}
                      />

                      <span>{item.label}</span>

                    </Link>
                  );
                })}

              </div>
            </div>
          ))}

        </nav>

        {/* Settings */}

        <div className="shrink-0 border-t border-[#294440] p-3">

          <Link
            href="/settings"
            onClick={onClose}
            className={`
              group relative flex h-10 items-center gap-3
              rounded-lg px-3 text-[13px] font-medium
              transition-colors
              ${
                pathname.startsWith("/settings")
                  ? "bg-[#254B45] text-[#5EEAD4]"
                  : "text-[#C5D5D1] hover:bg-[#1E3D38] hover:text-white"
              }
            `}
          >

            {pathname.startsWith("/settings") && (
              <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#5EEAD4]" />
            )}

            <Settings
              size={18}
              strokeWidth={1.8}
            />

            Settings

          </Link>

        </div>

      </aside>
    </>
  );
}