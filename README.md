# starTUp
เราอยากทำเว็บสำหรับเด็ก มธ. ฟีลคล้าย Sand Box ในซีรีส์ Start-Up คือใครมีไอเดียก็มาลองทำจริงได้ โดยไม่ต้องมีทีมหรือมีของครบตั้งแต่แรก

## ดีไซน์

Landing page แบบ B (โปสเตอร์ประกาศ) ดูได้ที่ `design/landing-b.html` (จอคอมและจอ 360 px) และ `design/landing-b.png`

## ติดตั้งและรัน

ต้องมี Node.js 20.9 ขึ้นไป

```bash
npm install
```

```bash
npm run dev
```

เปิด http://localhost:3000

ตรวจก่อนส่ง:

```bash
npm run typecheck
```

```bash
npm run build
```

ตอนนี้ยังไม่ต้องตั้งค่าตัวแปรสภาพแวดล้อม (การตั้งค่า Supabase จะเพิ่มในขั้นที่ 4)

## สถานะ

- [x] Landing page (แบบ B)
- [ ] ล็อกอินและโปรไฟล์ — หน้า `/signup` `/login` `/projects` `/jobs` `/borrow` `/privacy` ยังเป็นหน้าชั่วคราว
