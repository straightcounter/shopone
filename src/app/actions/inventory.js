"use server";
import { supabase } from "@/lib/supabsae";
import { revalidatePath } from "next/cache";

function refreshInventory() {
  revalidatePath("/inventory");
  revalidatePath("/purchases/create");
  revalidatePath("/dashboard");
}

// GET ALL PRODUCTS

export async function getProducts() {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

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

// ADD PRODUCT DIRECTLY TO INVENTORY

export async function createProduct(payload) {
  try {
    const name = payload.name?.trim();
    const category = payload.category?.trim();

    const stock = Number(payload.stock_quantity);
    const cost = Number(payload.average_purchase_cost);

    const sellingPrice =
      payload.selling_price === "" ||
      payload.selling_price == null
        ? null
        : Number(payload.selling_price);

    if (!name) {
      throw new Error("Product name is required.");
    }

    if (!category) {
      throw new Error("Please select a category.");
    }

    if (
      payload.stock_quantity === "" ||
      payload.stock_quantity == null ||
      !Number.isSafeInteger(stock) ||
      stock < 0
    ) {
      throw new Error("Enter a valid stock quantity.");
    }

    if (
      payload.average_purchase_cost === "" ||
      payload.average_purchase_cost == null ||
      !Number.isFinite(cost) ||
      cost < 0
    ) {
      throw new Error("Enter a valid purchase cost.");
    }

    if (
      sellingPrice !== null &&
      (!Number.isFinite(sellingPrice) || sellingPrice < 0)
    ) {
      throw new Error("Enter a valid selling price.");
    }

    const { data, error } = await supabase
      .from("products")
      .insert({
        name,
        category,
        stock_quantity: stock,
        average_purchase_cost: cost,
        selling_price: sellingPrice,
      })
      .select()
      .single();

    if (error) throw error;

    refreshInventory();

    return {
      success: true,
      data,
      message: "Product added successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Unable to add product.",
    };
  }
}

// UPDATE PRODUCT INFORMATION

export async function updateProduct(id, payload) {
  try {
    const name = payload.name?.trim();
    const category = payload.category?.trim();

    const sellingPrice =
      payload.selling_price === "" ||
      payload.selling_price == null
        ? null
        : Number(payload.selling_price);

    if (!id) throw new Error("Product ID is required.");
    if (!name) throw new Error("Product name is required.");
    if (!category) throw new Error("Category is required.");

    if (
      sellingPrice !== null &&
      (!Number.isFinite(sellingPrice) || sellingPrice < 0)
    ) {
      throw new Error("Enter a valid selling price.");
    }

    const { data, error } = await supabase
      .from("products")
      .update({
        name,
        category,
        selling_price: sellingPrice,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    refreshInventory();

    return {
      success: true,
      data,
      message: "Product updated successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Unable to update product.",
    };
  }
}

// GET PRODUCT DETAILS AND PURCHASE HISTORY

export async function getProductDetails(id) {
  try {
    if (!id) throw new Error("Product ID is required.");

    const [productResult, historyResult] = await Promise.all([
      supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single(),

      supabase
        .from("purchase_items")
        .select(`
          id,
          quantity,
          purchase_price,
          line_total,
          purchases (
            id,
            purchase_number,
            purchase_date,
            suppliers (
              id,
              name
            )
          )
        `)
        .eq("product_id", id),
    ]);

    if (productResult.error) throw productResult.error;
    if (historyResult.error) throw historyResult.error;

    const history = (historyResult.data || []).sort(
      (a, b) =>
        (b.purchases?.purchase_date || "").localeCompare(
          a.purchases?.purchase_date || ""
        )
    );

    return {
      success: true,
      data: {
        ...productResult.data,
        purchase_history: history,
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