
import { getBills } from "@/app/actions/billing";
import BillsClient from "./BillsClient";

export default async function BillsPage() {
  const result = await getBills();

  return (
    <BillsClient
      bills={result.data || []}
      error={result.success ? null : result.message}
    />
  );
}