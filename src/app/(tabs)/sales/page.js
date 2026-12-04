

import { getSalesAnalytics } from "@/app/actions/sales";
import SalesClient from "./SalesClient";

export const dynamic = "force-dynamic";

export default async function SalesPage() {
  const result = await getSalesAnalytics();

  if (!result.success) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {result.message}
      </div>
    );
  }

  return (
    <SalesClient
      products={result.data.products}
      sales={result.data.sales}
    />
  );
}
