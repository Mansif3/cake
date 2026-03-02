import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { decode } from "https://deno.land/std@0.224.0/encoding/base64.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Verify admin
    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data: { user } } = await supabase.auth.getUser(token);
    if (!user) throw new Error("Unauthorized");

    const { data: role } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
    if (!role) throw new Error("Admin only");

    // Get products without images
    const { data: products, error } = await supabase
      .from("products")
      .select("id, name, category, colors")
      .is("image_url", null)
      .limit(10); // Process 10 at a time to avoid timeout

    if (error) throw error;
    if (!products || products.length === 0) {
      return new Response(JSON.stringify({ message: "All products already have images", processed: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;
    let processed = 0;

    for (const product of products) {
      try {
        const color = product.colors?.[0] || "";
        const prompt = `Professional e-commerce product photo of a ${color} ${product.name}, ${product.category} category, on a clean white background, studio lighting, high quality fashion photography, no text, no watermark`;

        const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash-image",
            messages: [{ role: "user", content: prompt }],
            modalities: ["image", "text"],
          }),
        });

        const aiData = await aiResponse.json();
        const imageDataUrl = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
        if (!imageDataUrl) {
          console.log(`No image generated for ${product.name}`);
          continue;
        }

        // Extract base64 data and upload
        const base64Data = imageDataUrl.split(",")[1];
        const imageBytes = decode(base64Data);
        const fileName = `demo-${product.id}.png`;

        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(fileName, imageBytes, { contentType: "image/png", upsert: true });

        if (uploadError) {
          console.error(`Upload error for ${product.name}:`, uploadError);
          continue;
        }

        const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(fileName);

        await supabase.from("products").update({ image_url: urlData.publicUrl }).eq("id", product.id);
        processed++;
        console.log(`Generated image for: ${product.name}`);
      } catch (err) {
        console.error(`Error for ${product.name}:`, err);
      }
    }

    const { count } = await supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .is("image_url", null);

    return new Response(JSON.stringify({ processed, remaining: count ?? 0 }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
