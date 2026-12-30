# starTUp
เว็บสำหรับเด็ก มธ. ฟีลคล้าย Sand Box ในซีรีส์ Start-Up คือใครมีไอเดียก็มาลองทำจริงได้ โดยไม่ต้องมีทีมหรือมีของครบตั้งแต่แรก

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

## ล็อกอินด้วย TU API

นักศึกษาใส่รหัสนักศึกษากับรหัสผ่าน มธ. เซิร์ฟเวอร์ของเว็บส่งไปตรวจกับ [TU API](https://restapi.tu.ac.th/home/documents/Authen.html) แล้วรับเฉพาะบัญชีที่เป็นนักศึกษา สถานะ "ปกติ" และมีอีเมล `@dome.tu.ac.th` เว็บไม่เก็บรหัสผ่าน

1. ล็อกอิน [TU APIs](https://restapi.tu.ac.th/tuapi/) ด้วยบัญชี มธ. สร้าง channel และเปิดใช้งาน ([วิธีทำ](https://restapi.tu.ac.th/home/documents/getting-started.html))
2. คัดลอก Token Key มาใส่ `TU_API_KEY` ใน `.env.local`

TU API เรียกได้ 1,000 ครั้งต่อชั่วโมงต่อ key และเว็บให้ลองรหัสผ่านได้ 5 ครั้งต่อรหัสนักศึกษาใน 15 นาที

## ตั้งค่า Supabase

### ทดลองในเครื่อง (ต้องมี Docker)

```bash
npm run db:start
```

คำสั่งนี้สร้างฐานข้อมูลจาก `supabase/migrations/` และแสดง `API_URL` `PUBLISHABLE_KEY` และ `SECRET_KEY`
คัดลอก `.env.example` เป็น `.env.local` แล้วใส่สามค่านั้น พร้อม `TU_API_KEY`

```bash
npm test
```

เทสต์สิทธิ์จะสร้างบัญชีทดสอบในฐานข้อมูลเครื่องตัวเองเท่านั้น ล้างข้อมูลด้วย `npm run db:reset`

### โปรเจกต์จริงบน supabase.com

1. สร้างโปรเจกต์ แล้วส่งโครงฐานข้อมูลขึ้นไป

   ```bash
   npx supabase login
   ```

   ```bash
   npx supabase link --project-ref <project-ref>
   ```

   ```bash
   npx supabase db push --remote
   ```

2. Authentication > Sign In / Providers: ปิด **Allow new users to sign up** (เว็บสร้างบัญชีเองหลัง TU API ยืนยันแล้ว)
3. Authentication > Rate Limits: เพิ่ม limit ของ **token verifications** ก่อนวันเดโม เพราะทุกคนล็อกอินผ่านเซิร์ฟเวอร์เว็บ Supabase จึงเห็นเป็น IP เดียวกัน
4. ตั้งค่าทั้ง 4 ตัวใน `.env.example` ที่ที่ deploy เว็บ `SUPABASE_SECRET_KEY` กับ `TU_API_KEY` เป็นความลับ ห้ามขึ้นต้นด้วย `NEXT_PUBLIC_`

อย่ารัน `supabase config push` โดยไม่ตรวจก่อน เพราะ `config.jsonc` เป็นค่าสำหรับเครื่องทดลอง

### ตั้งแอดมิน (รันใน SQL Editor)

```sql
insert into private.admins select id from auth.users where email = 'someone@dome.tu.ac.th';
```

### ลบบัญชีตามคำขอ

ลบรูปและ CV ในที่เก็บไฟล์ไปพร้อมบัญชี อย่าลบจากหน้า Authentication ของ Supabase เพราะไฟล์จะค้างอยู่ (บัญชีที่มี CV ระบบจะไม่ยอมให้ลบแบบนั้น)
คำสั่งใช้ค่าใน `.env.local` และจะแค่บอกว่าจะลบใคร จนกว่าจะใส่ `--yes` ต่อท้าย

```bash
npm run account:delete -- someone@dome.tu.ac.th
```

### เพิ่มโดเมนอีเมลอื่น

เพิ่มแถวใน `private.allowed_email_domains` และแก้ `EMAIL_DOMAINS` ใน `src/lib/account.ts`

## สถานะ

- [x] Landing page (แบบ B)
- [x] เข้าสู่ระบบด้วยบัญชี มธ. โปรไฟล์ คำขอลบบัญชี
- [x] หาทีม หางาน และยืมของ (ต้องรัน migration ล่าสุดก่อนใช้)
- [ ] แจ้งเตือน รายงานโพสต์ ฟีดแบค และหน้าแอดมิน
- [ ] ข้อมูลตัวอย่าง บัญชีเดโม และ deploy
