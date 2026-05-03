import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.101.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { language } = await req.json();
    const lang = language === "te" ? "Telugu" : language === "hi" ? "Hindi" : "English";

    // Get user from auth header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const today = new Date().toISOString().split("T")[0];
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split("T")[0];

    // Fetch entries (last 7 days)
    const { data: entries } = await supabase
      .from("entries")
      .select("*")
      .eq("user_id", user.id)
      .gte("date", weekAgo)
      .order("date", { ascending: false });

    // Fetch expiring products
    const twoDaysFromNow = new Date(Date.now() + 2 * 86400000).toISOString().split("T")[0];
    const { data: expiringProducts } = await supabase
      .from("products")
      .select("*")
      .eq("user_id", user.id)
      .not("expiry_date", "is", null)
      .lte("expiry_date", twoDaysFromNow);

    // Fetch low stock products
    const { data: lowStockProducts } = await supabase
      .from("products")
      .select("*")
      .eq("user_id", user.id)
      .lte("quantity", 5);

    // Build context for AI
    const todayEntries = (entries || []).filter((e: any) => e.date === today);
    const todaySales = todayEntries.filter((e: any) => e.type === "sale").reduce((s: number, e: any) => s + Number(e.amount), 0);
    const todayExpenses = todayEntries.filter((e: any) => e.type === "expense").reduce((s: number, e: any) => s + Number(e.amount), 0);

    const weekSales = (entries || []).filter((e: any) => e.type === "sale").reduce((s: number, e: any) => s + Number(e.amount), 0);
    const weekExpenses = (entries || []).filter((e: any) => e.type === "expense").reduce((s: number, e: any) => s + Number(e.amount), 0);

    const expiringList = (expiringProducts || []).map((p: any) => `${p.name} (expires ${p.expiry_date})`).join(", ");
    const lowStockList = (lowStockProducts || []).map((p: any) => `${p.name} (${p.quantity} ${p.unit} left)`).join(", ");

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const systemPrompt = `You are a smart business advisor for small Indian shopkeepers. Generate a concise daily business summary in ${lang}. Use emojis. Be encouraging and practical.

Format with these sections:
1. 📊 Today's snapshot (sales, expenses, profit/loss)
2. 📈 Weekly trend (compare this week vs pattern)
3. ⚠️ Alerts (expiring products, low stock)
4. 💡 One actionable tip

Keep it under 200 words. Be specific with numbers. Use ₹ for currency.`;

    const userPrompt = `Today's data:
- Sales: ₹${todaySales} | Expenses: ₹${todayExpenses} | Profit: ₹${todaySales - todayExpenses}
- Week total: Sales ₹${weekSales} | Expenses ₹${weekExpenses}
- Entries today: ${todayEntries.length}
- Expiring soon: ${expiringList || "None"}
- Low stock: ${lowStockList || "None"}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI error:", response.status, t);
      throw new Error("AI generation failed");
    }

    const data = await response.json();
    const summary = data.choices?.[0]?.message?.content || "";

    return new Response(JSON.stringify({
      summary,
      stats: {
        todaySales,
        todayExpenses,
        todayProfit: todaySales - todayExpenses,
        weekSales,
        weekExpenses,
        expiringCount: expiringProducts?.length || 0,
        lowStockCount: lowStockProducts?.length || 0,
      },
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("daily-summary error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
