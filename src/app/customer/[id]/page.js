
import { getPublicInvoice } from "@/app/actions/billing";
import PublicInvoice from "./PublicInvoice";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Customer Invoice",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function InvoicePage({ params }) {
  const { id } = await params;

  const result = await getPublicInvoice(id);

  if (!result.success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F9F8] p-5">
        <div className="w-full max-w-md rounded-2xl border border-[#E2E8E5] bg-white p-8 text-center">
          <h1 className="text-xl font-bold text-[#142D2A]">
            Invoice Not Found
          </h1>

          <p className="mt-3 text-sm text-[#64748B]">
            This invoice is unavailable. Please contact
            the shop for assistance.
          </p>
        </div>
      </div>
    );
  }

  return <PublicInvoice invoice={result.data} />;
}