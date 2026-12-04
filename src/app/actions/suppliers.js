"use server";
import { supabase } from "@/lib/supabsae";
import { revalidatePath } from "next/cache";

// GET ALL SUPPLIERS
export async function getSuppliers() {
  try {
    const { data, error } = await supabase
      .from("suppliers")
      .select(`
        *,
        purchases (
          id,
          total_amount,
          paid_amount
        )
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const suppliers = data.map((supplier) => {
      const purchases = supplier.purchases || [];

      const totalPurchases = purchases.reduce(
        (sum, purchase) =>
          sum + Number(purchase.total_amount || 0),
        0
      );

      const totalPaid = purchases.reduce(
        (sum, purchase) =>
          sum + Number(purchase.paid_amount || 0),
        0
      );

      return {
        ...supplier,
        purchase_count: purchases.length,
        total_purchases: totalPurchases,
        total_paid: totalPaid,
        outstanding_due: totalPurchases - totalPaid,
      };
    });

    return {
      success: true,
      data: suppliers,
    };
  } catch (error) {
    return {
      success: false,
      message: error.message,
      data: [],
    };
  }
}

// ADD SUPPLIER
export async function createSupplier(formData) {
  try {
    const name = formData.get("name")?.trim();
    const phone = formData.get("phone")?.trim();
    const address = formData.get("address")?.trim();

    if (!name) {
      return {
        success: false,
        message: "Supplier name is required.",
      };
    }

    const { data, error } = await supabase
      .from("suppliers")
      .insert({
        name,
        phone: phone || null,
        address: address || null,
      })
      .select()
      .single();

    if (error) throw error;

    revalidatePath("/suppliers");

    return {
      success: true,
      message: "Supplier added successfully.",
      data,
    };
  } catch (error) {
    return {
      success: false,
      message: error.message,
    };
  }
}

// UPDATE SUPPLIER
export async function updateSupplier(id, formData) {
  try {
    const name = formData.get("name")?.trim();
    const phone = formData.get("phone")?.trim();
    const address = formData.get("address")?.trim();

    if (!name) {
      return {
        success: false,
        message: "Supplier name is required.",
      };
    }

    const { error } = await supabase
      .from("suppliers")
      .update({
        name,
        phone: phone || null,
        address: address || null,
      })
      .eq("id", id)
      .select("id")
      .single();

    if (error) throw error;

    revalidatePath("/suppliers");
    revalidatePath(`/suppliers/${id}`);

    return {
      success: true,
      message: "Supplier updated successfully.",
    };
  } catch (error) {
    print("supplier error:",error)
    return {
      success: false,
      message: error.message,
    };
  }
}

// DELETE SUPPLIER
export async function deleteSupplier(id) {
  try {
    const { count, error: purchaseError } = await supabase
      .from("purchases")
      .select("id", { count: "exact", head: true })
      .eq("supplier_id", id);

    if (purchaseError) throw purchaseError;

    if (count > 0) {
      return {
        success: false,
        message:
          "Cannot delete supplier with existing purchase records.",
      };
    }

    const { error } = await supabase
      .from("suppliers")
      .delete()
      .eq("id", id)
      .select("id")
      .single();

    if (error) throw error;

    revalidatePath("/suppliers");

    return {
      success: true,
      message: "Supplier deleted successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message: error.message,
    };
  }
}