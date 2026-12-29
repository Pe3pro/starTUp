// ข้อความไทยทุกข้อความที่แสดงบนหน้าเว็บต้องมีคำแปลอังกฤษ
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";
import { EN } from "../src/lib/en.ts";
import { createL } from "../src/lib/i18n.ts";

const THAI = /[\u0E01-\u0E3A\u0E40-\u0E7F]/; // ไม่นับ ฿
// ไม่ได้แสดงให้คนอ่าน: ค่าที่มาจาก TU API และปุ่มสลับภาษาที่ต้องเป็นไทยเสมอ
const SKIP = ["lib/i18n.ts", "lib/en.ts", "lib/tu.ts", "components/Lang.tsx"];
const files = readdirSync("src", { recursive: true }).map((f) => f.replaceAll("\\", "/")).filter((f) => /\.tsx?$/.test(f) && !SKIP.includes(f));

test("ทุกข้อความไทยมีคำแปล", () => {
  const missing = [];
  for (const file of files) {
    const visit = (node) => {
      if (ts.isCallExpression(node) && node.expression.getText() === "console.error") return;
      const shown = ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateExpression(node);
      const text = shown && (ts.isTemplateExpression(node) ? node.getText() : node.text.trim());
      if (text && THAI.test(text) && !EN[text] && !text.startsWith("/")) missing.push(`${file}: ${text}`);
      ts.forEachChild(node, visit);
    };
    visit(ts.createSourceFile(file, readFileSync(`src/${file}`, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));
  }
  assert.deepEqual(missing, []);
});

test("คำแปลไม่มีภาษาไทยปน และไม่ใช้ตัวแปรที่ข้อความไทยไม่ได้ส่งมา", () => {
  for (const [th, en] of Object.entries(EN)) {
    assert.ok(!THAI.test(en), en);
    for (const [, i] of en.matchAll(/\{(\d)/g)) assert.ok(th.includes(`{${i}}`), th);
  }
});

test("เติมค่า พหูพจน์ เงิน และวันที่ตามภาษา", () => {
  const en = createL("en");
  const th = createL("th");
  assert.equal(en.t("ช้า {0} วัน", 1), "1 day late");
  assert.equal(en.t("ช้า {0} วัน", 2), "2 days late");
  assert.equal(th.t("ช้า {0} วัน", 2), "ช้า 2 วัน");
  assert.equal(en.baht(1500), "฿1,500");
  assert.equal(th.baht(1500), "1,500 บาท");
  assert.equal(en.dayRange("2027-01-05", "2027-01-06"), "5 Jan 2027 to 6 Jan 2027");
  assert.equal(th.day("2027-01-05"), "5 ม.ค. 70");
});
