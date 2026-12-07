# Notess — บันทึกซื้อขายเสื้อมือสอง (Next.js + Supabase)

เว็บแอปจดสต็อกเสื้อมือสอง: บันทึกราคาทุน ราคาขาย รูปเสื้อ และดูสรุปกำไรรายเดือน
ต้องล็อกอินก่อนใช้งาน แต่ละบัญชีเห็นเฉพาะข้อมูลของตัวเอง

- **หน้าสต็อก** — การ์ดรูปเสื้อพร้อมป้ายราคา, สรุปกำไร/ทุนค้าง, ค้นหา, กรองตามสถานะ/แบรนด์, เรียงลำดับ
- **หน้ารายงาน** — เลือกเดือน, สรุปยอดขายและกำไร, กราฟกำไร 12 เดือน, ตัวคำนวณกำไรจากรายการที่เลือก
- **ระบบบัญชี** — สมัคร/เข้าสู่ระบบด้วยอีเมลและรหัสผ่าน (Supabase Auth)

## เทคโนโลยี

| ส่วน | ใช้อะไร |
|---|---|
| Frontend | Next.js 16 (App Router, Turbopack), React 19 |
| Backend / ฐานข้อมูล | Supabase (Postgres + Auth + Row Level Security) |
| Deploy | Vercel |
| ฟอนต์ / ไอคอน | Anuphan ผ่าน `next/font` (โหลดจากเว็บตัวเอง), ไอคอนเส้นจากชุด Lucide เขียนเป็น SVG ในโค้ด |

## โครงสร้างโปรเจกต์

```
Notes/
├─ app/
│  ├─ layout.js            ← โครงหลักของทุกหน้า + ฟอนต์
│  ├─ page.js              ← หน้าแรก: ยังไม่ล็อกอินแสดงหน้า login, ล็อกอินแล้วแสดงแอป
│  └─ globals.css          ← CSS ทั้งหมดของแอป (สี, layout มือถือ/คอม)
├─ components/
│  ├─ LoginPage.js         ← หน้าเข้าสู่ระบบ / สมัครสมาชิก
│  ├─ Navbar.js            ← แถบบน: สลับหน้า, ปุ่มเพิ่มรายการ, ออกจากระบบ
│  ├─ Icon.js              ← ไอคอน SVG ทั้งหมดของแอป
│  ├─ StockPage.js         ← หน้า "สต็อก"
│  ├─ ReportPage.js        ← หน้า "รายงาน"
│  ├─ stock/
│  │  ├─ StockSummary.js   ← การ์ดสรุปกำไร / ในมือ / ขายแล้ว / ทุนค้าง
│  │  ├─ FilterBar.js      ← ปุ่มสถานะ + ค้นหา + กรองแบรนด์ + เรียงลำดับ
│  │  ├─ StockList.js      ← ตารางการ์ดเสื้อ
│  │  └─ StockRow.js       ← การ์ดเสื้อ 1 ตัว
│  ├─ report/
│  │  ├─ MonthPicker.js
│  │  ├─ MonthSummary.js
│  │  ├─ BarChart.js
│  │  ├─ CalcPanel.js
│  │  └─ CalcItem.js
│  └─ modals/
│     ├─ AddEditModal.js   ← ฟอร์มเพิ่ม/แก้ไขเสื้อ (ย่อรูปก่อนบันทึก)
│     └─ DetailModal.js    ← หน้าต่างรายละเอียด
├─ lib/
│  ├─ supabaseClient.js    ← เชื่อมต่อ Supabase
│  ├─ useAuth.js           ← hook สถานะการล็อกอิน
│  ├─ useShirts.js         ← hook โหลด/เพิ่ม/แก้/ลบข้อมูล + ตรวจข้อมูลก่อนส่ง
│  ├─ helpers.js           ← แปลงเงิน, วันที่
│  └─ reportUtils.js       ← จัดกลุ่มข้อมูลตามเดือน
├─ supabase/
│  ├─ schema.sql                      ← ติดตั้งใหม่: ตาราง + สิทธิ์แยกตามบัญชี
│  └─ migrations/001_auth_per_user.sql ← อัปเกรดฐานข้อมูลเวอร์ชันเก่า (ไม่มี login)
├─ next.config.js          ← security headers
└─ package.json
```

## ขั้นตอนที่ 1: ตั้งค่า Supabase

1. สมัคร/เข้าสู่ระบบที่ [supabase.com](https://supabase.com/) แล้วกด **New Project**
2. ไปที่ **SQL Editor** แล้วรันไฟล์ตามกรณี
   - **โปรเจกต์ใหม่:** คัดลอก `supabase/schema.sql` ทั้งไฟล์ไปรัน
   - **มีฐานข้อมูลเวอร์ชันเก่าอยู่แล้ว (ยังไม่มีระบบ login):** สมัครบัญชีผ่านหน้าเว็บก่อน แล้วแก้ `YOUR_EMAIL_HERE` ใน `supabase/migrations/001_auth_per_user.sql` เป็นอีเมลของคุณ แล้วรันทั้งไฟล์ ข้อมูลเดิมทั้งหมดจะกลายเป็นของบัญชีนั้น (ไฟล์นี้รันซ้ำได้) **อย่า commit ไฟล์นี้หลังใส่อีเมลแล้ว**
3. ไปที่ **Authentication** แล้วตั้งค่า
   - **Sign In / Providers → Email:** Minimum password length = 8 (ให้ตรงกับในแอป)
   - **URL Configuration → Site URL:** ใส่โดเมนเว็บจริง เช่น `https://xxx.vercel.app` (ลิงก์ยืนยันอีเมลจะพากลับมาที่นี่)
   - ถ้าใช้คนเดียว: สร้างบัญชีที่ **Users → Add user** (ติ๊ก Auto Confirm User) แล้วปิด **Allow new users to sign up**
4. ไปที่ **Project Settings → API** แล้วคัดลอก **Project URL** และ **anon public key**

> Supabase ตัวฟรีส่งอีเมลยืนยันได้ไม่กี่ฉบับต่อชั่วโมง ถ้าสมัครแล้วขึ้นว่าเกินโควตา ให้รอประมาณ 1 ชั่วโมง หรือสร้างบัญชีผ่าน Dashboard ตามข้อ 3

## ขั้นตอนที่ 2: รันบนเครื่องตัวเอง

ต้องมี [Node.js](https://nodejs.org/) **20.9 ขึ้นไป**

```bash
# 1. ติดตั้ง dependencies
npm install

# 2. สร้างไฟล์ .env.local แล้วใส่ 2 บรรทัดนี้
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=ใส่_anon_key

# 3. รันเซิร์ฟเวอร์สำหรับพัฒนา
npm run dev
```

เปิด `http://localhost:3000` จะเจอหน้าเข้าสู่ระบบ

## ขั้นตอนที่ 3: Deploy บน Vercel

1. push โปรเจกต์ขึ้น GitHub (`.env.local` อยู่ใน `.gitignore` แล้ว จะไม่ถูกอัปโหลด)
2. ที่ [vercel.com](https://vercel.com/) กด **Add New → Project** แล้วเลือก repo
3. ในส่วน **Environment Variables** ใส่ `NEXT_PUBLIC_SUPABASE_URL` และ `NEXT_PUBLIC_SUPABASE_ANON_KEY` (หรือกด **Import .env** แล้วเลือก `.env.local`)
4. กด **Deploy** แล้วเอาโดเมนที่ได้ไปใส่เป็น Site URL ใน Supabase

ทุกครั้งที่ push เข้า `main` Vercel จะ deploy ใหม่ให้อัตโนมัติ ส่วน branch อื่นจะได้ลิงก์ Preview แยก

## ความปลอดภัย

- **Row Level Security** — ตาราง `shirts` อ่าน/เพิ่ม/แก้/ลบได้เฉพาะแถวที่ `user_id` ตรงกับคนที่ล็อกอิน คนไม่ล็อกอินเข้าถึงไม่ได้เลย
- **ตรวจข้อมูลสองชั้น** — แอปตรวจความยาวข้อความ ตัวเลข และชนิดรูปก่อนส่ง และฐานข้อมูลมี check constraint ซ้ำอีกชั้น (รูปต้องเป็น JPEG/PNG/WebP ไม่เกิน ~1.5MB)
- **การล็อกอิน** — ข้อความ error ไม่บอกว่าอีเมลมีอยู่หรือไม่, รหัสผ่านอย่างน้อย 8 ตัว, ล็อกปุ่มชั่วคราวเมื่อกรอกผิด 5 ครั้ง (ด่านหลักคือ rate limit ของ Supabase)
- **Security headers** (`next.config.js`) — CSP ให้เชื่อมต่อได้เฉพาะ Supabase ของเรา, กันการฝังหน้าใน iframe, HSTS และอื่นๆ
- ใช้เฉพาะ **anon key** ในแอป ห้ามใส่ `service_role` key ใน `.env.local` หรือ Vercel เด็ดขาด
