// ลบบัญชีตามคำขอ พร้อมรูปและ CV ทั้งหมด: npm run account:delete -- someone@dome.tu.ac.th --yes
import { createClient } from "@supabase/supabase-js";

const [email, sure] = process.argv.slice(2);
const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
const stop = (message) => {
  console.error(message);
  process.exit(1);
};
if (!email?.includes("@")) stop("ใส่อีเมลของบัญชีที่จะลบ เช่น npm run account:delete -- someone@dome.tu.ac.th");
if (!url || !key) stop("ไม่พบ NEXT_PUBLIC_SUPABASE_URL หรือ SUPABASE_SECRET_KEY ใน .env.local");

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const must = ({ data, error }) => (error ? stop(`ไม่สำเร็จ: ${error.message}`) : data);

const [account] = must(await db.rpc("find_account", { p_email: email }));
if (!account) stop(`ไม่พบบัญชี ${email}`);
// ตรวจก่อนลบไฟล์ เพราะรูปหลักฐานการยืมที่ลบแล้วเอาคืนไม่ได้
const loans = must(await db.from("loans").select("id").or(`borrower_id.eq.${account.id},lender_id.eq.${account.id}`).in("status", ["agreed", "active", "owing"]));
if (loans.length) stop("ลบไม่ได้ ยังมีการยืมหรือค่าปรับค้างอยู่");

console.log(`${sure === "--yes" ? "กำลังลบ" : "จะลบ"}บัญชี ${email} (${new URL(url).host}) พร้อมโพสต์ ใบสมัคร ประวัติการยืม รูป และ CV ทั้งหมด`);
if (sure !== "--yes") stop("ยังไม่ได้ลบอะไร ถ้าแน่ใจให้ใส่ --yes ต่อท้าย");

for (const bucket of ["resumes", "photos"]) {
  for (;;) {
    const files = must(await db.storage.from(bucket).list(account.id, { limit: 100 }));
    if (!files.length) break;
    const removed = must(await db.storage.from(bucket).remove(files.map((f) => `${account.id}/${f.name}`)));
    if (!removed.length) stop(`ลบไฟล์ใน ${bucket} ไม่ได้`);
  }
}
must(await db.auth.admin.deleteUser(account.id));
console.log("ลบเรียบร้อย");
