"use server";

import { supabase } from "@/lib/supabsae";
import { revalidatePath } from "next/cache";

// GET ALL PURCHASES
export async function getPurchases() {
  try {
    const { data, error } = await supabase
      .from("purchases")
      .select(
        `
        *,
        suppliers (
          id,
          name,
          phone
        ),
        purchase_items (
          id,
          quantity
        )
      `,
      )
      .order("purchase_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) throw error;

    const purchases = data.map((purchase) => {
      const total = Number(purchase.total_amount || 0);
      const paid = Number(purchase.paid_amount || 0);
      const due = total - paid;

      let paymentStatus = "unpaid";

      if (due <= 0) {
        paymentStatus = "paid";
      } else if (paid > 0) {
        paymentStatus = "partial";
      }

      return {
        ...purchase,
        supplier_name: purchase.suppliers?.name || "Unknown",
        due_amount: due,
        payment_status: paymentStatus,
        item_count: purchase.purchase_items?.length || 0,
        total_quantity: (purchase.purchase_items || []).reduce(
          (sum, item) => sum + Number(item.quantity || 0),
          0,
        ),
      };
    });

    return {
      success: true,
      data: purchases,
    };
  } catch (error) {
    return {
      success: false,
      message: error.message,
      data: [],
    };
  }
}

// GET DATA FOR CREATE PURCHASE PAGE
export async function getPurchaseFormData() {
  try {
    const [suppliersResult, productsResult] = await Promise.all([
      supabase.from("suppliers").select("id, name, phone").order("name"),

      supabase
        .from("products")
        .select(
          `
          id,
          product_code,
          name,
          category,
          stock_quantity,
          average_purchase_cost,
          selling_price
        `,
        )
        .order("name"),
    ]);

    if (suppliersResult.error) {
      throw suppliersResult.error;
    }

    if (productsResult.error) {
      throw productsResult.error;
    }

    return {
      success: true,
      suppliers: suppliersResult.data || [],
      products: productsResult.data || [],
    };
  } catch (error) {
    return {
      success: false,
      message: error.message,
      suppliers: [],
      products: [],
    };
  }
}

// CREATE PURCHASE
export async function createPurchase(payload) {
  let purchaseId = null;
  const createdProductIds = [];
  const updatedProducts = [];

  try {
    const {
      supplier_id,
      purchase_date,
      paid_amount,
      payment_method,
      items,
    } = payload;

    // 1. VALIDATE PURCHASE

    if (!supplier_id) {
      throw new Error("Please select a supplier.");
    }

    if (!purchase_date) {
      throw new Error("Purchase date is required.");
    }

    if (!Array.isArray(items) || items.length === 0) {
      throw new Error("Please add at least one product.");
    }

    const round = (value, decimals = 2) =>
      Number(value.toFixed(decimals));

    let totalAmount = 0;

    for (const item of items) {
      const quantity = Number(item.quantity);
      const price = Number(item.purchase_price);

      if (!Number.isSafeInteger(quantity) || quantity <= 0) {
        throw new Error("Invalid product quantity.");
      }

      if (
        item.purchase_price == null ||
        item.purchase_price === "" ||
        !Number.isFinite(price) ||
        price < 0
      ) {
        throw new Error("Invalid purchase price.");
      }

      if (!item.product_id && !item.name?.trim()) {
        throw new Error("Product name is required.");
      }

      if (
        !item.product_id &&
        item.selling_price != null &&
        (!Number.isFinite(Number(item.selling_price)) ||
          Number(item.selling_price) < 0)
      ) {
        throw new Error("Invalid selling price.");
      }

      totalAmount += round(quantity * price);
    }

    totalAmount = round(totalAmount);

    const paidAmount = Number(paid_amount || 0);

    if (
      !Number.isFinite(paidAmount) ||
      paidAmount < 0 ||
      paidAmount > totalAmount ||
      paidAmount !== round(paidAmount)
    ) {
      throw new Error("Invalid paid amount.");
    }

    if (
      paidAmount > 0 &&
      !["cash", "upi", "bank_transfer", "cheque"].includes(
        payment_method
      )
    ) {
      throw new Error("Invalid payment method.");
    }

    // 2. CREATE PURCHASE

    const { data: purchase, error: purchaseError } =
      await supabase
        .from("purchases")
        .insert({
          supplier_id,
          purchase_date,
          total_amount: totalAmount,
          paid_amount: paidAmount,
          payment_method:
            paidAmount > 0 ? payment_method : null,
        })
        .select("id, purchase_number")
        .single();

    if (purchaseError) throw purchaseError;

    purchaseId = purchase.id;

    const purchaseItems = [];

    // 3. PROCESS EACH PRODUCT

    for (const item of items) {
      let productId = item.product_id;

      const quantity = Number(item.quantity);
      const purchasePrice = Number(item.purchase_price);

      // EXISTING PRODUCT

      if (productId) {
        const { data: product, error: productError } =
          await supabase
            .from("products")
            .select(
              "id, stock_quantity, average_purchase_cost"
            )
            .eq("id", productId)
            .single();

        if (productError) throw productError;

        const oldStock = Number(product.stock_quantity || 0);

        const oldCost = Number(
          product.average_purchase_cost || 0
        );

        const newStock = oldStock + quantity;

        const newAverageCost = round(
          (
            oldStock * oldCost +
            quantity * purchasePrice
          ) / newStock,
          4
        );

        // UPDATE EXISTING INVENTORY

        const { data: updated, error: updateError } =
          await supabase
            .from("products")
            .update({
              stock_quantity: newStock,
              average_purchase_cost: newAverageCost,
            })
            .eq("id", productId)
            .eq("stock_quantity", oldStock)
            .eq("average_purchase_cost", oldCost)
            .select("id, stock_quantity, average_purchase_cost")
            .maybeSingle();

        if (updateError) throw updateError;

        if (!updated) {
          throw new Error(
            "Product stock changed. Please try again."
          );
        }

        updatedProducts.push({
          id: productId,
          oldStock,
          oldCost,
          newStock: updated.stock_quantity,
          newCost: updated.average_purchase_cost,
        });
      }

      // NEW PRODUCT

      else {
        const { data: newProduct, error: productError } =
          await supabase
            .from("products")
            .insert({
              name: item.name.trim(),
              category: item.category?.trim() || null,
              stock_quantity: quantity,
              average_purchase_cost: purchasePrice,
              selling_price:
                item.selling_price == null ||
                item.selling_price === ""
                  ? null
                  : Number(item.selling_price),
            })
            .select("id")
            .single();

        if (productError) throw productError;

        productId = newProduct.id;

        createdProductIds.push(productId);
      }

      // PREPARE PURCHASE ITEM

      purchaseItems.push({
        purchase_id: purchaseId,
        product_id: productId,
        quantity,
        purchase_price: purchasePrice,
        line_total: round(quantity * purchasePrice),
      });
    }

    // 4. SAVE ALL PURCHASE ITEMS TOGETHER

    const { error: itemsError } = await supabase
      .from("purchase_items")
      .insert(purchaseItems);

    if (itemsError) throw itemsError;

  } catch (error) {
    console.error("Purchase creation error:", error);

    // BEST-EFFORT CLEANUP IF SOMETHING FAILS

    let cleanupFailed = false;

    async function cleanup(query) {
      try {
        const { error } = await query;

        if (error) {
          cleanupFailed = true;
          console.error("Cleanup error:", error);
        }
      } catch (err) {
        cleanupFailed = true;
        console.error("Cleanup error:", err);
      }
    }

    // Delete purchase items

    if (purchaseId) {
      await cleanup(
        supabase
          .from("purchase_items")
          .delete()
          .eq("purchase_id", purchaseId)
      );
    }

    // Restore previously updated products

    for (const product of [...updatedProducts].reverse()) {
      try {
        const { data, error } = await supabase
          .from("products")
          .update({
            stock_quantity: product.oldStock,
            average_purchase_cost: product.oldCost,
          })
          .eq("id", product.id)
          .eq("stock_quantity", product.newStock)
          .eq("average_purchase_cost", product.newCost)
          .select("id")
          .maybeSingle();

        if (error || !data) {
          cleanupFailed = true;
        }
      } catch {
        cleanupFailed = true;
      }
    }

    // Delete newly created products

    if (createdProductIds.length > 0) {
      await cleanup(
        supabase
          .from("products")
          .delete()
          .in("id", createdProductIds)
      );
    }

    // Delete incomplete purchase

    if (purchaseId) {
      await cleanup(
        supabase
          .from("purchases")
          .delete()
          .eq("id", purchaseId)
      );
    }

    return {
      success: false,
      message: cleanupFailed
        ? "Purchase failed and cleanup was incomplete. Check inventory before retrying."
        : error.message || "Unable to create purchase.",
    };
  }

  // 5. REFRESH RELATED PAGES

  revalidatePath("/purchases");
  revalidatePath("/inventory");
  revalidatePath("/suppliers");
  revalidatePath("/dashboard");

  return {
    success: true,
    data: {
      purchase_id: purchaseId,
    },
    message: "Purchase recorded successfully.",
  };
}

// GET SINGLE PURCHASE DETAILS
export async function getPurchaseDetails(id) {
  try {
    if (!id) {
      throw new Error("Purchase ID is required.");
    }

    const { data, error } = await supabase
      .from("purchases")
      .select(`
        *,
        suppliers (
          id,
          name,
          phone,
          address
        ),
        purchase_items (
          id,
          quantity,
          purchase_price,
          line_total,
          products (
            id,
            product_code,
            name,
            category,
            selling_price
          )
        )
      `)
      .eq("id", id)
      .single();

    if (error) throw error;

    const totalAmount = Number(data.total_amount || 0);
    const paidAmount = Number(data.paid_amount || 0);

    const dueAmount = Number(
      (totalAmount - paidAmount).toFixed(2)
    );

    let paymentStatus = "unpaid";

    if (dueAmount <= 0) {
      paymentStatus = "paid";
    } else if (paidAmount > 0) {
      paymentStatus = "partial";
    }

    const items = data.purchase_items || [];

    return {
      success: true,
      data: {
        ...data,
        due_amount: dueAmount,
        payment_status: paymentStatus,
        item_count: items.length,
        total_quantity: items.reduce(
          (sum, item) => sum + Number(item.quantity || 0),
          0
        ),
      },
    };
  } catch (error) {
    console.error("Purchase details error:", error);

    return {
      success: false,
      message: error.message || "Unable to fetch purchase details.",
      data: null,
    };
  }
}
