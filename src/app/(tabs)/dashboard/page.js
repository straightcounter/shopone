
import { getDashboardData } from "@/app/actions/dashboard";
import DashboardClient from "./DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const result = await getDashboardData();

  if (!result.success) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <h2 className="font-semibold text-red-700">
          Unable to load dashboard
        </h2>

        <p className="mt-1 text-sm text-red-600">
          {result.error}
        </p>
      </div>
    );
  }

  return <DashboardClient data={result.data} />;
}