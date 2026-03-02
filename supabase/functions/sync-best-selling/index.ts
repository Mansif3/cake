import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get top selling product IDs from order_items
    const { data: topProducts, error: topError } = await supabase
      .from("order_items")
      .select("product_id, quantity")
      .not("product_id", "is", null);

    if (topError) throw topError;

    // Aggregate quantities per product
    const salesMap: Record<string, number> = {};
    for (const item of topProducts || []) {
      if (item.product_id) {
        salesMap[item.product_id] = (salesMap[item.product_id] || 0) + item.quantity;
      }
    }

    // Sort by total sold, take top 20
    const sortedProducts = Object.entries(salesMap)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 20)
      .map(([id]) => id);

    if (sortedProducts.length === 0) {
      return new Response(JSON.stringify({ message: "No sales data yet" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Find or create "Best Selling" collection
    let { data: collection } = await supabase
      .from("collections")
      .select("id")
      .eq("name", "Best Selling")
      .maybeSingle();

    if (!collection) {
      const { data: newCol, error: createErr } = await supabase
        .from("collections")
        .insert({ name: "Best Selling", sort_order: 0, active: true })
        .select("id")
        .single();
      if (createErr) throw createErr;
      collection = newCol;
    }

    // Clear existing products in the collection
    await supabase
      .from("collection_products")
      .delete()
      .eq("collection_id", collection!.id);

    // Insert top selling products
    const inserts = sortedProducts.map((pid, idx) => ({
      collection_id: collection!.id,
      product_id: pid,
      sort_order: idx,
    }));

    const { error: insertErr } = await supabase
      .from("collection_products")
      .insert(inserts);

    if (insertErr) throw insertErr;

    return new Response(
      JSON.stringify({ message: `Updated Best Selling with ${sortedProducts.length} products` }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
