"use server";

import { supabase } from "@/lib/supabsae";


async function fetchAll(table, columns = "*") {
  const pageSize = 1000;
  let rows = [];
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from(table)
      .select(columns)
      .order("id", { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (error) {
      throw new Error(`${table}: ${error.message}`);
    }

    rows.push(...(data || []));

    if (!data || data.length < pageSize) break;

    offset += pageSize;
  }

  return rows;
}

export async function getDashboardData() {
  try {
    const [
      sales,
      purchases,
      products,
      customers,
      suppliers,
      payments,
    ] = await Promise.all([
      fetchAll(
        "sales",
        "id, invoice_number, customer_id, sale_date, total_amount, paid_amount, created_at"
      ),

      fetchAll("purchases"),

      fetchAll(
        "products",
        "id, product_code, name, category, stock_quantity"
      ),

      fetchAll("customers", "id"),

      fetchAll("suppliers", "id"),

      fetchAll(
        "payments",
        "id, sale_id, amount, payment_method, payment_date, created_at"
      ),
    ]);

    return {
      success: true,
      data: {
        sales,
        purchases,
        products,
        customers,
        suppliers,
        payments,
      },
    };
  } catch (error) {
    console.error("Dashboard error:", error);

    return {
      success: false,
      error: error.message,
    };
  }
}