import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const authHeader = req.headers.get("Authorization")!;

    // Verify the caller is an admin
    const callerClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user: caller } } = await callerClient.auth.getUser();
    if (!caller) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: isAdmin } = await adminClient.rpc("has_role", { _user_id: caller.id, _role: "admin" });
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Forbidden" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const body = await req.json();
    const { action } = body;

    // List all users with their emails and roles
    if (action === "list") {
      const { data: { users }, error } = await adminClient.auth.admin.listUsers({ perPage: 1000 });
      if (error) throw error;

      const { data: profiles } = await adminClient.from("profiles").select("*");
      const { data: roles } = await adminClient.from("user_roles").select("user_id, role");

      const combined = (profiles ?? []).map((p: any) => {
        const authUser = users.find((u: any) => u.id === p.id);
        const userRole = roles?.find((r: any) => r.user_id === p.id);
        return {
          ...p,
          email: authUser?.email ?? null,
          role: userRole?.role ?? 'customer',
        };
      });

      return new Response(JSON.stringify({ users: combined }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { user_id, email, password, full_name } = body;
    if (!user_id) {
      return new Response(JSON.stringify({ error: "user_id required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Delete user action
    if (action === "delete") {
      if (user_id === caller.id) {
        return new Response(JSON.stringify({ error: "You cannot delete your own account" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const { error } = await adminClient.auth.admin.deleteUser(user_id);
      if (error) throw error;
      return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Update role action
    if (action === "set_role") {
      if (user_id === caller.id) {
        return new Response(JSON.stringify({ error: "You cannot change your own role" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const { role } = body;
      if (!['admin', 'editor', 'customer'].includes(role)) {
        return new Response(JSON.stringify({ error: "Invalid role" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      // Delete existing roles, then insert new one
      await adminClient.from("user_roles").delete().eq("user_id", user_id);
      const { error } = await adminClient.from("user_roles").insert({ user_id, role });
      if (error) throw error;
      return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Update auth user (email/password)
    const authUpdate: Record<string, string> = {};
    if (email?.trim()) authUpdate.email = email.trim();
    if (password?.trim()) authUpdate.password = password.trim();

    if (Object.keys(authUpdate).length > 0) {
      const { error } = await adminClient.auth.admin.updateUserById(user_id, authUpdate);
      if (error) throw error;
    }

    // Update profile name
    if (full_name !== undefined) {
      const { error } = await adminClient.from("profiles").update({ full_name }).eq("id", user_id);
      if (error) throw error;
    }

    return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
