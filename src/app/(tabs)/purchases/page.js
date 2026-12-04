
import { getPurchaseFormData, getPurchases } from "@/app/actions/purchases";
import PurchasesClient from "./PurchasesClient";

export default async function PurchasesPage() {
  const result = await getPurchases();

  return (
    <PurchasesClient
      purchases={result.data || []}
      error={!result.success ? result.message : null}
    />
  );
}