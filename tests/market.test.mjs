// สิทธิ์และกฎของหาทีม หางาน และยืมของ (รัน `npm run db:start` ก่อน)
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { before, test } from "node:test";
import { address, client, env, service, student } from "./local.mjs";

const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(new Date());
const inDays = (n) => new Date(Date.parse(today) + n * 86_400_000).toISOString().slice(0, 10);
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

const ok = ({ data, error }) => {
  assert.ifError(error);
  return data;
};
const fails = ({ error }, message) => {
  assert.ok(error, "ต้องไม่ผ่าน");
  if (message) assert.equal(error.message, message);
};

let owner, ann, ben, cat;
before(async () => {
  [owner, ann, ben, cat] = await Promise.all(["owner", "ann", "ben", "cat"].map(student));
  for (const s of [owner, ann, ben, cat]) ok(await s.db.from("contacts").update({ line_id: `line-${s.id}` }).eq("user_id", s.id));
});

const upload = async (s) => {
  const path = `${s.id}/${randomUUID()}.png`;
  ok(await s.db.storage.from("photos").upload(path, PNG, { contentType: "image/png" }));
  return path;
};
const newJobRaw = (s, extra = {}) =>
  s.db.from("openings").insert({ role: "ช่างภาพ", details: "x", category: "ช่างภาพ", place: "รังสิต", headcount: 1, pay: 0, work_on: inDays(3), ...extra }).select().single();
const newJob = async (s, extra) => ok(await newJobRaw(s, extra));
const applyTo = async (s, opening_id) => ok(await s.db.from("applications").insert({ opening_id, message: "สนใจ" }).select().single());
const setStatus = (s, p_id, p_status) => s.db.rpc("set_application_status", { p_id, p_status });
const lineOf = async (viewer, target) => ok(await viewer.db.from("contacts").select("line_id").eq("user_id", target.id)).length;

const newRequest = async (s, extra = {}) =>
  ok(await s.db.from("gear_requests").insert({ title: "กล้อง", category: "กล้องและเลนส์", quantity: 1, starts_on: inDays(1), ends_on: inDays(3), budget: 300, ...extra }).select().single());
const newItem = async (s, value = 1000) => ok(await s.db.from("items").insert({ name: "กล้อง", condition: "ดี", value, photo_path: await upload(s) }).select().single());
const offerOn = async (s, request, item, extra = {}) =>
  ok(await s.db.from("offers").insert({ request_id: request.id, item_id: item.id, fee: 300, late_fee: 50, meet_place: "SC", ...extra }).select().single());
const step = (s, name, p_loan, extra = {}) => s.db.rpc(name, { p_loan, ...extra });
const photo = async (s, p_loan) => ok(await step(s, "add_loan_photo", p_loan, { p_path: await upload(s) }));

/** การยืมที่รับของแล้ว โดยเลื่อนวันย้อนหลังให้ครบกำหนดเมื่อ late วันก่อน */
async function activeLoan(borrower, lender, late = 0) {
  const request = await newRequest(borrower);
  const offer = await offerOn(lender, request, await newItem(lender));
  const loan = ok(await borrower.db.rpc("choose_offer", { p_offer: offer.id }));
  ok(await step(lender, "confirm_loan", loan));
  await photo(borrower, loan);
  ok(await step(borrower, "confirm_pickup", loan));
  ok(await service.from("loans").update({ starts_on: inDays(-late - 1), ends_on: inDays(-late), picked_up_at: new Date(Date.now() - (late + 1) * 86_400_000).toISOString() }).eq("id", loan));
  return loan;
}

test("คนที่ไม่ได้ล็อกอินอ่านและเรียกอะไรไม่ได้", async () => {
  for (const table of ["projects", "openings", "applications", "gear_requests", "items", "offers", "loans", "loan_photos", "penalties", "portfolio_items"]) {
    const { data, error } = await client().from(table).select("*");
    assert.ok(error && !data, table);
  }
  fails(await client().rpc("choose_offer", { p_offer: randomUUID() }));
  fails(await client().rpc("project_members", { p_project: randomUUID() }));
});

test("โพสต์แทนคนอื่น หรือเพิ่มตำแหน่งในโปรเจกต์คนอื่นไม่ได้", async () => {
  const base = { title: "หนังสั้น", details: "x", category: "อื่นๆ", starts_on: today, ends_on: inDays(10) };
  const project = ok(await owner.db.from("projects").insert(base).select().single());
  fails(await ann.db.from("projects").insert({ ...base, owner_id: owner.id }));
  fails(await ann.db.from("openings").insert({ project_id: project.id, role: "x", headcount: 1 }));
  fails(await ann.db.from("gear_requests").insert({ project_id: project.id, title: "x", category: "x", quantity: 1, starts_on: today, ends_on: today, budget: 0 }));
  assert.deepEqual(ok(await ann.db.from("projects").update({ closed: true }).eq("id", project.id).select()), []);
});

test("งานเดี่ยวต้องบอกค่าตอบแทน วัน และสถานที่", async () => {
  const job = { role: "x", details: "x", category: "x", headcount: 1, place: "x", work_on: today, pay: 0 };
  for (const missing of ["pay", "work_on", "place"]) fails(await owner.db.from("openings").insert({ ...job, [missing]: undefined }));
  fails(await owner.db.from("openings").insert({ ...job, work_on: inDays(-1) }), "date_in_past");
});

test("ใบสมัครเห็นเฉพาะคนสมัครกับเจ้าของ และตัดสินได้เฉพาะเจ้าของ", async () => {
  const job = await newJob(owner);
  const a = await applyTo(ann, job.id);
  assert.equal(ok(await owner.db.from("applications").select("id").eq("id", a.id)).length, 1);
  assert.equal(ok(await ben.db.from("applications").select("id").eq("id", a.id)).length, 0);
  fails(await setStatus(ann, a.id, "accepted"), "not_allowed");
  fails(await setStatus(ben, a.id, "rejected"), "not_allowed");
  fails(await ann.db.from("applications").insert({ opening_id: job.id, message: "ซ้ำ" }));
  fails(await owner.db.from("applications").insert({ opening_id: job.id, message: "งานตัวเอง" }));
  fails(await ann.db.from("applications").update({ status: "accepted" }).eq("id", a.id));
});

test("เห็นช่องทางติดต่อกันหลังรับแล้ว และหายไปเมื่อนำออก", async () => {
  const job = await newJob(owner);
  const c = await applyTo(cat, job.id);
  assert.equal(await lineOf(owner, cat), 0);
  ok(await setStatus(owner, c.id, "accepted"));
  assert.equal(await lineOf(owner, cat), 1);
  assert.equal(await lineOf(cat, owner), 1);
  assert.equal(await lineOf(ben, cat), 0);
  ok(await setStatus(owner, c.id, "rejected"));
  assert.equal(await lineOf(owner, cat), 0);
  fails(await setStatus(owner, c.id, "accepted"), "already_changed");
});

test("รับเกินจำนวนไม่ได้ แม้กดพร้อมกัน และครบแล้วสมัครเพิ่มไม่ได้", async () => {
  const job = await newJob(owner);
  const [x, y] = await Promise.all([applyTo(ann, job.id), applyTo(ben, job.id)]);
  const results = await Promise.all([x, y].map((a) => setStatus(owner, a.id, "accepted")));
  assert.equal(results.filter((r) => !r.error).length, 1);
  assert.equal(results.find((r) => r.error).error.message, "opening_full");
  fails(await cat.db.from("applications").insert({ opening_id: job.id, message: "ช้าไป" }));
});

test("ปิดโปรเจกต์แล้วสมัครไม่ได้ และรายชื่อสมาชิกไม่เปิดเผยใบสมัคร", async () => {
  const project = ok(await owner.db.from("projects").insert({ title: "x", details: "x", category: "x", starts_on: today, ends_on: inDays(5) }).select().single());
  const opening = ok(await owner.db.from("openings").insert({ project_id: project.id, role: "นักแสดง", headcount: 2 }).select().single());
  const a = await applyTo(ann, opening.id);
  ok(await setStatus(owner, a.id, "accepted"));
  const members = ok(await ben.db.rpc("project_members", { p_project: project.id }));
  assert.deepEqual(members.map((m) => Object.keys(m).sort()), [["display_name", "opening_id", "user_id"]]);
  ok(await owner.db.from("projects").update({ closed: true }).eq("id", project.id));
  fails(await ben.db.from("applications").insert({ opening_id: opening.id, message: "x" }));
});

test("ข้อเสนอเห็นเฉพาะคนเสนอกับคนหา และรูปเปิดได้เฉพาะคนที่เกี่ยวข้อง", async () => {
  const request = await newRequest(owner);
  const item = await newItem(ann);
  await offerOn(ann, request, item);
  assert.equal(ok(await owner.db.from("offers").select("id").eq("request_id", request.id)).length, 1);
  assert.equal(ok(await ben.db.from("offers").select("id").eq("request_id", request.id)).length, 0);
  assert.equal(ok(await ben.db.from("items").select("id").eq("id", item.id)).length, 0);
  ok(await owner.db.storage.from("photos").createSignedUrl(item.photo_path, 60));
  fails(await ben.db.storage.from("photos").createSignedUrl(item.photo_path, 60));
  fails(await ben.db.from("offers").insert({ request_id: request.id, item_id: item.id, fee: 0, late_fee: 0, meet_place: "x" }));
  fails(await ben.db.from("items").insert({ name: "x", condition: "x", value: 1, photo_path: item.photo_path }));
  fails(await ben.db.storage.from("photos").upload(`${ann.id}/x.png`, PNG, { contentType: "image/png" }));
  fails(await ben.db.storage.from("photos").upload(`${ben.id}/x.svg`, "<svg/>", { contentType: "image/svg+xml" }));
});

test("ยืมครบขั้นตอน: คืนตรงเวลาสภาพเดิม ปิดรายการโดยไม่มีค่าปรับ", async () => {
  const request = await newRequest(owner);
  const offer = await offerOn(ann, request, await newItem(ann));
  fails(await ann.db.rpc("choose_offer", { p_offer: offer.id }), "not_allowed");
  const loan = ok(await owner.db.rpc("choose_offer", { p_offer: offer.id }));
  fails(await owner.db.rpc("choose_offer", { p_offer: offer.id }), "already_changed");
  fails(await step(owner, "confirm_loan", loan), "not_allowed");
  fails(await step(ben, "confirm_loan", loan), "not_allowed");
  assert.equal(ok(await ben.db.from("loans").select("id").eq("id", loan)).length, 0);
  ok(await step(ann, "confirm_loan", loan));
  assert.equal(await lineOf(owner, ann), 1);
  fails(await owner.db.from("loans").update({ fee: 0 }).eq("id", loan));
  fails(await owner.db.from("gear_requests").update({ status: "matched" }).eq("id", request.id).select().single());
  fails(await step(owner, "confirm_pickup", loan), "photo_required");
  await photo(owner, loan);
  ok(await step(owner, "confirm_pickup", loan));
  fails(await step(owner, "cancel_loan", loan), "already_changed");
  ok(await step(ann, "confirm_fee_paid", loan));
  fails(await step(ann, "confirm_return", loan, { p_returned_on: today, p_damage: 0, p_note: "" }), "photo_required");
  await photo(owner, loan);
  ok(await step(owner, "mark_returned", loan));
  fails(await step(owner, "confirm_return", loan, { p_returned_on: today, p_damage: 0, p_note: "" }), "not_allowed");
  assert.equal(ok(await step(ann, "confirm_return", loan, { p_returned_on: today, p_damage: 0, p_note: "" })), 0);
  assert.equal(ok(await owner.db.from("loans").select("status").eq("id", loan).single()).status, "closed");
});

test("คืนช้า 2 วัน วันละ 50 ปรับ 100 และค้างอยู่โพสต์หาของใหม่ไม่ได้", async () => {
  const loan = await activeLoan(ben, ann, 2);
  await photo(ben, loan);
  fails(await step(ann, "confirm_return", loan, { p_returned_on: inDays(1), p_damage: 0, p_note: "" }), "bad_return_date");
  assert.equal(ok(await step(ann, "confirm_return", loan, { p_returned_on: today, p_damage: 0, p_note: "" })), 100);
  const { error } = await ben.db.from("gear_requests").insert({ title: "x", category: "x", quantity: 1, starts_on: today, ends_on: today, budget: 0 });
  assert.equal(error?.message, "penalty_outstanding");
  fails(await step(ben, "confirm_penalty_paid", loan), "not_allowed");
  ok(await step(ann, "confirm_penalty_paid", loan));
  await newRequest(ben);
});

test("ค้างค่าปรับอยู่ เปิดประกาศเก่าที่ปิดไปแล้วอีกครั้งไม่ได้", async () => {
  const old = await newRequest(ben);
  const setRequest = (status) => ben.db.from("gear_requests").update({ status }).eq("id", old.id).select().single();
  ok(await setRequest("closed"));
  const loan = await activeLoan(ben, ann, 1);
  await photo(ben, loan);
  ok(await step(ann, "confirm_return", loan, { p_returned_on: today, p_damage: 0, p_note: "" }));
  fails(await setRequest("open"), "penalty_outstanding");
  ok(await step(ann, "confirm_penalty_paid", loan));
  ok(await setRequest("open"));
});

test("ของที่ยังไม่ได้คืนตกลงให้คนอื่นยืมตั้งแต่วันนี้ไม่ได้", async () => {
  const late = await activeLoan(ben, ann, 2);
  const { item_id } = ok(await ann.db.from("loans").select("item_id").eq("id", late).single());
  const offer = await offerOn(ann, await newRequest(owner, { starts_on: today, ends_on: inDays(1) }), { id: item_id });
  const next = ok(await owner.db.rpc("choose_offer", { p_offer: offer.id }));
  fails(await step(ann, "confirm_loan", next), "double_booked");
  await photo(ben, late);
  ok(await step(ann, "confirm_return", late, { p_returned_on: today, p_damage: 0, p_note: "" }));
  ok(await step(ann, "confirm_loan", next));
  ok(await step(ann, "confirm_penalty_paid", late));
});

test("ค่าปรับรวมไม่เกินมูลค่าของ และของพังต้องบอกรายละเอียด", async () => {
  const loan = await activeLoan(cat, ann, 3);
  await photo(ann, loan);
  fails(await step(ann, "confirm_return", loan, { p_returned_on: today, p_damage: 1001, p_note: "x" }), "bad_damage");
  fails(await step(ann, "confirm_return", loan, { p_returned_on: today, p_damage: 900, p_note: "" }), "damage_note_required");
  assert.equal(ok(await step(ann, "confirm_return", loan, { p_returned_on: today, p_damage: 900, p_note: "เลนส์แตก" })), 1000);
  ok(await step(ann, "confirm_penalty_paid", loan));
});

test("แจ้งว่าไม่คืนได้เมื่อเลยกำหนด 7 วัน", async () => {
  fails(await step(ann, "report_lost", await activeLoan(cat, ann, 6)), "too_early");
  const loan = await activeLoan(cat, ann, 7);
  ok(await step(ann, "report_lost", loan));
  assert.equal(ok(await cat.db.from("penalties").select("total").eq("loan_id", loan).single()).total, 1000);
  ok(await step(ann, "confirm_penalty_paid", loan));
});

test("ของชิ้นเดียวกันตกลงยืมวันทับกันไม่ได้ แม้กดยืนยันพร้อมกัน", async () => {
  const item = await newItem(ann);
  const loans = [];
  for (const s of [owner, cat]) {
    const offer = await offerOn(ann, await newRequest(s, { starts_on: inDays(20), ends_on: inDays(22) }), item);
    loans.push(ok(await s.db.rpc("choose_offer", { p_offer: offer.id })));
  }
  const results = await Promise.all(loans.map((l) => step(ann, "confirm_loan", l)));
  assert.equal(results.filter((r) => !r.error).length, 1);
  assert.equal(results.find((r) => r.error).error.message, "double_booked");
});

test("ยกเลิกก่อนรับของ แล้วประกาศกลับมาเปิดและเสนอใหม่ได้", async () => {
  const request = await newRequest(owner);
  const item = await newItem(ben);
  const offer = await offerOn(ben, request, item);
  const loan = ok(await owner.db.rpc("choose_offer", { p_offer: offer.id }));
  ok(await step(ben, "cancel_loan", loan));
  assert.equal(ok(await owner.db.from("gear_requests").select("status").eq("id", request.id).single()).status, "open");
  await offerOn(ben, request, item);
});

test("ลบบัญชีระหว่างที่ยังยืมอยู่ไม่ได้", async () => {
  await activeLoan(cat, ben);
  assert.ok((await service.auth.admin.deleteUser(cat.id)).error);
});

test("รูปในโปรไฟล์และโพสต์: คนอื่นเห็นเมื่อแสดงอยู่ ใส่รูปคนอื่นไม่ได้ และลบรูปหลักฐานไม่ได้", async () => {
  const sees = async (s, path) => !(await s.db.storage.from("photos").createSignedUrl(path, 60)).error;
  const gone = async (s, path) => ok(await s.db.storage.from("photos").remove([path])).length === 1;
  const path = await upload(ann);
  assert.equal(await sees(ben, path), false);
  const work = ok(await ann.db.from("portfolio_items").insert({ title: "งานออกแบบ", photo_path: path }).select().single());
  assert.equal(await sees(ben, path), true);
  assert.equal(await gone(ann, path), false);
  fails(await ben.db.from("portfolio_items").insert({ title: "ของคนอื่น", photo_path: path }), "not_allowed");
  fails(await ben.db.from("profiles").update({ photo_path: path }).eq("id", ben.id).select().single(), "not_allowed");
  assert.deepEqual(ok(await ben.db.from("portfolio_items").delete().eq("id", work.id).select()), []);
  ok(await ann.db.from("portfolio_items").delete().eq("id", work.id).select().single());
  assert.equal(await sees(ben, path), false);
  assert.equal(await gone(ben, path), false);
  assert.equal(await gone(ann, path), true);

  const cover = await upload(owner);
  const job = await newJob(owner, { photo_path: cover, looking_for: ["ถ่ายรูป"], looking_note: "ว่างตอนเย็น" });
  assert.equal(await sees(ann, cover), true);
  fails(await newJobRaw(ben, { photo_path: cover }), "not_allowed");
  assert.deepEqual(ok(await ann.db.from("openings").update({ looking_for: ["x"] }).eq("id", job.id).select()), []);
  ok(await owner.db.from("openings").update({ looking_for: ["ตัดต่อ"] }).eq("id", job.id).select().single());
  fails(await owner.db.from("openings").update({ looking_for: Array.from({ length: 11 }, (_, i) => `t${i}`) }).eq("id", job.id));
  assert.equal(await gone(ann, (await newItem(ann)).photo_path), false);
});

test("ผลงานใส่ได้ไม่เกิน 12 รูป", async () => {
  const path = await upload(cat);
  for (let i = 0; i < 12; i++) ok(await cat.db.from("portfolio_items").insert({ title: `งาน ${i}`, photo_path: path }));
  fails(await cat.db.from("portfolio_items").insert({ title: "เกิน", photo_path: path }), "portfolio_full");
});

test("CV: อ่านจากที่เก็บไฟล์ได้เฉพาะคนสมัคร เจ้าของโพสต์เห็นแค่ใบสมัคร และแนบไฟล์คนอื่นไม่ได้", async () => {
  const bucket = (s) => s.db.storage.from("resumes");
  const sees = async (s, path) => !(await bucket(s).createSignedUrl(path, 60)).error;
  const send = async (s) => {
    const path = `${s.id}/${randomUUID()}.pdf`;
    ok(await bucket(s).upload(path, Buffer.from("%PDF-1.4"), { contentType: "application/pdf" }));
    return path;
  };
  const job = await newJob(owner);
  const path = await send(ann);
  assert.equal(await sees(owner, path), false);
  fails(await ben.db.from("applications").insert({ opening_id: job.id, message: "x", file_path: path, file_name: "cv.pdf" }), "not_allowed");
  fails(await ann.db.from("applications").insert({ opening_id: job.id, message: "x", file_path: path }));
  const a = ok(await ann.db.from("applications").insert({ opening_id: job.id, message: "x", file_path: path, file_name: "cv.pdf" }).select().single());
  // เจ้าของโพสต์สร้างลิงก์เองไม่ได้ ต้องโหลดผ่านเว็บซึ่งตรวจสถานะทุกครั้ง
  assert.equal(await sees(owner, path), false);
  assert.equal(ok(await owner.db.from("applications").select("file_path").eq("id", a.id).single()).file_path, path);
  assert.deepEqual(ok(await ben.db.from("applications").select("file_path").eq("id", a.id)), []);
  assert.equal(await sees(ann, path), true);
  assert.equal(await sees(ben, path), false);
  assert.equal(ok(await bucket(ann).remove([path])).length, 0);
  ok(await setStatus(owner, a.id, "rejected"));
  assert.equal(await sees(owner, path), false);

  const second = await send(ben);
  const b = ok(await ben.db.from("applications").insert({ opening_id: job.id, message: "x", file_path: second, file_name: "cv.pdf" }).select().single());
  ok(await setStatus(ben, b.id, "withdrawn"));
  assert.equal(await sees(owner, second), false);
  assert.equal(ok(await bucket(ben).remove([second])).length, 1);
  fails(await bucket(ann).upload(`${ben.id}/x.pdf`, Buffer.from("%PDF-1.4"), { contentType: "application/pdf" }));
  fails(await bucket(ann).upload(`${ann.id}/x.html`, "<b>x</b>", { contentType: "text/html" }));
});

test("CV: ปลอมชนิดหรือนามสกุลไม่ได้", async () => {
  const job = await newJob(owner);
  const send = async (ext, contentType) => {
    const path = `${cat.id}/${randomUUID()}.${ext}`;
    ok(await cat.db.storage.from("resumes").upload(path, Buffer.from("MZ"), { contentType }));
    return path;
  };
  const attach = (file_path, file_name) => cat.db.from("applications").insert({ opening_id: job.id, message: "x", file_path, file_name });
  const pdf = await send("pdf", "application/pdf");
  for (const name of ["cv.exe", "cv.pdf.exe", "cv.docx", "cv", "pdf"]) fails(await attach(pdf, name));
  fails(await attach(await send("exe", "application/pdf"), "cv.exe"));
  fails(await attach(await send("exe", "application/pdf"), "cv.pdf"));
  fails(await attach(await send("pdf", "image/png"), "cv.pdf"), "not_allowed");
  ok(await attach(pdf, "ประวัติ.PDF"));
});

test("ลบบัญชีที่ยังมี CV ค้างในที่เก็บไฟล์ไม่ได้ สคริปต์ลบทั้งไฟล์และบัญชี", async () => {
  const dan = await student("dan");
  const job = await newJob(owner);
  const path = `${dan.id}/${randomUUID()}.pdf`;
  ok(await dan.db.storage.from("resumes").upload(path, Buffer.from("%PDF-1.4"), { contentType: "application/pdf" }));
  ok(await dan.db.from("applications").insert({ opening_id: job.id, message: "x", file_path: path, file_name: "cv.pdf" }));
  const photoPath = await upload(dan);
  assert.ok((await service.auth.admin.deleteUser(dan.id)).error);
  const script = (...args) => spawnSync("node", ["scripts/delete-account.mjs", ...args], { encoding: "utf8", env: { ...process.env, NEXT_PUBLIC_SUPABASE_URL: env.API_URL, SUPABASE_SECRET_KEY: env.SECRET_KEY } });
  const left = async () => (await Promise.all([["resumes", path], ["photos", photoPath]].map(async ([b, p]) => !(await service.storage.from(b).download(p)).error))).filter(Boolean).length;
  assert.equal(script(address("dan")).status, 1);
  assert.equal(await left(), 2);
  const done = script(address("dan"), "--yes");
  assert.equal(done.status, 0, done.stderr);
  assert.equal(await left(), 0);
  assert.deepEqual(ok(await service.from("profiles").select("id").eq("id", dan.id)), []);
  // ยังยืมของอยู่: ต้องไม่ลบไฟล์หลักฐาน
  const borrower = await student("eve");
  const loan = await activeLoan(borrower, ben);
  assert.equal(script(address("eve"), "--yes").status, 1);
  const { path: proof } = ok(await borrower.db.from("loan_photos").select("path").eq("loan_id", loan).limit(1).single());
  assert.ifError((await service.storage.from("photos").download(proof)).error);
});
