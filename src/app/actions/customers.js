
"use server";
import { supabase } from "@/lib/supabsae";
import { revalidatePath } from "next/cache";

function refreshPages() {
  revalidatePath("/customers");
  revalidatePath("/bills");
  revalidatePath("/sales");
  revalidatePath("/dashboard");
}

// GET ALL CUSTOMERS

export async function getCustomers() {
  try {
    const { data, error } = await supabase
      .from("customers")
      .select(`
        *,
        sales (
          id,
          total_amount,
          paid_amount,
          sale_date
        )
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const customers = data.map((customer) => {
      const sales = customer.sales || [];

      const totalPurchase = sales.reduce(
        (sum, sale) => sum + Number(sale.total_amount),
        0
      );

      const totalPaid = sales.reduce(
        (sum, sale) => sum + Number(sale.paid_amount),
        0
      );

      const pendingAmount = sales.reduce(
        (sum, sale) =>
          sum + Math.max(
            0,
            Number(sale.total_amount) - Number(sale.paid_amount)
          ),
        0
      );

      return {
        ...customer,
        total_orders: sales.length,
        total_purchase: totalPurchase,
        total_paid: totalPaid,
        pending_amount: pendingAmount,
      };
    });

    return { success: true, data: customers };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// ADD CUSTOMER

export async function addCustomer(payload) {
  try {
    const name = payload.name?.trim();
    const phone = payload.phone?.trim();

    if (!name || !/^[0-9]{10}$/.test(phone || "")) {
      throw new Error("Enter a valid name and 10-digit mobile number.");
    }

    const { data, error } = await supabase
      .from("customers")
      .insert({
        name,
        phone,
        address: payload.address?.trim() || null,
      })
      .select()
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new Error("Customer with this mobile number already exists.");
      }

      throw error;
    }

    refreshPages();

    return { success: true, data };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// UPDATE CUSTOMER

export async function updateCustomer(id, payload) {
  try {
    const name = payload.name?.trim();
    const phone = payload.phone?.trim();

    if (!name || !/^[0-9]{10}$/.test(phone || "")) {
      throw new Error("Enter a valid name and mobile number.");
    }

    const { data, error } = await supabase
      .from("customers")
      .update({
        name,
        phone,
        address: payload.address?.trim() || null,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    refreshPages();

    return { success: true, data };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// GET CUSTOMER DETAILS

export async function getCustomerDetails(customerId) {
  try {
    const { data, error } = await supabase
      .from("customers")
      .select(`
        *,
        sales (
          *,
          sale_items (
            *,
            products (*)
          ),
          payments (*)
        )
      `)
      .eq("id", customerId)
      .single();

    if (error) throw error;

    const sales = (data.sales || [])
      .map((sale) => ({
        ...sale,
        pending_amount: Math.max(
          0,
          Number(sale.total_amount) - Number(sale.paid_amount)
        ),
      }))
      .sort(
        (a, b) =>
          new Date(b.created_at) - new Date(a.created_at)
      );

    return {
      success: true,
      data: {
        ...data,
        sales,
        total_orders: sales.length,
        total_purchase: sales.reduce(
          (sum, sale) => sum + Number(sale.total_amount), 0
        ),
        total_paid: sales.reduce(
          (sum, sale) => sum + Number(sale.paid_amount), 0
        ),
        pending_amount: sales.reduce(
          (sum, sale) => sum + sale.pending_amount, 0
        ),
      },
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
}

// RECEIVE CUSTOMER PAYMENT

export async function receiveCustomerPayment(payload) {
  try {
    const { saleId, customerId, paymentMethod } = payload;
    const amount = Number(payload.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Enter a valid payment amount.");
    }

    if (!["Cash", "UPI"].includes(paymentMethod)) {
      throw new Error("Invalid payment method.");
    }

    const { data: sale, error: saleError } = await supabase
      .from("sales")
      .select("*")
      .eq("id", saleId)
      .eq("customer_id", customerId)
      .single();

    if (saleError) throw saleError;

    const pendingAmount =
      Number(sale.total_amount) - Number(sale.paid_amount);

    if (amount > pendingAmount) {
      throw new Error("Payment cannot exceed pending amount.");
    }

    const newPaidAmount =
      Math.round((Number(sale.paid_amount) + amount) * 100) / 100;

    const { data: payment, error: paymentError } = await supabase
      .from("payments")
      .insert({
        sale_id: saleId,
        amount,
        payment_method: paymentMethod,
        payment_date: new Date().toISOString(),
      })
      .select("id")
      .single();

    if (paymentError) throw paymentError;

    const { data: updatedSale, error: updateError } = await supabase
      .from("sales")
      .update({
        paid_amount: newPaidAmount,
      })
      .eq("id", saleId)
      .eq("paid_amount", sale.paid_amount)
      .select("id")
      .maybeSingle();

    if (updateError || !updatedSale) {
      const { error: rollbackError } = await supabase
        .from("payments")
        .delete()
        .eq("id", payment.id);

      if (rollbackError) {
        throw new Error(
          "Payment status requires manual verification."
        );
      }

      throw new Error(
        "Payment could not be recorded. Please refresh and try again."
      );
    }

    refreshPages();

    return {
      success: true,
      message: "Payment received successfully.",
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
}
