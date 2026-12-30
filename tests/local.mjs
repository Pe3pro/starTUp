// ต่อกับ Supabase จำลองในเครื่อง ใช้ร่วมกันทุกไฟล์เทสต์
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";

export const env = Object.fromEntries(
  execFileSync("npx", ["supabase", "status", "-o", "env"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
    .split("\n")
    .map((line) => line.match(/^(\w+)="(.*)"$/))
    .filter(Boolean)
    .map((m) => [m[1], m[2]]),
);
// เทสต์สร้างและแก้บัญชี จึงยอมให้รันกับเครื่องตัวเองเท่านั้น
assert.match(env.API_URL ?? "", /^http:\/\/(127\.0\.0\.1|localhost)[:/]/);

export const client = (key = env.PUBLISHABLE_KEY) => createClient(env.API_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
export const service = client(env.SECRET_KEY);
export const run = Date.now().toString(36);
export const PASSWORD = "test-password-123";
export const meta = { display_name: "ผู้ทดสอบ", consent_version: "2026-12" };
export const address = (name, domain = "dome.tu.ac.th") => `${name}-${run}@${domain}`;

export async function student(name) {
  const email = address(name);
  assert.ifError((await service.rpc("approve_account", { p_email: email })).error);
  const created = await service.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true, user_metadata: meta });
  assert.ifError(created.error);
  const db = client();
  assert.ifError((await db.auth.signInWithPassword({ email, password: PASSWORD })).error);
  return { id: created.data.user.id, db };
}
