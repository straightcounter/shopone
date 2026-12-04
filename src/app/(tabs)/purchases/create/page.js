
import { getPurchaseFormData } from "@/app/actions/purchases";
import CreatePurchaseClient from "./CreatePurchaseClient";

export default async function CreatePurchasePage() {
  const result = await getPurchaseFormData();

  return (
    <CreatePurchaseClient
      suppliers={result.suppliers || []}
      products={result.products || []}
      error={!result.success ? result.message : null}
    />
  );
}