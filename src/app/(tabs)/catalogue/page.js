
import { getCatalogueProducts } from "@/app/actions/catalogue";
import CatalogueClient from "./CatalogueClient";

export const dynamic = "force-dynamic";

export default async function CataloguePage() {
  const result = await getCatalogueProducts();

  if (!result.success) {
    return (
      <div className="rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-5">
        <h2 className="font-semibold text-[#DC2626]">
          Unable to load catalogue
        </h2>

        <p className="mt-1 text-sm text-[#DC2626]">
          {result.error}
        </p>
      </div>
    );
  }

  return (
    <CatalogueClient initialProducts={result.data} />
  );
}