// ทดสอบสิทธิ์กับ Supabase จำลองจริง (รัน `npm run db:start` ก่อน)
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { before, test } from "node:test";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  execFileSync("npx", ["supabase", "status", "-o", "env"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
    .split("\n")
    .map((line) => line.match(/^(\w+)="(.*)"$/))
    .filter(Boolean)
    .map((m) => [m[1], m[2]]),
);
// เทสต์สร้างและแก้บัญชี จึงยอมให้รันกับเครื่องตัวเองเท่านั้น
assert.match(env.API_URL ?? "", /^http:\/\/(127\.0\.0\.1|localhost)[:/]/);

const client = (key = env.PUBLISHABLE_KEY) => createClient(env.API_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
const service = client(env.SECRET_KEY);
const run = Date.now().toString(36);
const PASSWORD = "test-password-123";
const meta = { display_name: "ผู้ทดสอบ", consent_version: "2026-12" };
const address = (name, domain = "dome.tu.ac.th") => `${name}-${run}@${domain}`;

async function student(name) {
  const email = address(name);
  assert.ifError((await service.rpc("approve_account", { p_email: email })).error);
  const created = await service.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true, user_metadata: meta });
  assert.ifError(created.error);
  const db = client();
  assert.ifError((await db.auth.signInWithPassword({ email, password: PASSWORD })).error);
  return { id: created.data.user.id, db };
}

let a, b;
before(async () => {
  [a, b] = await Promise.all([student("a"), student("b")]);
  assert.ifError((await a.db.from("contacts").update({ line_id: "secret-a" }).eq("user_id", a.id)).error);
});

const create = (email, user_metadata = meta) => service.auth.admin.createUser({ email, email_confirm: true, user_metadata });
const approve = async (email) => assert.ifError((await service.rpc("approve_account", { p_email: email })).error);

test("สร้างบัญชีด้วยอีเมลนอกมหาวิทยาลัยไม่ได้", async () => {
  for (const domain of ["gmail.com", "dome.tu.ac.th.evil.com", "tu.ac.th"]) {
    const email = address("x", domain);
    await approve(email);
    assert.ok((await create(email)).error, domain);
  }
});

test("สร้างบัญชีโดยไม่ยินยอมไม่ได้", async () => {
  const email = address("noconsent");
  await approve(email);
  assert.ok((await create(email, { display_name: "x" })).error);
  assert.ifError((await create(email)).error);
});

test("สมัครตรงผ่าน Supabase โดยไม่ผ่าน TU API ไม่ได้", async () => {
  const options = { data: meta };
  assert.ok((await client().auth.signUp({ email: address("direct"), password: PASSWORD, options })).error);
  assert.ok((await create(address("notverified"))).error, "ฐานข้อมูลต้องกันเอง แม้เปิด signup ไว้");
});

test("ฟังก์ชันของหน้าล็อกอินเรียกจากเบราว์เซอร์ไม่ได้", async () => {
  for (const db of [client(), a.db]) {
    assert.ok((await db.rpc("take_login_attempt", { p_student_id: "6600000000" })).error);
    assert.ok((await db.rpc("clear_login_attempts", { p_student_id: "6600000000" })).error);
    assert.ok((await db.rpc("find_account", { p_email: address("a") })).error);
    assert.ok((await db.rpc("approve_account", { p_email: address("z") })).error);
    assert.ok((await db.rpc("mark_tu_account", { p_user_id: a.id })).error);
  }
});

test("ลองรหัสผ่านได้ 5 ครั้งต่อรหัสนักศึกษา แม้ยิงพร้อมกัน", async () => {
  const p_student_id = `t-${run}`;
  const tries = await Promise.all(Array.from({ length: 8 }, () => service.rpc("take_login_attempt", { p_student_id })));
  assert.equal(tries.filter((t) => t.data === true).length, 5);
  assert.ifError((await service.rpc("clear_login_attempts", { p_student_id })).error);
  assert.equal((await service.rpc("take_login_attempt", { p_student_id })).data, true);
});

test("เข้าใช้ครั้งแรกแล้วได้โปรไฟล์ ช่องติดต่อ และบันทึกความยินยอม", async () => {
  const consents = await a.db.from("consents").select("user_id, version");
  assert.deepEqual(consents.data, [{ user_id: a.id, version: "2026-12" }]);
});

test("คนที่ไม่ได้ล็อกอินอ่านอะไรไม่ได้", async () => {
  for (const table of ["profiles", "contacts", "consents", "deletion_requests"]) {
    const { data, error } = await client().from(table).select("*");
    assert.ok(error && !data, table);
  }
});

test("นักศึกษาเห็นโปรไฟล์กัน แต่ไม่เห็นช่องทางติดต่อ", async () => {
  assert.equal((await b.db.from("profiles").select("id").eq("id", a.id)).data.length, 1);
  assert.deepEqual((await b.db.from("contacts").select("*").eq("user_id", a.id)).data, []);
  assert.equal((await a.db.from("contacts").select("line_id").eq("user_id", a.id)).data[0].line_id, "secret-a");
});

test("แก้ข้อมูลคนอื่นไม่ได้", async () => {
  assert.deepEqual((await b.db.from("profiles").update({ display_name: "hacked" }).eq("id", a.id).select()).data, []);
  assert.deepEqual((await b.db.from("contacts").update({ line_id: "hacked" }).eq("user_id", a.id).select()).data, []);
});

test("ลิงก์ผลงานรับเฉพาะ http และ https", async () => {
  assert.ok((await a.db.from("profiles").update({ portfolio_url: "javascript:alert(1)" }).eq("id", a.id)).error);
  assert.ifError((await a.db.from("profiles").update({ portfolio_url: "https://example.com/work" }).eq("id", a.id)).error);
});

test("เปลี่ยนอีเมลไปนอกมหาวิทยาลัยไม่ได้", async () => {
  assert.ok((await b.db.auth.updateUser({ email: address("moved", "gmail.com") })).error);
});

test("คำขอลบบัญชี: ของตัวเองเท่านั้น และปิดเองเป็น done ไม่ได้", async () => {
  assert.ifError((await a.db.from("deletion_requests").insert({ reason: "ทดสอบ" })).error);
  assert.ok((await a.db.from("deletion_requests").insert({})).error, "ซ้ำ");
  assert.ok((await a.db.from("deletion_requests").insert({ user_id: b.id })).error, "แทนคนอื่น");
  assert.deepEqual((await b.db.from("deletion_requests").select("*")).data, []);
  assert.ok((await a.db.from("deletion_requests").update({ status: "done" }).eq("user_id", a.id).select()).error);
  assert.ifError((await a.db.from("deletion_requests").update({ status: "cancelled" }).eq("user_id", a.id)).error);
});
