
import { getCustomers } from "@/app/actions/customers";
import CustomersClient from "./CustomersClient";
export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const result = await getCustomers();

  if (!result.success) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
        {result.message}
      </div>
    );
  }

  return <CustomersClient customers={result.data} />;
}
