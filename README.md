# THRIFT LEDGER — บันทึกเสื้อมือสอง (Next.js + Supabase)

แอปบันทึกซื้อ-ขายเสื้อมือสอง แปลงจากไฟล์ HTML ไฟล์เดียวมาเป็นโปรเจกต์ Next.js
ที่แยกเป็น component ย่อยๆ อ่านง่าย พร้อมคอมเมนต์อธิบายทุกไฟล์

## โครงสร้างโปรเจกต์

```
thrift-ledger/
├─ app/
│  ├─ layout.js          ← โครงหลักของทุกหน้า
│  ├─ page.js             ← หน้าแรก ตัวประสานทุก component เข้าด้วยกัน
│  └─ globals.css         ← CSS ทั้งหมดของแอป
├─ components/
│  ├─ Navbar.js
│  ├─ StockPage.js        ← หน้า "สต็อก"
│  ├─ ReportPage.js       ← หน้า "รายงาน"
│  ├─ stock/               ← component ย่อยของหน้าสต็อก
│  │  ├─ StockSummary.js
│  │  ├─ FilterBar.js      ← ค้นหา + กรองสถานะ + กรองแบรนด์ + เรียงลำดับ
│  │  ├─ StockList.js
│  │  └─ StockRow.js
│  ├─ report/               ← component ย่อยของหน้ารายงาน
│  │  ├─ ReportSummary.js
│  │  ├─ MonthPicker.js
│  │  ├─ MonthSummary.js
│  │  ├─ CalcPanel.js
│  │  ├─ CalcItem.js
│  │  └─ BarChart.js
│  └─ modals/
│     ├─ AddEditModal.js   ← ฟอร์มเพิ่ม/แก้ไขเสื้อ
│     └─ DetailModal.js     ← หน้าต่างรายละเอียด
├─ lib/
│  ├─ supabaseClient.js    ← เชื่อมต่อ Supabase
│  ├─ useShirts.js          ← custom hook: โหลด/เพิ่ม/แก้/ลบข้อมูล
│  ├─ helpers.js             ← ฟังก์ชันช่วยเหลือทั่วไป (แปลงเงิน, วันที่)
│  └─ reportUtils.js         ← จัดกลุ่มข้อมูลตามเดือนสำหรับหน้ารายงาน
├─ supabase/
│  └─ schema.sql             ← SQL สร้างตาราง + สิทธิ์การเข้าถึง
├─ .env.local.example
└─ package.json
```

**ฟีเจอร์ใหม่ที่เพิ่มให้:** ในหน้า "สต็อก" ตอนนี้มี dropdown กรองตามแบรนด์
(เช่น Quiksilver, Billabong) นอกเหนือจากช่องค้นหาเดิม — รายชื่อแบรนด์ใน
dropdown จะถูกดึงมาจากข้อมูลจริงในระบบโดยอัตโนมัติ (ดูโค้ดที่
`components/stock/FilterBar.js` และ `components/StockPage.js`)

**การเปลี่ยนแปลงจากเวอร์ชัน HTML เดิม:** เดิมแอปเก็บ Supabase URL/Key ไว้ใน
localStorage ของเบราว์เซอร์ (ต้องตั้งค่าทุกเครื่อง) เวอร์ชัน Next.js นี้เปลี่ยนมาใช้
"environment variables" แทน ซึ่งเป็นวิธีมาตรฐานของ Next.js/Vercel ตั้งค่าครั้งเดียว
ใช้ได้กับทุกคนที่เข้าเว็บ ไม่ต้องมีหน้าต่างตั้งค่าอีกต่อไป

---

## ขั้นตอนที่ 1: ตั้งค่า Supabase (backend)

1. สมัคร/เข้าสู่ระบบที่ [supabase.com](https://supabase.com) แล้วกด **New Project**
2. รอสร้างโปรเจกต์เสร็จ แล้วไปที่เมนู **SQL Editor** ทางซ้าย
3. เปิดไฟล์ `supabase/schema.sql` ในโปรเจกต์นี้ คัดลอกทั้งหมด แล้ววางรันใน SQL Editor
   (จะได้ตาราง `shirts` พร้อมสิทธิ์การเข้าถึงข้อมูล)
4. ไปที่ **Project Settings → API** แล้วคัดลอก 2 ค่านี้เก็บไว้:
   - **Project URL**
   - **anon public key**

---

## ขั้นตอนที่ 2: รันโปรเจกต์บนเครื่องตัวเอง (ไม่บังคับ แต่แนะนำให้ลองก่อน deploy)

ต้องมี [Node.js](https://nodejs.org) เวอร์ชัน 18 ขึ้นไปติดตั้งไว้ก่อน

```bash
# 1. ติดตั้ง dependencies
npm install

# 2. สร้างไฟล์ .env.local จากตัวอย่าง
cp .env.local.example .env.local
# แล้วเปิดไฟล์ .env.local ขึ้นมาใส่ค่า URL และ anon key ที่คัดลอกไว้จากขั้นตอนที่ 1

# 3. รันเซิร์ฟเวอร์สำหรับพัฒนา
npm run dev
```

เปิดเบราว์เซอร์ไปที่ `http://localhost:3000` ควรเห็นแอปทำงานและดึงข้อมูลจาก Supabase ได้แล้ว

---

## ขั้นตอนที่ 3: Deploy frontend บน Vercel

1. อัปโหลดโปรเจกต์นี้ขึ้น GitHub (สร้าง repo ใหม่ แล้ว push โค้ดทั้งหมดขึ้นไป —
   ไฟล์ `.env.local` จะไม่ถูกอัปโหลดเพราะอยู่ใน `.gitignore` แล้ว ปลอดภัย)
2. ไปที่ [vercel.com](https://vercel.com) เข้าสู่ระบบด้วยบัญชี GitHub
3. กด **Add New → Project** แล้วเลือก repo ที่เพิ่ง push ขึ้นไป
4. ในหน้า **Configure Project** เปิดส่วน **Environment Variables** แล้วใส่:
   - `NEXT_PUBLIC_SUPABASE_URL` = ค่า Project URL จากขั้นตอนที่ 1
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = ค่า anon public key จากขั้นตอนที่ 1
5. กด **Deploy** รอสักครู่ Vercel จะ build และให้ลิงก์เว็บมาใช้งานได้ทันที

จากนี้ทุกครั้งที่ push โค้ดใหม่ขึ้น GitHub, Vercel จะ deploy เวอร์ชันใหม่ให้อัตโนมัติ

---

## หมายเหตุเรื่องความปลอดภัย

`schema.sql` เปิดให้ **ใครก็ตามที่รู้ URL เว็บ** เพิ่ม/แก้/ลบข้อมูลได้ทุกคน (ไม่มีระบบ
login) ซึ่งเหมาะกับการใช้คนเดียวหรือใช้ในกลุ่มที่ไว้ใจกัน ถ้าต้องการให้ปลอดภัยขึ้น
(เช่นต้อง login ก่อนถึงจะแก้ข้อมูลได้) สามารถเพิ่มระบบ **Supabase Auth** ในภายหลังได้
