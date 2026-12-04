
"use server";

import { supabase } from "@/lib/supabsae";

export async function getSalesAnalytics() {
  try {
    const [productsResult, salesResult] = await Promise.all([
      supabase
        .from("products")
        .select(`
          id,
          product_code,
          name,
          category,
          stock_quantity,
          created_at
        `)
        .order("name", { ascending: true }),

      supabase
        .from("sales")
        .select(`
          id,
          sale_date,
          subtotal,
          discount,
          total_amount,
          paid_amount,
          payment_method,
          sale_items (
            id,
            product_id,
            quantity,
            selling_price
          ),
          payments (
            id,
            amount,
            payment_method,
            payment_date
          )
        `)
        .order("sale_date", { ascending: false }),
    ]);

    if (productsResult.error) {
      throw productsResult.error;
    }

    if (salesResult.error) {
      throw salesResult.error;
    }

    return {
      success: true,
      data: {
        products: productsResult.data || [],
        sales: salesResult.data || [],
      },
    };
  } catch (error) {
    console.error("Sales analytics error:", error);

    return {
      success: false,
      message: error.message,
    };
  }
}
