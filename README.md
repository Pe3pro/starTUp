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

## ตั้งค่า Supabase

### ทดลองในเครื่อง (ต้องมี Docker)

```bash
npm run db:start
```

คำสั่งนี้สร้างฐานข้อมูลจาก `supabase/migrations/` และแสดง `API_URL` กับ `PUBLISHABLE_KEY`
คัดลอก `.env.example` เป็น `.env.local` แล้วใส่สองค่านั้น อีเมลยืนยันดูได้ที่ http://127.0.0.1:54324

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
   npx supabase db push
   ```

2. Authentication > Providers > Email: เปิด **Confirm email** และตั้งรหัสผ่านขั้นต่ำ 8 ตัว
3. Authentication > URL Configuration: ตั้ง **Site URL** เป็นโดเมนของเว็บ
4. Authentication > Email Templates > Confirm signup: วางเนื้อหาจาก `supabase/templates/confirm.html`
5. Authentication > SMTP Settings: ตั้งบริการส่งอีเมลของคุณเอง
6. ตั้ง `NEXT_PUBLIC_SUPABASE_URL` และ `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` ที่ที่ deploy เว็บ (ไม่ต้องใช้ secret key)

อย่ารัน `supabase config push` โดยไม่ตรวจก่อน เพราะ `config.jsonc` เป็นค่าสำหรับเครื่องทดลอง

### ตั้งแอดมิน (รันใน SQL Editor)

```sql
insert into private.admins select id from auth.users where email = 'someone@dome.tu.ac.th';
```

### เพิ่มโดเมนอีเมลอื่น

เพิ่มแถวใน `private.allowed_email_domains` และแก้ `EMAIL_DOMAINS` ใน `src/lib/account.ts`

## สถานะ

- [x] Landing page (แบบ B)
- [x] สมัคร ยืนยันอีเมล เข้าสู่ระบบ โปรไฟล์ คำขอลบบัญชี
- [ ] โปรเจกต์และงาน — หน้า `/projects` `/jobs` `/borrow` ยังเป็นหน้าชั่วคราว
