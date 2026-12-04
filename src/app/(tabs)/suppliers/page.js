
import { getSuppliers } from "@/app/actions/suppliers";
import SupplierStats from "./SupplierStats";
import SuppliersClient from "./SuppliersClient";

export default async function SuppliersPage() {
  const result = await getSuppliers();

  return (
    <SuppliersClient
      suppliers={result.data || []}
      error={!result.success ? result.message : null}
    />
  );
}