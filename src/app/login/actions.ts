"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { CONSENT_VERSION, field, parseStudentId, type FormState } from "@/lib/account";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { verifyTuAccount } from "@/lib/tu";

const UNAVAILABLE = "ตอนนี้เข้าสู่ระบบไม่ได้ ลองใหม่อีกครั้งในอีกสักครู่";
const REASONS = {
  credentials: "รหัสนักศึกษาหรือรหัสผ่านไม่ถูกต้อง",
  not_student: "ใช้ได้เฉพาะนักศึกษาปัจจุบันที่มีอีเมล @dome.tu.ac.th",
  unavailable: "ติดต่อระบบของมหาวิทยาลัยไม่ได้ ลองใหม่อีกครั้งในอีกสักครู่",
};

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const input = field(form, "student_id");
  const password = String(form.get("password") ?? "");
  const consent = form.get("consent") === "on";
  const values = { student_id: input, consent: consent ? "on" : "" };
  const fail = (error: string): FormState => ({ error, values });

  const studentId = parseStudentId(input);
  if (!studentId) return fail(`ช่อง "รหัสนักศึกษา" ต้องเป็นตัวเลข 10 หลัก เช่น 6612345678 ใส่ชื่ออีเมลแทนไม่ได้`);
  if (!password) return fail("ยังไม่ได้ใส่รหัสผ่าน มธ.");

  const admin = createAdminClient();
  if (!admin) {
    console.error("login: ยังไม่ได้ตั้งค่า Supabase หรือ SUPABASE_SECRET_KEY");
    return fail(UNAVAILABLE);
  }

  const attempt = await admin.rpc("take_login_attempt", { p_student_id: studentId });
  if (attempt.error) return unavailable("take_login_attempt", attempt.error);
  if (!attempt.data) return fail("ลองหลายครั้งเกินไป รอ 15 นาทีแล้วลองใหม่");

  const tu = await verifyTuAccount(studentId, password);
  // ลองแล้วระบบ มธ. ล่ม ไม่นับเป็นการใส่รหัสผิด
  if (tu.ok || tu.reason === "unavailable") await admin.rpc("clear_login_attempts", { p_student_id: studentId });
  if (!tu.ok) return fail(REASONS[tu.reason]);

  const found = await admin.rpc("find_account", { p_email: tu.email }).maybeSingle<{ id: string; tu_verified: boolean; confirmed: boolean }>();
  if (found.error) return unavailable("find_account", found.error);
  let account = found.data;

  if (account && !account.confirmed) {
    // มีคนเอาอีเมลนี้ไปสมัครไว้โดยไม่เคยยืนยัน จึงไม่ใช่บัญชีของเจ้าของอีเมล
    const { error } = await admin.auth.admin.deleteUser(account.id);
    if (error) return unavailable("deleteUser", error);
    account = null;
  }
  if (!account) {
    if (!consent) return fail("เข้าใช้ครั้งแรก ต้องยอมรับนโยบายข้อมูลส่วนตัวก่อน");
    const approval = await admin.rpc("approve_account", { p_email: tu.email });
    if (approval.error) return unavailable("approve_account", approval.error);
    const { error } = await admin.auth.admin.createUser({
      email: tu.email,
      email_confirm: true,
      user_metadata: { display_name: tu.name, faculty: tu.faculty, consent_version: CONSENT_VERSION },
    });
    if (error) return unavailable("createUser", error);
  } else if (!account.tu_verified) {
    // บัญชีเดิมจากระบบรหัสผ่านของเว็บ: ทิ้งรหัสเดิม แล้วใช้บัญชี มธ. แทน
    const { error } = await admin.auth.admin.updateUserById(account.id, { password: randomBytes(32).toString("base64url") });
    if (error) return unavailable("updateUserById", error);
    const mark = await admin.rpc("mark_tu_account", { p_user_id: account.id });
    if (mark.error) return unavailable("mark_tu_account", mark.error);
  }

  // แลก token ใช้ครั้งเดียวเป็น session โดยไม่ส่งอีเมล
  const link = await admin.auth.admin.generateLink({ type: "magiclink", email: tu.email });
  if (link.error) return unavailable("generateLink", link.error);
  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ type: "magiclink", token_hash: link.data.properties.hashed_token });
  if (error) return unavailable("verifyOtp", error);
  redirect(account ? "/me" : "/me?welcome=1");

  function unavailable(step: string, cause: { message: string }): FormState {
    console.error(`login: ${step}: ${cause.message}`);
    return fail(UNAVAILABLE);
  }
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
