// ทดสอบการตรวจบัญชีกับ TU API จำลอง ไม่ต้องมี Supabase หรือ key จริง
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import { parseStudentId } from "../src/lib/account.ts";
import { verifyTuAccount } from "../src/lib/tu.ts";

const ID = "6600000001";
const OK = { status: true, message: "Success", type: "student", username: ID, tu_status: "ปกติ", statusid: "10", displayname_th: "ทดสอบ  ระบบ", email: "Test.Sys@dome.tu.ac.th", faculty: "คณะวารสารศาสตร์ฯ" };
let reply, seen;
const server = createServer(async (req, res) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  seen = { key: req.headers["application-key"], body: JSON.parse(raw) };
  res.writeHead(reply[0], { "Content-Type": "application/json" }).end(typeof reply[1] === "string" ? reply[1] : JSON.stringify(reply[1]));
});

before(async () => {
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  process.env.TU_API_URL = `http://127.0.0.1:${server.address().port}`;
  process.env.TU_API_KEY = "test-key";
});
after(() => server.close());

const verify = (status, body) => ((reply = [status, body]), verifyTuAccount(ID, "secret"));

test("นักศึกษาปกติผ่าน และส่งข้อมูลตามรูปแบบของ TU API", async () => {
  assert.deepEqual(await verify(200, OK), { ok: true, email: "test.sys@dome.tu.ac.th", name: "ทดสอบ ระบบ", faculty: "คณะวารสารศาสตร์ฯ" });
  assert.deepEqual(seen, { key: "test-key", body: { UserName: ID, PassWord: "secret" } });
});

test("รหัสผิด", async () => {
  assert.equal((await verify(400, { status: false, message: "Users or Password Invalid!" })).reason, "credentials");
  assert.equal((await verify(200, { status: false })).reason, "credentials");
});

test("ไม่ใช่นักศึกษาปัจจุบัน หรืออีเมลไม่ใช่ @dome.tu.ac.th", async () => {
  for (const change of [{ type: "employee" }, { tu_status: "สำเร็จการศึกษา" }, { email: "x@gmail.com" }, { email: "x@dome.tu.ac.th.evil.com" }, { email: undefined }, { username: "6600000002" }]) {
    assert.equal((await verify(200, { ...OK, ...change })).reason, "not_student", JSON.stringify(change));
  }
});

test("key ผิด ระบบล่ม หรือตอบไม่เป็น JSON ไม่บอกว่ารหัสผ่านผิด", async () => {
  for (const args of [[401, {}], [403, {}], [500, {}], [200, "<html>"]]) assert.equal((await verify(...args)).reason, "unavailable");
});

test("รูปแบบรหัสนักศึกษา", () => {
  assert.equal(parseStudentId(` ${ID} `), ID);
  assert.equal(parseStudentId(`${ID}@DOME.tu.ac.th`), ID);
  for (const bad of ["", "123", `${ID}@gmail.com`, `${ID}@dome.tu.ac.th@x`, "test.sys@dome.tu.ac.th"]) assert.equal(parseStudentId(bad), null, bad);
});
