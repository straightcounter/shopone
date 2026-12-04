import { getBillingProducts } from "@/app/actions/billing";
import CreateBillClient from "./CreateBillClient";

export default async function CreateBillPage() {
  const result = await getBillingProducts();

  return (
    <CreateBillClient
      products={result.data || []}
      error={result.success ? null : result.message}
    />
  );
}