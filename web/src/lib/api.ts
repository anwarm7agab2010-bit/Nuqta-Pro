import { supabase } from "./supabase";

const base = import.meta.env.VITE_API_URL || "";

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!supabase) throw new Error("يجب إعداد اتصال قاعدة البيانات أولًا.");
  const { data } = await supabase.auth.getSession();
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (data.session) headers.set("Authorization", `Bearer ${data.session.access_token}`);
  const response = await fetch(base + path, { ...init, headers });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "تعذر تنفيذ الطلب.");
  return body as T;
}
