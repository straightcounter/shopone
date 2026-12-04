"use server";

import { supabase } from "@/lib/supabsae";
import { revalidatePath } from "next/cache";

export async function getCatalogueProducts() {
  const { data, error } = await supabase
    .from("catalogue_products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  return {
    success: true,
    data: data || [],
  };
}

export async function addCatalogueProduct(formData) {
  const name = String(formData.name || "").trim();
  const price = Number(formData.price);
  const image_url = String(formData.image_url || "").trim();

  if (
    !name ||
    !image_url ||
    String(formData.price ?? "").trim() === ""
  ) {
    return {
      success: false,
      error: "Please fill all fields.",
    };
  }

  if (!Number.isFinite(price) || price <= 0) {
    return {
      success: false,
      error: "Please enter a valid price.",
    };
  }

  try {
    const url = new URL(image_url);

    if (url.protocol !== "https:") {
      throw new Error("Invalid protocol");
    }
  } catch {
    return {
      success: false,
      error: "Please enter a valid HTTPS image URL.",
    };
  }

  const { data, error } = await supabase
    .from("catalogue_products")
    .insert({
      name,
      price,
      image_url,
    })
    .select()
    .single();

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  revalidatePath("/catalogue");

  return {
    success: true,
    data,
  };
}

export async function uploadCatalogueImage(formData) {
  const file = formData.get("file");

  if (!file || !file.size) {
    return {
      success: false,
      error: "Please select an image",
    };
  }

  const allowedTypes = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  const extension = allowedTypes[file.type];

  if (!extension || file.size > 2 * 1024 * 1024) {
    return {
      success: false,
      error: "Select a JPG, PNG or WEBP image under 2 MB",
    };
  }

  const fileName = `${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from("catalogue-images")
    .upload(fileName, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

  const { data } = supabase.storage
    .from("catalogue-images")
    .getPublicUrl(fileName);

  return {
    success: true,
    image_url: data.publicUrl,
  };
}