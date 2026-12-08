import { createClient } from "npm:@supabase/supabase-js@2";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};
function reply(body: object, status = 200) {
  return Response.json(body, { status, headers });
}
function base64(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST") return reply({ message: "请求方式无效。" }, 405);
  try {
    const token = req.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) return reply({ message: "请先登录 TSS。" }, 401);
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: authError } = await db.auth.getUser(token);
    if (authError || !user) return reply({ message: "登录已过期，请重新登录。" }, 401);
    const body = await req.json().catch(() => null);
    const keys = db.from("tss_ai_keys");
    if (body?.action === "status") {
      const { data, error } = await keys.select("suffix").eq("owner_id", user.id).maybeSingle();
      if (error) throw error;
      return reply({ suffix: data?.suffix ?? null });
    }
    if (body?.action === "remove") {
      const { error } = await keys.delete().eq("owner_id", user.id);
      if (error) throw error;
      return reply({ suffix: null });
    }
    const key = body?.key;
    if (body?.action !== "bind" || typeof key !== "string" || !/^sk-[A-Za-z0-9_-]{12,250}$/.test(key)) {
      return reply({ message: "请填写完整的 DeepSeek API Key。" }, 400);
    }
    const master = Deno.env.get("TSS_KEY_ENCRYPTION_SECRET");
    if (!master) return reply({ message: "服务端尚未配置密钥加密设置。" }, 503);
    const encryptionKey = await crypto.subtle.importKey("raw", Uint8Array.from(atob(master), c => c.charCodeAt(0)), "AES-GCM", false, ["encrypt"]);
    let check: Response;
    try {
      check = await fetch("https://api.deepseek.com/user/balance", {
        headers: { Authorization: "Bearer " + key }, signal: AbortSignal.timeout(12000), redirect: "error",
      });
    } catch { return reply({ message: "暂时无法连接 DeepSeek，请稍后重试。" }, 503); }
    if (check.status === 401 || check.status === 403) return reply({ message: "DeepSeek 未接受这把 Key，请核对后重试。" }, 400);
    if (check.status === 402) return reply({ message: "DeepSeek 账户余额不足，请充值后再试。" }, 400);
    if (!check.ok) return reply({ message: "DeepSeek 暂时无法验证，请稍后重试。" }, 503);
    const balance = await check.json();
    if (typeof balance.is_available !== "boolean") throw new Error("Invalid verification response");
    const nonce = crypto.getRandomValues(new Uint8Array(12));
    const encoder = new TextEncoder();
    const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce, additionalData: encoder.encode(user.id) }, encryptionKey, encoder.encode(key));
    const suffix = key.slice(-4);
    const { error } = await keys.upsert({ owner_id: user.id, suffix, nonce: base64(nonce), ciphertext: base64(new Uint8Array(encrypted)) });
    if (error) throw error;
    return reply({ suffix, available: balance.is_available });
  } catch {
    return reply({ message: "AI 设置服务暂不可用，请检查服务端配置后重试。" }, 503);
  }
});
