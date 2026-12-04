"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { MessageCircle } from "lucide-react";

import {
  ArrowLeft,
  ReceiptText,
  UserRound,
  ShoppingCart,
  Wallet,
  Plus,
  History,
  Search,
  Package,
  X,
  Trash2,
  Loader2,
  CheckCircle2,
  UserRoundPlus,
  AlertCircle,
  AlertTriangle,
} from "lucide-react";
import { createBill, getBillingCustomer } from "@/app/actions/billing";

const currency = (value) =>
  Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

const roundMoney = (value) =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const inputClass =
  "w-full rounded-lg border border-[#E2E8E5] bg-white px-3 py-2.5 text-sm text-[#142D2A] outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#CCFBF1]";

const formatDate = (date) =>
  date
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

export default function CreateBillClient({ products = [], error }) {
  const router = useRouter();

  const requestId = useRef(null);
  const submitting = useRef(false);

  // CUSTOMER STATES
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
  });

  const [customerDetails, setCustomerDetails] = useState(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [verifiedPhone, setVerifiedPhone] = useState("");
  const [lookupRetry, setLookupRetry] = useState(0);

  // BILL STATES
  const [items, setItems] = useState([]);
  const [discount, setDiscount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [fullPayment, setFullPayment] = useState(true);
  const [paidAmount, setPaidAmount] = useState("");

  // MODAL STATES
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [successBill, setSuccessBill] = useState(null);

  // ==========================================
  // AUTOMATIC CUSTOMER LOOKUP
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    setCustomerDetails(null);
    setLookupError("");
    setVerifiedPhone("");

    if (customer.phone.length !== 10) {
      setLookupLoading(false);
      return;
    }

    setLookupLoading(true);

    const phone = customer.phone;

    const timer = setTimeout(async () => {
      try {
        const result = await getBillingCustomer(phone);

        if (cancelled) return;

        if (!result.success) {
          setLookupError(result.message);
          return;
        }

        setVerifiedPhone(phone);

        if (result.data) {
          setCustomerDetails(result.data);

          setCustomer((prev) =>
            prev.phone === phone
              ? {
                  ...prev,
                  name: result.data.name,
                }
              : prev,
          );
        }
      } catch {
        if (!cancelled) {
          setLookupError("Unable to fetch customer details.");
        }
      } finally {
        if (!cancelled) {
          setLookupLoading(false);
        }
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [customer.phone, lookupRetry]);

  // ==========================================
  // BILL CALCULATIONS
  // ==========================================

  const subtotal = roundMoney(
    items.reduce(
      (sum, item) =>
        sum +
        roundMoney(
          Number(item.quantity || 0) * Number(item.selling_price || 0),
        ),
      0,
    ),
  );

  const total = roundMoney(Math.max(0, subtotal - Number(discount || 0)));

  const received = fullPayment ? total : roundMoney(Number(paidAmount || 0));

  const currentDue = roundMoney(Math.max(0, total - received));

  const previousDue = Number(customerDetails?.outstanding_due || 0);

  const totalCustomerDue = roundMoney(previousDue + currentDue);

  const totalQuantity = items.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0,
  );

  const customerVerified =
    customer.phone.length === 10 &&
    verifiedPhone === customer.phone &&
    !lookupLoading &&
    !lookupError;

  // ==========================================
  // PRODUCT SEARCH
  // ==========================================

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.product_code} ${product.category}`
      .toLowerCase()
      .includes(productSearch.toLowerCase()),
  );

  // ==========================================
  // ADD PRODUCT
  // ==========================================

  function handleAddProduct(product) {
    setItems((prev) => {
      const exists = prev.some((item) => item.product_id === product.id);

      if (exists) return prev;

      return [
        ...prev,
        {
          product_id: product.id,
          product_code: product.product_code,
          name: product.name,
          category: product.category,
          stock_quantity: product.stock_quantity,
          average_purchase_cost: product.average_purchase_cost,
          quantity: 1,
          selling_price: product.selling_price ?? "",
        },
      ];
    });
  }

  // ==========================================
  // UPDATE PRODUCT
  // ==========================================

  function handleUpdateItem(productId, field, value) {
    setItems((prev) =>
      prev.map((item) =>
        item.product_id === productId ? { ...item, [field]: value } : item,
      ),
    );
  }

  function handleRemoveItem(productId) {
    setItems((prev) => prev.filter((item) => item.product_id !== productId));
  }

  function handleShareWhatsApp() {
    if (!successBill) return;

    if (!successBill.sale_id) {
      toast.error("Invoice link is unavailable.");
      return;
    }

    let phone = String(customer.phone || "").replace(/\D/g, "");

    // Add Indian country code
    if (phone.length === 10) {
      phone = `91${phone}`;
    }

    if (phone && !/^[1-9]\d{7,14}$/.test(phone)) {
      toast.error("Invalid customer mobile number.");
      return;
    }

    // Customer invoice link
    const invoiceUrl = `${window.location.origin}/customer/${successBill.sale_id}`;

    // WhatsApp message
    const message = [
      `Hello ${customer.name || "Customer"}! `,
      "",
      "Thank you for shopping with us.",
      "",
      `*Invoice:* ${successBill.invoice_number}`,
      `*Total Amount:* ${currency(successBill.total_amount)}`,
      "",
      "View and download your invoice:",
      invoiceUrl,
      "",
      "Thank you! Visit us again.",
    ].join("\n");

    const whatsappUrl = phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  }

  // ==========================================
  // SAVE BILL
  // ==========================================

  async function handleSaveBill() {
    if (submitting.current || successBill || error) return;

    if (!items.length) {
      return toast.error("Add at least one product.");
    }

    if (customer.phone && !/^\d{10}$/.test(customer.phone)) {
      return toast.error("Enter a valid mobile number.");
    }

    if (customer.phone && !customerVerified) {
      return toast.error("Complete customer verification first.");
    }

    if (customer.phone && !customer.name.trim()) {
      return toast.error("Enter customer name.");
    }

    if (customer.name.trim() && !customer.phone) {
      return toast.error("Enter customer mobile number.");
    }

    for (const item of items) {
      const quantity = Number(item.quantity);
      const price = Number(item.selling_price);

      if (
        !Number.isSafeInteger(quantity) ||
        quantity <= 0 ||
        quantity > item.stock_quantity
      ) {
        return toast.error(`Invalid quantity for ${item.name}.`);
      }

      if (
        item.selling_price === "" ||
        item.selling_price == null ||
        !Number.isFinite(price) ||
        price < 0 ||
        roundMoney(price) !== price
      ) {
        return toast.error(`Enter a valid selling price for ${item.name}.`);
      }
    }

    const discountValue = Number(discount || 0);

    if (
      !Number.isFinite(discountValue) ||
      discountValue < 0 ||
      discountValue > subtotal ||
      roundMoney(discountValue) !== discountValue
    ) {
      return toast.error("Invalid discount amount.");
    }

    const rawPayment = fullPayment ? total : Number(paidAmount || 0);

    if (
      !Number.isFinite(rawPayment) ||
      rawPayment < 0 ||
      rawPayment > total ||
      roundMoney(rawPayment) !== rawPayment
    ) {
      return toast.error("Invalid payment amount.");
    }

    if (currentDue > 0 && !customer.phone) {
      return toast.error("Customer details are required for pending payments.");
    }

    submitting.current = true;
    setLoading(true);

    const toastId = toast.loading("Generating bill...");

    try {
      if (!requestId.current) {
        requestId.current = crypto.randomUUID();
      }

      const payload = {
        request_id: requestId.current,

        customer_name: customer.name.trim(),
        customer_phone: customer.phone,

        discount: discountValue,
        paid_amount: received,

        payment_method: received > 0 ? paymentMethod : null,

        items: items.map((item) => ({
          product_id: item.product_id,
          quantity: Number(item.quantity),
          selling_price: Number(item.selling_price),
        })),
      };

      const result = await createBill(payload);

      if (!result.success) {
        toast.error(result.message, {
          id: toastId,
        });

        router.refresh();
        return;
      }

      toast.success("Bill generated successfully!", {
        id: toastId,
      });

      setSuccessBill(result.data);

      router.refresh();
    } catch (error) {
      toast.error(error.message || "Unable to generate bill.", { id: toastId });
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  // ==========================================
  // CREATE ANOTHER BILL
  // ==========================================

  function handleNewBill() {
    requestId.current = null;

    setCustomer({
      name: "",
      phone: "",
    });

    setCustomerDetails(null);
    setVerifiedPhone("");
    setLookupError("");

    setItems([]);
    setDiscount("");
    setPaidAmount("");
    setFullPayment(true);
    setPaymentMethod("cash");

    setSuccessBill(null);

    router.refresh();
  }

  // ==========================================
  // CUSTOMER STATISTICS
  // ==========================================

  const customerStats = [
    {
      label: "Total Purchased",
      value: currency(customerDetails?.total_spent),
      color: "text-[#0F766E]",
    },
    {
      label: "Total Orders",
      value: customerDetails?.total_orders || 0,
      color: "text-[#142D2A]",
    },
    {
      label: "Outstanding Due",
      value: currency(customerDetails?.outstanding_due),
      color: previousDue > 0 ? "text-[#DC2626]" : "text-[#166534]",
    },
    {
      label: "Last Visit",
      value: formatDate(customerDetails?.last_visit),
      color: "text-[#142D2A]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}

      <div className="flex items-center gap-4">
        <Link
          href="/bills"
          className="rounded-lg border border-[#E2E8E5] bg-white p-2.5 text-[#64748B] hover:bg-[#CCFBF1] hover:text-[#0F766E]"
        >
          <ArrowLeft size={20} />
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-[#142D2A]">Create Bill</h1>

          <p className="mt-1 text-sm text-[#64748B]">
            Create a new sale and generate customer invoice.
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-4 text-sm text-[#DC2626]">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <fieldset disabled={loading || Boolean(successBill)} className="min-w-0">
        {/* MAIN BILLING LAYOUT */}

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
          {/* LEFT SECTION */}

          <div className="space-y-5 xl:sticky xl:top-24">
            {/* CUSTOMER DETAILS */}

            <section className="rounded-xl border border-[#E2E8E5] bg-white">
              <div className="flex items-center gap-3 border-b border-[#E2E8E5] p-4">
                <div className="rounded-lg bg-[#CCFBF1] p-2 text-[#0F766E]">
                  <UserRound size={20} />
                </div>

                <div>
                  <h2 className="font-semibold text-[#142D2A]">
                    Customer Details
                  </h2>

                  <p className="text-xs text-[#64748B]">
                    New or existing customer
                  </p>
                </div>
              </div>

              <div className="space-y-4 p-4">
                {/* MOBILE NUMBER */}

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#142D2A]">
                    Mobile Number
                  </label>

                  <div className="relative">
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="Enter mobile number"
                      value={customer.phone}
                      onChange={(e) => {
                        setCustomer({
                          phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                          name: "",
                        });

                        setCustomerDetails(null);
                        setVerifiedPhone("");
                        setLookupError("");
                      }}
                      className={`${inputClass} pr-10`}
                    />

                    {lookupLoading && (
                      <Loader2
                        size={17}
                        className="absolute right-3 top-3 animate-spin text-[#0F766E]"
                      />
                    )}

                    {customerVerified && customerDetails && (
                      <CheckCircle2
                        size={17}
                        className="absolute right-3 top-3 text-[#166534]"
                      />
                    )}
                  </div>
                </div>

                {/* CUSTOMER NAME */}

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#142D2A]">
                    Customer Name
                  </label>

                  <input
                    type="text"
                    placeholder="Enter customer name"
                    value={customer.name}
                    readOnly={Boolean(customerDetails)}
                    disabled={Boolean(customer.phone) && !customerVerified}
                    onChange={(e) =>
                      setCustomer((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    className={`${inputClass} read-only:bg-[#F5F9F8] disabled:bg-[#F5F9F8]`}
                  />
                </div>

                {/* CUSTOMER STATUS */}

                {lookupLoading ? (
                  <div className="flex items-center gap-2 rounded-lg bg-[#F5F9F8] p-3 text-xs text-[#64748B]">
                    <Loader2 size={15} className="animate-spin" />
                    Searching customer...
                  </div>
                ) : lookupError ? (
                  <div className="rounded-lg bg-[#FEE2E2] p-3 text-xs text-[#DC2626]">
                    {lookupError}

                    <button
                      type="button"
                      onClick={() => setLookupRetry((prev) => prev + 1)}
                      className="mt-2 block font-semibold underline"
                    >
                      Retry lookup
                    </button>
                  </div>
                ) : customerVerified && customerDetails ? (
                  <div className="flex items-center gap-2 rounded-lg bg-[#DCFCE7] p-3 text-xs font-medium text-[#166534]">
                    <CheckCircle2 size={16} />
                    Existing Customer
                  </div>
                ) : customerVerified ? (
                  <div className="flex items-start gap-2 rounded-lg bg-[#CCFBF1] p-3 text-xs text-[#0F766E]">
                    <UserRoundPlus size={17} className="shrink-0" />

                    <div>
                      <p className="font-semibold">New Customer</p>

                      <p className="mt-1">
                        Customer will be registered automatically during
                        billing.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg bg-[#F5F9F8] p-3 text-xs text-[#64748B]">
                    Leave customer details empty for a walk-in customer.
                  </div>
                )}
              </div>
            </section>

            {/* CUSTOMER OVERVIEW */}

            <section className="rounded-xl border border-[#E2E8E5] bg-white p-4">
              <h2 className="font-semibold text-[#142D2A]">
                Customer Overview
              </h2>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {customerStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-lg border border-[#E2E8E5] bg-[#F5F9F8] p-3"
                  >
                    <p className="text-xs text-[#64748B]">{stat.label}</p>

                    <p
                      className={`mt-2 break-words text-base font-semibold ${stat.color}`}
                    >
                      {customerDetails ? stat.value : "—"}
                    </p>
                  </div>
                ))}
              </div>

              {previousDue > 0 && (
                <div className="mt-3 flex items-start gap-2 rounded-lg bg-[#FEF3C7] p-3 text-xs text-[#B45309]">
                  <AlertTriangle size={16} className="shrink-0" />

                  <span>
                    Customer has {currency(previousDue)} in previous outstanding
                    payments.
                  </span>
                </div>
              )}
            </section>

            {/* RECENT PURCHASES */}

            <section className="rounded-xl border border-[#E2E8E5] bg-white p-4">
              <div className="flex items-center gap-2">
                <History size={18} className="text-[#0F766E]" />

                <h2 className="font-semibold text-[#142D2A]">
                  Recent Purchases
                </h2>
              </div>

              {customerDetails?.recent_purchases?.length > 0 ? (
                <div className="mt-3 divide-y divide-[#E2E8E5]">
                  {customerDetails.recent_purchases.map((sale) => {
                    const due = roundMoney(
                      Number(sale.total_amount) - Number(sale.paid_amount),
                    );

                    return (
                      <div
                        key={sale.id}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#0F766E]">
                            {sale.invoice_number}
                          </p>

                          <p className="mt-1 text-xs text-[#64748B]">
                            {formatDate(sale.sale_date)}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-semibold text-[#142D2A]">
                            {currency(sale.total_amount)}
                          </p>

                          <p
                            className={`mt-1 text-xs ${
                              due > 0 ? "text-[#DC2626]" : "text-[#166534]"
                            }`}
                          >
                            {due > 0 ? `${currency(due)} due` : "Paid"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center py-8 text-center">
                  <History size={28} className="text-[#CBD5E1]" />

                  <p className="mt-3 text-xs text-[#64748B]">
                    {customerVerified
                      ? "No previous purchases found."
                      : "Enter mobile number to view purchase history."}
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* RIGHT SECTION */}

          <div className="min-w-0 space-y-5">
            {/* BILL ITEMS */}

            <section className="overflow-hidden rounded-xl border border-[#E2E8E5] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8E5] p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-[#CCFBF1] p-2 text-[#0F766E]">
                    <ShoppingCart size={20} />
                  </div>

                  <div>
                    <h2 className="font-semibold text-[#142D2A]">Bill Items</h2>

                    <p className="text-xs text-[#64748B]">
                      Select products from inventory
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={Boolean(error)}
                  onClick={() => {
                    setProductSearch("");
                    setProductModalOpen(true);
                  }}
                  className="flex items-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#115E59] disabled:opacity-50"
                >
                  <Plus size={17} />
                  Add Product
                </button>
              </div>

              {!items.length ? (
                <div className="flex min-h-[260px] flex-col items-center justify-center p-6 text-center">
                  <div className="rounded-full bg-[#F5F9F8] p-5">
                    <ShoppingCart size={32} className="text-[#0F766E]" />
                  </div>

                  <h3 className="mt-4 font-semibold text-[#142D2A]">
                    No products added
                  </h3>

                  <p className="mt-1 text-sm text-[#64748B]">
                    Add products from your inventory to start creating a bill.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[580px] text-left">
                    <thead className="bg-[#F5F9F8] text-xs font-medium text-[#64748B]">
                      <tr>
                        <th className="px-4 py-3">Product</th>
                        <th className="px-3 py-3">Qty</th>
                        <th className="px-3 py-3">Price (₹)</th>
                        <th className="px-3 py-3 text-right">Amount</th>
                        <th className="px-3 py-3"></th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#E2E8E5]">
                      {items.map((item) => (
                        <tr key={item.product_id} className="align-top">
                          <td className="px-4 py-4">
                            <p className="text-sm font-semibold text-[#142D2A]">
                              {item.name}
                            </p>

                            <p className="mt-1 text-xs text-[#64748B]">
                              {item.product_code}
                            </p>

                            <p className="mt-1 text-xs text-[#166534]">
                              {item.stock_quantity} pcs available
                            </p>

                            {item.selling_price !== "" &&
                              Number(item.selling_price) <
                                Number(item.average_purchase_cost) && (
                                <p className="mt-1 text-xs text-[#B45309]">
                                  Below purchase cost
                                </p>
                              )}
                          </td>

                          <td className="px-3 py-4">
                            <input
                              type="number"
                              min="1"
                              max={item.stock_quantity}
                              step="1"
                              value={item.quantity}
                              onChange={(e) =>
                                handleUpdateItem(
                                  item.product_id,
                                  "quantity",
                                  e.target.value,
                                )
                              }
                              className={`${inputClass} w-20`}
                            />

                            {Number(item.quantity) > item.stock_quantity && (
                              <p className="mt-1 text-xs text-[#DC2626]">
                                Exceeds stock
                              </p>
                            )}
                          </td>

                          <td className="px-3 py-4">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="Set price"
                              value={item.selling_price}
                              onChange={(e) =>
                                handleUpdateItem(
                                  item.product_id,
                                  "selling_price",
                                  e.target.value,
                                )
                              }
                              className={`${inputClass} w-28`}
                            />
                          </td>

                          <td className="whitespace-nowrap px-3 py-6 text-right text-sm font-semibold text-[#0F766E]">
                            {currency(
                              Number(item.quantity || 0) *
                                Number(item.selling_price || 0),
                            )}
                          </td>

                          <td className="px-3 py-4">
                            <button
                              type="button"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => handleRemoveItem(item.product_id)}
                              className="rounded-lg p-2 text-[#DC2626] hover:bg-[#FEE2E2]"
                            >
                              <Trash2 size={17} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex justify-between border-t border-[#E2E8E5] bg-[#F5F9F8] px-5 py-3 text-sm text-[#64748B]">
                <span>{items.length} products</span>
                <span>{totalQuantity} units</span>
              </div>
            </section>

            {/* PAYMENT SUMMARY */}

            <section className="rounded-xl border border-[#E2E8E5] bg-white">
              <div className="flex items-center gap-3 border-b border-[#E2E8E5] p-5">
                <div className="rounded-lg bg-[#CCFBF1] p-2 text-[#0F766E]">
                  <Wallet size={20} />
                </div>

                <h2 className="font-semibold text-[#142D2A]">
                  Payment Summary
                </h2>
              </div>

              <div className="grid gap-6 p-5 lg:grid-cols-2">
                {/* PAYMENT METHOD */}

                <div className="space-y-4">
                  <label className="block text-sm font-medium text-[#142D2A]">
                    Payment Method
                  </label>

                  <div className="grid grid-cols-3 gap-2">
                    {["cash", "upi", "card"].map((method) => (
                      <button
                        type="button"
                        key={method}
                        onClick={() => setPaymentMethod(method)}
                        className={`rounded-lg border px-3 py-3 text-sm font-medium transition-colors ${
                          paymentMethod === method
                            ? "border-[#0F766E] bg-[#CCFBF1] text-[#0F766E]"
                            : "border-[#E2E8E5] text-[#64748B] hover:bg-[#F5F9F8]"
                        }`}
                      >
                        {method.toUpperCase()}
                      </button>
                    ))}
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 text-sm text-[#142D2A]">
                    <input
                      type="checkbox"
                      checked={fullPayment}
                      onChange={(e) => setFullPayment(e.target.checked)}
                      className="h-4 w-4 accent-[#0F766E]"
                    />
                    Full payment received
                  </label>

                  {!fullPayment && (
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-[#142D2A]">
                        Amount Received
                      </label>

                      <input
                        type="number"
                        min="0"
                        max={total}
                        step="0.01"
                        value={paidAmount}
                        onChange={(e) => setPaidAmount(e.target.value)}
                        placeholder="Enter received amount"
                        className={inputClass}
                      />
                    </div>
                  )}
                </div>

                {/* AMOUNT SUMMARY */}

                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#64748B]">Subtotal</span>

                    <span className="font-medium text-[#142D2A]">
                      {currency(subtotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-[#64748B]">Discount (₹)</span>

                    <input
                      type="number"
                      min="0"
                      max={subtotal}
                      step="0.01"
                      placeholder="0"
                      value={discount}
                      onChange={(e) => setDiscount(e.target.value)}
                      className={`${inputClass} max-w-[130px] text-right`}
                    />
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-[#F0FDFA] p-4">
                    <span className="font-medium text-[#0F766E]">
                      Total Amount
                    </span>

                    <span className="text-2xl font-bold text-[#0F766E]">
                      {currency(total)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-[#64748B]">Amount Received</span>

                    <span className="font-semibold text-[#166534]">
                      {currency(received)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-[#64748B]">Current Bill Due</span>

                    <span
                      className={`font-semibold ${
                        currentDue > 0 ? "text-[#DC2626]" : "text-[#166534]"
                      }`}
                    >
                      {currency(currentDue)}
                    </span>
                  </div>

                  {previousDue > 0 && (
                    <div className="space-y-3 border-t border-dashed border-[#E2E8E5] pt-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-[#64748B]">Previous Due</span>

                        <span className="font-medium text-[#B45309]">
                          {currency(previousDue)}
                        </span>
                      </div>

                      <div className="flex justify-between rounded-lg bg-[#FEE2E2] p-3 text-sm">
                        <span className="font-medium text-[#DC2626]">
                          Total Customer Due
                        </span>

                        <span className="font-bold text-[#DC2626]">
                          {currency(totalCustomerDue)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* SAVE BILL */}

              <div className="border-t border-[#E2E8E5] p-5">
                <button
                  type="button"
                  onClick={handleSaveBill}
                  disabled={
                    loading ||
                    !items.length ||
                    lookupLoading ||
                    Boolean(lookupError) ||
                    Boolean(error) ||
                    Boolean(successBill) ||
                    (Boolean(customer.phone) && !customerVerified)
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    <ReceiptText size={20} />
                  )}

                  {loading ? "Generating Bill..." : "Save & Generate Bill"}
                </button>
              </div>
            </section>
          </div>
        </div>
      </fieldset>

      {/* PRODUCT SELECTION MODAL */}

      {productModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setProductModalOpen(false)}
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Select products"
            className="relative flex max-h-[85dvh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8E5] p-5">
              <div>
                <h2 className="text-lg font-semibold text-[#142D2A]">
                  Select Products
                </h2>

                <p className="text-sm text-[#64748B]">
                  Choose products from inventory
                </p>
              </div>

              <button
                type="button"
                aria-label="Close product selection"
                onClick={() => setProductModalOpen(false)}
                className="rounded-lg p-2 text-[#64748B] hover:bg-[#F5F9F8]"
              >
                <X size={20} />
              </button>
            </div>

            {/* SEARCH */}

            <div className="p-4">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-3 text-[#64748B]"
                />

                <input
                  autoFocus
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search product name or code..."
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            {/* PRODUCT LIST */}

            <div className="space-y-2 overflow-y-auto px-4 pb-4">
              {filteredProducts.map((product) => {
                const selected = items.some(
                  (item) => item.product_id === product.id,
                );

                return (
                  <button
                    type="button"
                    key={product.id}
                    disabled={selected || product.stock_quantity <= 0}
                    onClick={() => handleAddProduct(product)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                      selected
                        ? "border-[#0F766E] bg-[#F0FDFA]"
                        : "border-[#E2E8E5] hover:border-[#0F766E] hover:bg-[#F5F9F8]"
                    }`}
                  >
                    <div className="rounded-lg bg-[#CCFBF1] p-3 text-[#0F766E]">
                      <Package size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-[#142D2A]">
                        {product.name}
                      </p>

                      <p className="text-xs text-[#64748B]">
                        {product.product_code} · {product.category}
                      </p>

                      <p className="mt-1 text-xs font-medium text-[#166534]">
                        {product.stock_quantity} pcs available
                      </p>
                    </div>

                    <div className="text-right">
                      <p
                        className={`text-sm font-semibold ${
                          product.selling_price == null
                            ? "text-[#B45309]"
                            : "text-[#0F766E]"
                        }`}
                      >
                        {product.selling_price == null
                          ? "Price not set"
                          : currency(product.selling_price)}
                      </p>

                      <div className="mt-2 flex justify-end text-[#0F766E]">
                        {selected ? (
                          <CheckCircle2 size={20} />
                        ) : (
                          <Plus size={20} />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}

              {!filteredProducts.length && (
                <div className="py-10 text-center text-sm text-[#64748B]">
                  No products found.
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-[#E2E8E5] p-4">
              <span className="text-sm text-[#64748B]">
                {items.length} products selected
              </span>

              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="rounded-lg bg-[#0F766E] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#115E59]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BILL SUCCESS MODAL */}

      {successBill && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Bill generated successfully"
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 text-center shadow-xl"
          >
            {/* SUCCESS ICON */}

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#DCFCE7]">
              <CheckCircle2 size={44} className="text-[#166534]" />
            </div>

            <h2 className="mt-5 text-xl font-bold text-[#142D2A]">
              Bill Generated Successfully!
            </h2>

            <p className="mt-2 text-sm text-[#64748B]">Invoice Number</p>

            <p className="mt-1 text-lg font-semibold text-[#0F766E]">
              {successBill.invoice_number}
            </p>

            {/* PAYMENT SUMMARY */}

            <div className="mt-5 space-y-3 rounded-xl bg-[#F5F9F8] p-5">
              <p className="text-xs text-[#64748B]">Total Bill Amount</p>

              <p className="text-3xl font-bold text-[#0F766E]">
                {currency(successBill.total_amount)}
              </p>

              <div className="flex justify-between border-t border-[#E2E8E5] pt-3 text-sm">
                <span className="text-[#64748B]">Amount Paid</span>

                <span className="font-semibold text-[#166534]">
                  {currency(successBill.paid_amount)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-[#64748B]">Outstanding Due</span>

                <span
                  className={`font-semibold ${
                    Number(successBill.due_amount) > 0
                      ? "text-[#DC2626]"
                      : "text-[#166534]"
                  }`}
                >
                  {currency(successBill.due_amount)}
                </span>
              </div>
            </div>

            <p className="mt-4 text-sm text-[#166534]">
              Sale recorded and inventory updated.
            </p>

            {/* ACTION BUTTONS */}

            {/* ACTION BUTTONS */}

            <div className="mt-6 space-y-3">
              {/* SHARE WHATSAPP */}

              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] py-3.5 text-sm font-semibold text-[#166534] transition-colors hover:bg-[#BBF7D0]"
              >
                <MessageCircle size={19} />
                Share on WhatsApp
              </button>

              {/* CANCEL */}

              <button
                type="button"
                 onClick={() => router.replace("/bills")}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8E5] bg-white py-3.5 text-sm font-semibold text-[#64748B] transition-colors hover:bg-[#F5F9F8] hover:text-[#142D2A]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
