
import { getProducts } from "@/app/actions/inventory";
import InventoryClient from "./InventoryClient";

export default async function InventoryPage() {
  const result = await getProducts();

  return (
    <InventoryClient
      products={result.data || []}
      error={!result.success ? result.message : null}
    />
  );
}