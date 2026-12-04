"use client";

import { useState } from "react";
import toast from "react-hot-toast";

import { ShoppingBag, Download, Package, Loader2 } from "lucide-react";

const SHOP_NAME = "Fashion House";

const currency = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

const pdfCurrency = (value) => `Rs. ${Number(value || 0).toFixed(2)}`;

const formatDate = (date) =>
  date
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

export default function PublicInvoice({ invoice }) {
  const [downloading, setDownloading] = useState(false);

  const items = invoice.sale_items || [];

  const status =
    invoice.payment_status === "paid"
      ? "Fully Paid"
      : invoice.payment_status === "partial"
        ? "Partially Paid"
        : "Unpaid";

  // ==========================================
  // DOWNLOAD PDF
  // ==========================================

  async function handleDownloadPDF() {
    if (downloading) return;

    setDownloading(true);

    try {
      const { jsPDF } = await import("jspdf");

      const { default: autoTable } = await import("jspdf-autotable");

      const doc = new jsPDF();

      const pageWidth = doc.internal.pageSize.getWidth();

      // SHOP HEADER

      doc.setFillColor(15, 118, 110);
      doc.rect(0, 0, pageWidth, 40, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(23);
      doc.setFont("helvetica", "bold");

      doc.text(SHOP_NAME, pageWidth / 2, 18, {
        align: "center",
      });

      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");

      doc.text("Thank you for shopping with us!", pageWidth / 2, 28, {
        align: "center",
      });

      // INVOICE INFORMATION

      doc.setTextColor(20, 45, 42);
      doc.setFontSize(12);

      doc.text(`Invoice: ${invoice.invoice_number}`, 14, 52);

      doc.text(`Date: ${formatDate(invoice.sale_date)}`, 14, 60);

      doc.text(`Customer: ${invoice.customer_name}`, 14, 68);

      doc.text(`Payment Status: ${status}`, 14, 76);

      // PRODUCTS TABLE

      autoTable(doc, {
        startY: 86,

        head: [["Product", "Qty", "Price", "Amount"]],

        body: items.map((item) => [
          item.products?.name || "Product",

          item.quantity,

          pdfCurrency(item.selling_price),

          pdfCurrency(Number(item.quantity) * Number(item.selling_price)),
        ]),

        theme: "striped",

        headStyles: {
          fillColor: [15, 118, 110],
          textColor: [255, 255, 255],
        },

        styles: {
          fontSize: 10,
          cellPadding: 4,
          overflow: "linebreak",
        },

        columnStyles: {
          1: { halign: "center" },
          2: { halign: "right" },
          3: { halign: "right" },
        },
      });

      // PAYMENT SUMMARY

      let summaryY = doc.lastAutoTable.finalY + 15;

      const pageHeight = doc.internal.pageSize.getHeight();

      if (summaryY + 65 > pageHeight) {
        doc.addPage();
        summaryY = 20;
      }

      function summaryRow(label, value, y, color = [20, 45, 42]) {
        doc.setTextColor(...color);
        doc.setFontSize(11);

        doc.text(label, 14, y);

        doc.text(value, pageWidth - 14, y, {
          align: "right",
        });
      }

      summaryRow("Subtotal", pdfCurrency(invoice.subtotal), summaryY);

      summaryRow(
        "Discount",
        `- ${pdfCurrency(invoice.discount)}`,
        summaryY + 9,
      );

      // TOTAL AMOUNT

      doc.setFillColor(204, 251, 241);

      doc.roundedRect(14, summaryY + 14, pageWidth - 28, 14, 2, 2, "F");

      doc.setFont("helvetica", "bold");

      summaryRow(
        "Total Amount",
        pdfCurrency(invoice.total_amount),
        summaryY + 23,
        [15, 118, 110],
      );

      summaryRow(
        "Amount Paid",
        pdfCurrency(invoice.paid_amount),
        summaryY + 38,
        [22, 101, 52],
      );

      summaryRow(
        "Remaining Due",
        pdfCurrency(invoice.due_amount),
        summaryY + 47,
        Number(invoice.due_amount) > 0 ? [220, 38, 38] : [22, 101, 52],
      );

      // FOOTER

      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 116, 139);
      doc.setFontSize(10);

      doc.text("Thank you! Visit us again.", pageWidth / 2, summaryY + 62, {
        align: "center",
      });

      doc.save(`${invoice.invoice_number}.pdf`);
    } catch (error) {
      console.error("PDF download error:", error);

      toast.error("Unable to download invoice.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F5F9F8] px-4 py-6 sm:py-10">
      <div className="mx-auto max-w-xl">
        <div className="overflow-hidden rounded-2xl border border-[#E2E8E5] bg-white shadow-sm">
          {/* SHOP HEADER */}

          <header className="border-b border-[#E2E8E5] px-5 py-7 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#CCFBF1] text-[#0F766E]">
              <ShoppingBag size={32} />
            </div>

            <h1 className="mt-4 text-2xl font-bold text-[#142D2A]">
              {SHOP_NAME}
            </h1>

            <p className="mt-2 text-sm text-[#64748B]">
              Thank you for shopping with us!
            </p>

            {/* DOWNLOAD BUTTON */}

            <button
              type="button"
              disabled={downloading}
              onClick={handleDownloadPDF}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] disabled:opacity-60"
            >
              {downloading ? (
                <Loader2 size={19} className="animate-spin" />
              ) : (
                <Download size={19} />
              )}

              {downloading ? "Preparing Invoice..." : "Download Invoice PDF"}
            </button>
          </header>

          <div className="space-y-6 p-5 sm:p-6">
            {/* INVOICE INFORMATION */}

            <section className="grid grid-cols-2 gap-x-4 gap-y-5">
              <div>
                <p className="text-xs text-[#64748B]">Invoice Number</p>

                <p className="mt-1 text-sm font-semibold text-[#142D2A]">
                  {invoice.invoice_number}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#64748B]">Bill Date</p>

                <p className="mt-1 text-sm font-semibold text-[#142D2A]">
                  {formatDate(invoice.sale_date)}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#64748B]">Customer Name</p>

                <p className="mt-1 break-words text-sm font-semibold text-[#142D2A]">
                  {invoice.customer_name}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#64748B]">Payment Status</p>

                <span
                  className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                    invoice.payment_status === "paid"
                      ? "bg-[#DCFCE7] text-[#166534]"
                      : invoice.payment_status === "partial"
                        ? "bg-[#FEF3C7] text-[#B45309]"
                        : "bg-[#FEE2E2] text-[#DC2626]"
                  }`}
                >
                  {status}
                </span>
              </div>
            </section>

            <div className="border-t border-[#E2E8E5]" />

            {/* PURCHASED PRODUCTS */}

            <section>
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-[#142D2A]">
                  Purchased Products
                </h2>

                <span className="text-xs text-[#64748B]">
                  {items.reduce((sum, item) => sum + Number(item.quantity), 0)}{" "}
                  units
                </span>
              </div>

              <div className="mt-4 divide-y divide-[#E2E8E5]">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 py-4">
                    <div className="shrink-0 rounded-xl bg-[#CCFBF1] p-3 text-[#0F766E]">
                      <Package size={23} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-semibold text-[#142D2A]">
                        {item.products?.name || "Product"}
                      </p>

                      <p className="mt-1 text-xs text-[#64748B]">
                        {item.quantity} × {currency(item.selling_price)}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-semibold text-[#142D2A]">
                      {currency(
                        Number(item.quantity) * Number(item.selling_price),
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <div className="border-t border-[#E2E8E5]" />

            {/* PAYMENT SUMMARY */}

            <section className="space-y-4">
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-[#64748B]">Subtotal</span>

                <span className="font-medium text-[#142D2A]">
                  {currency(invoice.subtotal)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-[#64748B]">Discount</span>

                <span className="font-medium text-[#B45309]">
                  - {currency(invoice.discount)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl bg-[#CCFBF1] p-4">
                <span className="font-semibold text-[#0F766E]">
                  Total Amount
                </span>

                <span className="text-xl font-bold text-[#0F766E]">
                  {currency(invoice.total_amount)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-[#64748B]">Amount Paid</span>

                <span className="font-semibold text-[#166534]">
                  {currency(invoice.paid_amount)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-[#64748B]">Remaining Due</span>

                <span
                  className={`font-semibold ${
                    Number(invoice.due_amount) > 0
                      ? "text-[#DC2626]"
                      : "text-[#166534]"
                  }`}
                >
                  {currency(invoice.due_amount)}
                </span>
              </div>
            </section>
          </div>

          {/* FOOTER */}

          <footer className="border-t border-[#E2E8E5] bg-[#F5F9F8] p-5 text-center">
            <p className="text-sm font-medium text-[#142D2A]">
              Thank you! Visit us again.
            </p>

            <p className="mt-2 text-xs text-[#64748B]">
              Powered by{" "}
              <span className="font-semibold text-[#0F766E]">ShopOne</span>
            </p>
          </footer>
        </div>
      </div>
    </main>
  );
}
