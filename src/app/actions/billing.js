"use server";

import { supabase } from "@/lib/supabsae";
import { revalidatePath } from "next/cache";

const roundMoney = (value) =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const getToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

// ==========================================
// GET AVAILABLE PRODUCTS
// ==========================================

export async function getBillingProducts() {
  try {
    const { data, error } = await supabase
      .from("products")
      .select(`
        id,
        product_code,
        name,
        category,
        stock_quantity,
        average_purchase_cost,
        selling_price
      `)
      .gt("stock_quantity", 0)
      .order("name");

    if (error) throw error;

    return {
      success: true,
      data: data || [],
    };
  } catch (error) {
    return {
      success: false,
      message: error.message,
      data: [],
    };
  }
}

// ==========================================
// GET CUSTOMER DETAILS
// ==========================================

export async function getBillingCustomer(phone) {
  try {
    if (!/^\d{10}$/.test(phone)) {
      throw new Error("Invalid mobile number.");
    }

    const { data: customer, error } = await supabase
      .from("customers")
      .select("*")
      .eq("phone", phone)
      .maybeSingle();

    if (error) throw error;

    // New customer
    if (!customer) {
      return {
        success: true,
        data: null,
      };
    }

    // Fetch customer sales
    let sales = [];
    const pageSize = 500;
    let from = 0;

    while (true) {
      const { data, error: salesError } = await supabase
        .from("sales")
        .select(`
          id,
          invoice_number,
          sale_date,
          total_amount,
          paid_amount
        `)
        .eq("customer_id", customer.id)
        .order("sale_date", { ascending: false })
        .order("created_at", { ascending: false })
        .order("id")
        .range(from, from + pageSize - 1);

      if (salesError) throw salesError;

      sales.push(...(data || []));

      if (!data || data.length < pageSize) break;

      from += pageSize;
    }

    const totalSpent = sales.reduce(
      (sum, sale) => sum + Number(sale.total_amount),
      0
    );

    const totalPaid = sales.reduce(
      (sum, sale) => sum + Number(sale.paid_amount),
      0
    );

    return {
      success: true,
      data: {
        ...customer,

        total_orders: sales.length,

        total_spent: roundMoney(totalSpent),

        total_paid: roundMoney(totalPaid),

        outstanding_due: roundMoney(
          totalSpent - totalPaid
        ),

        last_visit: sales[0]?.sale_date || null,

        recent_purchases: sales.slice(0, 3),
      },
    };
  } catch (error) {
    return {
      success: false,
      message: error.message,
      data: null,
    };
  }
}

// ==========================================
// CREATE BILL
// ==========================================

export async function createBill(payload) {
  let saleId = null;

  // Track successfully updated products
  const updatedProducts = [];

  try {
    const {
      request_id,
      customer_name,
      customer_phone,
      items,
      discount,
      paid_amount,
      payment_method,
    } = payload;

    const name = customer_name?.trim() || "";
    const phone = customer_phone?.trim() || "";

    // ======================================
    // 1. VALIDATION
    // ======================================

    if (!request_id) {
      throw new Error("Missing transaction reference.");
    }

    // Check whether this request already created a bill
    const { data: existingSale, error: existingError } =
      await supabase
        .from("sales")
        .select(`
          id,
          invoice_number,
          customer_id,
          total_amount,
          paid_amount
        `)
        .eq("id", request_id)
        .maybeSingle();

    if (existingError) throw existingError;

    if (existingSale) {
      throw new Error(
        "A bill already exists for this request. Verify it before retrying."
      );
    }

    if (!Array.isArray(items) || !items.length) {
      throw new Error("Add at least one product.");
    }

    if (phone && !/^\d{10}$/.test(phone)) {
      throw new Error("Enter a valid mobile number.");
    }

    if (name && !phone) {
      throw new Error("Customer mobile number is required.");
    }

    const productIds = items.map(
      (item) => item.product_id
    );

    if (
      productIds.some((id) => !id) ||
      new Set(productIds).size !== productIds.length
    ) {
      throw new Error("Invalid or duplicate products.");
    }

    // ======================================
    // 2. FETCH LATEST PRODUCT DATA
    // ======================================

    const { data: products, error: productsError } =
      await supabase
        .from("products")
        .select(`
          id,
          name,
          stock_quantity,
          average_purchase_cost
        `)
        .in("id", productIds);

    if (productsError) throw productsError;

    const productMap = new Map(
      products.map((product) => [
        product.id,
        product,
      ])
    );

    let subtotal = 0;
    let totalCost = 0;

    const validatedItems = [];

    // ======================================
    // 3. VALIDATE STOCK AND PRICES
    // ======================================

    for (const item of items) {
      const product = productMap.get(
        item.product_id
      );

      if (!product) {
        throw new Error("Product not found.");
      }

      const quantity = Number(item.quantity);
      const sellingPrice = Number(item.selling_price);

      if (
        !Number.isSafeInteger(quantity) ||
        quantity <= 0
      ) {
        throw new Error(
          `Invalid quantity for ${product.name}.`
        );
      }

      if (quantity > product.stock_quantity) {
        throw new Error(
          `Insufficient stock for ${product.name}.`
        );
      }

      if (
        item.selling_price === "" ||
        item.selling_price == null ||
        !Number.isFinite(sellingPrice) ||
        sellingPrice < 0 ||
        roundMoney(sellingPrice) !== sellingPrice
      ) {
        throw new Error(
          `Invalid selling price for ${product.name}.`
        );
      }

      const purchaseCost = Number(
        product.average_purchase_cost
      );

      subtotal += roundMoney(
        quantity * sellingPrice
      );

      totalCost += quantity * purchaseCost;

      validatedItems.push({
        product_id: product.id,
        name: product.name,
        quantity,
        selling_price: sellingPrice,
        purchase_cost: purchaseCost,
        previous_stock: product.stock_quantity,
        previous_cost: product.average_purchase_cost,
      });
    }

    subtotal = roundMoney(subtotal);

    // ======================================
    // 4. CALCULATE BILL TOTAL
    // ======================================

    const discountAmount = Number(discount ?? 0);
    const paidAmount = Number(paid_amount ?? 0);

    if (
      !Number.isFinite(discountAmount) ||
      discountAmount < 0 ||
      discountAmount > subtotal ||
      roundMoney(discountAmount) !== discountAmount
    ) {
      throw new Error("Invalid discount amount.");
    }

    const totalAmount = roundMoney(
      subtotal - discountAmount
    );

    if (
      !Number.isFinite(paidAmount) ||
      paidAmount < 0 ||
      paidAmount > totalAmount ||
      roundMoney(paidAmount) !== paidAmount
    ) {
      throw new Error("Invalid payment amount.");
    }

    const dueAmount = roundMoney(
      totalAmount - paidAmount
    );

    if (dueAmount > 0 && !phone) {
      throw new Error(
        "Customer details are required for pending payments."
      );
    }

    if (
      paidAmount > 0 &&
      !["cash", "upi", "card"].includes(payment_method)
    ) {
      throw new Error("Invalid payment method.");
    }

    // ======================================
    // 5. FIND OR REGISTER CUSTOMER
    // ======================================

    let customerId = null;

    if (phone) {
      const {
        data: existingCustomer,
        error: customerError,
      } = await supabase
        .from("customers")
        .select("id")
        .eq("phone", phone)
        .maybeSingle();

      if (customerError) throw customerError;

      if (existingCustomer) {
        customerId = existingCustomer.id;
      } else {
        if (!name) {
          throw new Error("Customer name is required.");
        }

        // Prevent duplicate customers
        const { error: insertError } = await supabase
          .from("customers")
          .upsert(
            {
              name,
              phone,
            },
            {
              onConflict: "phone",
              ignoreDuplicates: true,
            }
          );

        if (insertError) throw insertError;

        const { data: customer, error: findError } =
          await supabase
            .from("customers")
            .select("id")
            .eq("phone", phone)
            .single();

        if (findError) throw findError;

        customerId = customer.id;
      }
    }

    // ======================================
    // 6. CREATE SALE RECORD
    // ======================================

    const { data: sale, error: saleError } =
      await supabase
        .from("sales")
        .insert({
          id: request_id,
          customer_id: customerId,
          sale_date: getToday(),
          subtotal,
          discount: discountAmount,
          total_amount: totalAmount,
          paid_amount: paidAmount,
          payment_method:
            paidAmount > 0 ? payment_method : null,
        })
        .select("id, invoice_number")
        .single();

    if (saleError) throw saleError;

    saleId = sale.id;

    // ======================================
    // 7. INSERT SALE ITEMS
    // ======================================

    const saleItems = validatedItems.map((item) => ({
      sale_id: saleId,
      product_id: item.product_id,
      quantity: item.quantity,
      purchase_cost: item.purchase_cost,
      selling_price: item.selling_price,
    }));

    const { error: itemsError } = await supabase
      .from("sale_items")
      .insert(saleItems);

    if (itemsError) throw itemsError;

    // ======================================
    // 8. DEDUCT INVENTORY STOCK
    // ======================================

    for (const item of validatedItems) {
      const newStock =
        item.previous_stock - item.quantity;

      const { data, error: stockError } =
        await supabase
          .from("products")
          .update({
            stock_quantity: newStock,
          })
          .eq("id", item.product_id)
          .eq("stock_quantity", item.previous_stock)
          .eq("average_purchase_cost", item.previous_cost)
          .select("id")
          .maybeSingle();

      if (stockError) throw stockError;

      if (!data) {
        throw new Error(
          `Stock or cost changed for ${item.name}. Please refresh and try again.`
        );
      }

      updatedProducts.push({
        id: item.product_id,
        previous_stock: item.previous_stock,
        new_stock: newStock,
        previous_cost: item.previous_cost,
      });
    }

    // ======================================
    // 9. RECORD PAYMENT
    // ======================================

    if (paidAmount > 0) {
      const { error: paymentError } = await supabase
        .from("payments")
        .insert({
          sale_id: saleId,
          amount: paidAmount,
          payment_method,
          payment_date: getToday(),
        });

      if (paymentError) throw paymentError;
    }

    // ======================================
    // 10. REVALIDATE PAGES
    // ======================================

    revalidatePath("/bills");
    revalidatePath("/bills/create");
    revalidatePath("/inventory");
    revalidatePath("/customers");
    revalidatePath("/sales");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: "Bill generated successfully.",

      data: {
        sale_id: saleId,
        invoice_number: sale.invoice_number,
        customer_id: customerId,
        subtotal,
        discount: discountAmount,
        total_amount: totalAmount,
        paid_amount: paidAmount,
        due_amount: dueAmount,
        gross_profit: roundMoney(
          totalAmount - totalCost
        ),
      },
    };
  } catch (error) {
    // ======================================
    // MANUAL RECOVERY
    // ======================================

    const recoveryErrors = [];

    // Restore stock for updated products
    for (const product of updatedProducts.reverse()) {
      try {
        const { data, error: restoreError } =
          await supabase
            .from("products")
            .update({
              stock_quantity: product.previous_stock,
            })
            .eq("id", product.id)
            .eq("stock_quantity", product.new_stock)
            .eq(
              "average_purchase_cost",
              product.previous_cost
            )
            .select("id")
            .maybeSingle();

        if (restoreError || !data) {
          recoveryErrors.push(
            `Unable to restore product ${product.id}`
          );
        }
      } catch {
        recoveryErrors.push(
          `Unable to restore product ${product.id}`
        );
      }
    }

    // Remove incomplete sale records only if
    // stock recovery was successful
    if (saleId && recoveryErrors.length === 0) {
      try {
        const { error: paymentDeleteError } =
          await supabase
            .from("payments")
            .delete()
            .eq("sale_id", saleId);

        if (paymentDeleteError) {
          throw paymentDeleteError;
        }

        const { error: itemsDeleteError } =
          await supabase
            .from("sale_items")
            .delete()
            .eq("sale_id", saleId);

        if (itemsDeleteError) {
          throw itemsDeleteError;
        }

        const { error: saleDeleteError } =
          await supabase
            .from("sales")
            .delete()
            .eq("id", saleId);

        if (saleDeleteError) {
          throw saleDeleteError;
        }
      } catch (cleanupError) {
        recoveryErrors.push(cleanupError.message);
      }
    }

    console.error("Create bill error:", error);
    console.error("Recovery errors:", recoveryErrors);

    return {
      success: false,

      message:
        recoveryErrors.length > 0
          ? "Bill failed and recovery is incomplete. Verify sales and inventory before retrying."
          : error.message || "Unable to generate bill.",
    };
  }
}

export async function getBills() {
  try {
    let bills = [];
    const pageSize = 500;
    let from = 0;

    while (true) {
      const { data, error } = await supabase
        .from("sales")
        .select(`
          id,
          invoice_number,
          customer_id,
          sale_date,
          subtotal,
          discount,
          total_amount,
          paid_amount,
          payment_method,
          created_at,
          customers (
            id,
            name,
            phone
          )
        `)
        .order("sale_date", { ascending: false })
        .order("created_at", { ascending: false })
        .order("id")
        .range(from, from + pageSize - 1);

      if (error) throw error;

      bills.push(...(data || []));

      if (!data || data.length < pageSize) break;

      from += pageSize;
    }

    const formattedBills = bills.map((bill) => {
      const total = Number(bill.total_amount);
      const paid = Number(bill.paid_amount);
      const due = roundMoney(total - paid);

      return {
        ...bill,

        customer_name:
          bill.customers?.name || "Walk-in Customer",

        customer_phone:
          bill.customers?.phone || "",

        due_amount: due,

        payment_status:
          due <= 0
            ? "paid"
            : paid > 0
              ? "partial"
              : "unpaid",
      };
    });

    return {
      success: true,
      data: formattedBills,
    };
  } catch (error) {
    console.error("Get bills error:", error);

    return {
      success: false,
      message: error.message,
      data: [],
    };
  }
}

export async function getBillDetails(id) {
  try {
    const { data, error } = await supabase
      .from("sales")
      .select(`
        *,
        customers (
          id,
          name,
          phone,
          address
        ),
        sale_items (
          id,
          product_id,
          quantity,
          selling_price,
          products (
            id,
            product_code,
            name,
            category
          )
        ),
        payments (
          id,
          amount,
          payment_method,
          payment_date
        )
      `)
      .eq("id", id)
      .single();

    if (error) throw error;

    const total = Number(data.total_amount);
    const paid = Number(data.paid_amount);
    const due = roundMoney(total - paid);

    return {
      success: true,

      data: {
        ...data,

        customer_name:
          data.customers?.name || "Walk-in Customer",

        customer_phone:
          data.customers?.phone || "",

        due_amount: due,

        payment_status:
          due <= 0
            ? "paid"
            : paid > 0
              ? "partial"
              : "unpaid",

        total_quantity: (data.sale_items || []).reduce(
          (sum, item) => sum + Number(item.quantity),
          0
        ),
      },
    };
  } catch (error) {
    return {
      success: false,
      message: error.message,
      data: null,
    };
  }
}

export async function receiveBillPayment(payload) {
  let updatedSale = null;

  try {
    const {
      sale_id,
      amount,
      payment_method,
      request_id,
    } = payload;

    const paymentAmount = Number(amount);

    // VALIDATION

    if (!sale_id || !request_id) {
      throw new Error("Invalid payment request.");
    }

    if (
      !Number.isFinite(paymentAmount) ||
      paymentAmount <= 0 ||
      roundMoney(paymentAmount) !== paymentAmount
    ) {
      throw new Error("Enter a valid payment amount.");
    }

    if (!["cash", "upi", "card"].includes(payment_method)) {
      throw new Error("Invalid payment method.");
    }

    // CHECK DUPLICATE PAYMENT

    const {
      data: existingPayment,
      error: existingError,
    } = await supabase
      .from("payments")
      .select("id, sale_id, amount, payment_method")
      .eq("id", request_id)
      .maybeSingle();

    if (existingError) throw existingError;

    if (existingPayment) {
      if (
        existingPayment.sale_id !== sale_id ||
        Number(existingPayment.amount) !== paymentAmount ||
        existingPayment.payment_method !== payment_method
      ) {
        throw new Error("Payment request does not match.");
      }

      return {
        success: true,
        message: "Payment already recorded.",
      };
    }

    // FETCH CURRENT BILL

    const { data: sale, error: saleError } = await supabase
      .from("sales")
      .select(`
        id,
        invoice_number,
        total_amount,
        paid_amount
      `)
      .eq("id", sale_id)
      .single();

    if (saleError) throw saleError;

    const totalAmount = Number(sale.total_amount);
    const previousPaid = Number(sale.paid_amount);

    const outstandingDue = roundMoney(
      totalAmount - previousPaid
    );

    // CHECK OUTSTANDING AMOUNT

    if (outstandingDue <= 0) {
      throw new Error("This bill is already fully paid.");
    }

    if (paymentAmount > outstandingDue) {
      throw new Error(
        `Payment cannot exceed the outstanding amount of ₹${outstandingDue}.`
      );
    }

    const newPaidAmount = roundMoney(
      previousPaid + paymentAmount
    );

    const remainingDue = roundMoney(
      totalAmount - newPaidAmount
    );

    // UPDATE SALE PAID AMOUNT
    // Conditional update prevents overwriting a concurrent payment.

    const {
      data: updated,
      error: updateError,
    } = await supabase
      .from("sales")
      .update({
        paid_amount: newPaidAmount,
      })
      .eq("id", sale_id)
      .eq("paid_amount", previousPaid)
      .eq("total_amount", totalAmount)
      .select("id")
      .maybeSingle();

    if (updateError) {
      console.error("Payment update error:", updateError);

      return {
        success: false,
        requires_verification: true,
        message:
          "Unable to confirm the bill update. Verify the payment before retrying.",
      };
    }

    if (!updated) {
      throw new Error(
        "Bill amount has changed. Reopen the bill and try again."
      );
    }

    updatedSale = {
      id: sale_id,
      previousPaid,
      newPaidAmount,
      totalAmount,
    };

    // INSERT PAYMENT HISTORY

    const { error: paymentError } = await supabase
      .from("payments")
      .insert({
        id: request_id,
        sale_id,
        amount: paymentAmount,
        payment_method,
        payment_date: getToday(),
      });

    if (paymentError) {
      // Check whether the insert actually succeeded
      // before attempting recovery.

      const {
        data: confirmedPayment,
        error: verificationError,
      } = await supabase
        .from("payments")
        .select("id, sale_id, amount, payment_method")
        .eq("id", request_id)
        .maybeSingle();

      if (verificationError) {
        return {
          success: false,
          requires_verification: true,
          message:
            "Payment could not be verified. Check the bill before retrying.",
        };
      }

      if (confirmedPayment) {
        const matches =
          confirmedPayment.sale_id === sale_id &&
          Number(confirmedPayment.amount) === paymentAmount &&
          confirmedPayment.payment_method === payment_method;

        if (!matches) {
          return {
            success: false,
            requires_verification: true,
            message: "Payment conflict. Verify the bill.",
          };
        }
      } else {
        // Restore the previous paid amount only if
        // no other operation has changed the bill.

        const {
          data: restored,
          error: restoreError,
        } = await supabase
          .from("sales")
          .update({
            paid_amount: previousPaid,
          })
          .eq("id", sale_id)
          .eq("paid_amount", newPaidAmount)
          .eq("total_amount", totalAmount)
          .select("id")
          .maybeSingle();

        if (restoreError || !restored) {
          return {
            success: false,
            requires_verification: true,
            message:
              "Payment recovery failed. Verify the bill and payment history before retrying.",
          };
        }

        updatedSale = null;

        throw new Error(
          "Unable to record payment. Please try again."
        );
      }
    }

    // PAYMENT SUCCESSFULLY RECORDED

    updatedSale = null;

    try {
      revalidatePath("/bills");
      revalidatePath("/customers");
      revalidatePath("/sales");
      revalidatePath("/dashboard");
    } catch (error) {
      console.error("Payment revalidation error:", error);
    }

    return {
      success: true,
      message: "Payment received successfully.",

      data: {
        sale_id,
        invoice_number: sale.invoice_number,
        amount_received: paymentAmount,
        paid_amount: newPaidAmount,
        due_amount: remainingDue,
        payment_status:
          remainingDue === 0 ? "paid" : "partial",
      },
    };
  } catch (error) {
    console.error("Receive payment error:", error);

    return {
      success: false,
      requires_verification: Boolean(updatedSale),
      message: updatedSale
        ? "Payment state is uncertain. Verify the bill before retrying."
        : error.message || "Unable to receive payment.",
    };
  }
}

export async function getPublicInvoice(id) {
  try {
    if (!id) {
      throw new Error("Invalid invoice.");
    }

    const { data, error } = await supabase
      .from("sales")
      .select(`
        id,
        invoice_number,
        sale_date,
        subtotal,
        discount,
        total_amount,
        paid_amount,
        customers (
          name
        ),
        sale_items (
          id,
          quantity,
          selling_price,
          products (
            name,
            product_code
          )
        )
      `)
      .eq("id", id)
      .single();

    if (error) throw error;

    const totalAmount = Number(data.total_amount);
    const paidAmount = Number(data.paid_amount);

    const dueAmount = roundMoney(
      totalAmount - paidAmount
    );

    return {
      success: true,
      data: {
        ...data,

        customer_name:
          data.customers?.name || "Walk-in Customer",

        due_amount: dueAmount,

        payment_status:
          dueAmount <= 0
            ? "paid"
            : paidAmount > 0
              ? "partial"
              : "unpaid",
      },
    };
  } catch (error) {
    console.error("Public invoice error:", error);

    return {
      success: false,
      message: "Invoice not found or unavailable.",
      data: null,
    };
  }
}