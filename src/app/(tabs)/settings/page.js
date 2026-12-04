import Link from "next/link";

import {
  Database,
  HardDrive,
  Wifi,
  WifiOff,
  Globe,
  ExternalLink,
  Package,
  Users,
  Truck,
  Receipt,
  ShoppingCart,
  Images,
  ShoppingBag,
  RefreshCw,
  Info,
  Server,
} from "lucide-react";
import { getSystemStats } from "@/app/actions/settings";


export const dynamic = "force-dynamic";

// CONFIGURED STORAGE LIMITS

const DATABASE_LIMIT = 500 * 1000 * 1000;

const STORAGE_LIMIT = 1000 * 1000 * 1000;

// FORMAT STORAGE SIZE

function formatBytes(bytes = 0) {
  bytes = Number(bytes);

  if (bytes >= 1000 * 1000 * 1000) {
    return `${(bytes / (1000 * 1000 * 1000)).toFixed(2)} GB`;
  }

  if (bytes >= 1000 * 1000) {
    return `${(bytes / (1000 * 1000)).toFixed(2)} MB`;
  }

  if (bytes >= 1000) {
    return `${(bytes / 1000).toFixed(2)} KB`;
  }

  return `${bytes} B`;
}

// STORAGE CARD

function StorageCard({
  title,
  icon: Icon,
  used,
  limit,
  description,
}) {
  const percentage =
    used == null ? null : (Number(used) / limit) * 100;

  const available =
    used == null ? null : Math.max(limit - Number(used), 0);

  const progressColor =
    percentage >= 90
      ? "#DC2626"
      : percentage >= 75
        ? "#B45309"
        : "#0F766E";

  return (
    <div className="rounded-xl border border-[#E2E8E5] bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-[#64748B]">
          {title}
        </p>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
          <Icon size={22} />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-baseline gap-2">
        <h2 className="text-3xl font-bold text-[#142D2A]">
          {used == null ? "Unavailable" : formatBytes(used)}
        </h2>

        <span className="text-sm text-[#64748B]">
          / {formatBytes(limit)}
        </span>
      </div>

      <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-[#E2E8E5]">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${Math.min(percentage ?? 0, 100)}%`,
            backgroundColor: progressColor,
          }}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span
          className="text-xs font-semibold"
          style={{ color: progressColor }}
        >
          {percentage == null
            ? "Usage unavailable"
            : `${percentage.toFixed(2)}% used`}
        </span>

        <span className="text-xs text-[#64748B]">
          {available == null
            ? "—"
            : `${formatBytes(available)} available`}
        </span>
      </div>

      <p className="mt-4 border-t border-[#E2E8E5] pt-3 text-xs text-[#64748B]">
        {description}
      </p>
    </div>
  );
}

// STATUS CARD

function StatusCard({
  title,
  icon: Icon,
  status,
  description,
  active,
  website = false,
}) {
  return (
    <div className="rounded-xl border border-[#E2E8E5] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#64748B]">
          {title}
        </p>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
          <Icon size={22} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span
          className={`h-2.5 w-2.5 rounded-full ${
            active ? "bg-[#166534]" : "bg-[#B45309]"
          }`}
        />

        <h2
          className={`text-xl font-bold ${
            active
              ? "text-[#166534]"
              : "text-[#B45309]"
          }`}
        >
          {status}
        </h2>
      </div>

      <p className="mt-2 text-xs text-[#64748B]">
        {description}
      </p>

      {website && (
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex w-fit items-center gap-2 text-sm font-medium text-[#0F766E] hover:underline"
        >
          View Website

          <ExternalLink size={15} />
        </Link>
      )}
    </div>
  );
}

// RECORD CARD

function RecordCard({ title, value, icon: Icon }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-[#E2E8E5] bg-white p-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#CCFBF1] text-[#0F766E]">
        <Icon size={21} />
      </div>

      <div>
        <p className="text-xs font-medium text-[#64748B]">
          {title}
        </p>

        <h3 className="mt-1 text-xl font-bold text-[#142D2A]">
          {value == null
            ? "—"
            : Number(value).toLocaleString("en-IN")}
        </h3>
      </div>
    </div>
  );
}

// INFORMATION ROW

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#E2E8E5] py-4 last:border-0">
      <span className="text-sm text-[#64748B]">
        {label}
      </span>

      <span className="text-right text-sm font-semibold text-[#142D2A]">
        {value}
      </span>
    </div>
  );
}

// SETTINGS PAGE

export default async function SettingsPage() {
  const result = await getSystemStats();

  const stats = result.success ? result.data : {};

  const records = [
    {
      title: "Inventory Products",
      value: stats.products,
      icon: Package,
    },
    {
      title: "Customers",
      value: stats.customers,
      icon: Users,
    },
    {
      title: "Suppliers",
      value: stats.suppliers,
      icon: Truck,
    },
    {
      title: "Total Bills",
      value: stats.bills,
      icon: Receipt,
    },
    {
      title: "Purchase Orders",
      value: stats.purchases,
      icon: ShoppingCart,
    },
    {
      title: "Catalogue Products",
      value: stats.catalogue_products,
      icon: ShoppingBag,
    },
    {
      title: "Catalogue Images",
      value: stats.total_images,
      icon: Images,
    },
  ];

  return (
    <div className="min-w-0 space-y-6 pb-8">

      {/* PAGE HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#142D2A]">
            Settings
          </h1>

          <p className="mt-1 text-sm text-[#64748B]">
            Monitor your software, database and storage usage.
          </p>
        </div>

        <a
          href="/settings"
          className="flex items-center justify-center gap-2 rounded-lg border border-[#E2E8E5] bg-white px-4 py-2.5 text-sm font-medium text-[#0F766E] transition-colors hover:bg-[#CCFBF1]"
        >
          <RefreshCw size={17} />

          Refresh Status
        </a>
      </div>

      {/* ERROR MESSAGE */}

      {!result.success && (
        <div className="rounded-xl border border-[#FEE2E2] bg-[#FEE2E2] p-4">
          <p className="text-sm font-semibold text-[#DC2626]">
            Unable to fetch system statistics
          </p>

          <p className="mt-1 text-xs text-[#DC2626]">
            {result.error}
          </p>
        </div>
      )}

      {/* STORAGE OVERVIEW */}

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-[#142D2A]">
            Storage Overview
          </h2>

          <p className="mt-1 text-sm text-[#64748B]">
            Monitor how much storage your business is using.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <StorageCard
            title="Database Usage"
            icon={Database}
            used={stats.database_size}
            limit={DATABASE_LIMIT}
            description="Includes database tables, business records, indexes and other database objects."
          />

          <StorageCard
            title="File Storage Usage"
            icon={HardDrive}
            used={stats.storage_size}
            limit={STORAGE_LIMIT}
            description="Includes uploaded catalogue images and other stored files."
          />
        </div>
      </section>

      {/* SYSTEM STATUS */}

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-[#142D2A]">
            System Status
          </h2>

          <p className="mt-1 text-sm text-[#64748B]">
            Overview of your connected services.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <StatusCard
            title="Database Connection"
            icon={result.success ? Wifi : WifiOff}
            status={
              result.success ? "Connected" : "Check Connection"
            }
            description={
              result.success
                ? "Database statistics retrieved successfully."
                : "Database statistics could not be retrieved."
            }
            active={result.success}
          />

          <StatusCard
            title="Catalogue Website"
            icon={Globe}
            status="Enabled"
            description="Public website for customers. Open to verify availability."
            active={true}
            website
          />
        </div>
      </section>

      {/* DATABASE RECORDS */}

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-[#142D2A]">
            Database Records
          </h2>

          <p className="mt-1 text-sm text-[#64748B]">
            Total business records stored in your system.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {records.map((record) => (
            <RecordCard
              key={record.title}
              {...record}
            />
          ))}
        </div>
      </section>

      {/* SOFTWARE INFORMATION */}

      <section className="rounded-xl border border-[#E2E8E5] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#0F766E] text-white">
            <ShoppingBag size={27} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#142D2A]">
              ShopOne
            </h2>

            <p className="mt-1 text-sm text-[#64748B]">
              Business Management Software
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-[#E2E8E5]">
          <InfoRow
            label="Software Version"
            value="1.0.0"
          />

          <InfoRow
            label="License Type"
            value="One-time Purchase"
          />

          <InfoRow
            label="Database Provider"
            value="Supabase"
          />

          <InfoRow
            label="Hosting Provider"
            value="Vercel"
          />

          <InfoRow
            label="Software Subscription"
            value="Not Required"
          />

          <InfoRow
            label="Database Type"
            value="PostgreSQL"
          />
        </div>
      </section>

      {/* INFORMATION NOTE */}

      <div className="flex items-start gap-3 rounded-xl border border-[#E2E8E5] bg-[#CCFBF1]/40 p-4">
        <Info
          size={20}
          className="mt-0.5 shrink-0 text-[#0F766E]"
        />

        <div>
          <h3 className="text-sm font-semibold text-[#142D2A]">
            About Your Storage
          </h3>

          <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
            Your storage usage increases as you add products,
            customers, bills, purchases and catalogue images.
            Storage limits depend on your database provider
            and selected plan.
          </p>
        </div>
      </div>

      {/* FOOTER */}

      <div className="flex items-center justify-center gap-2 py-2 text-xs text-[#64748B]">
        <Server size={14} />

        Powered by ShopOne
      </div>
    </div>
  );
}