"use server";

import { supabase } from "@/lib/supabsae";

export async function getSystemStats() {
  try {
    const { data, error } = await supabase.rpc(
      "get_system_stats"
    );

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}