-- ========================================================
-- รันไฟล์นี้ทั้งหมดใน Supabase Dashboard -> SQL Editor -> New query
-- ========================================================

-- 1) สร้างตารางเก็บข้อมูลเสื้อ
create table if not exists shirts (
  id bigint primary key generated always as identity,
  name text not null,
  brand text,
  size text,
  color text,
  source text,
  cost numeric default 0,
  sell numeric default 0,
  status text default 'มีอยู่',
  buy_date text,
  sell_date text,
  notes text,
  img text,
  ts bigint default extract(epoch from now())::bigint
);

-- 2) เปิดใช้งาน Row Level Security (แนวทางที่ปลอดภัยกว่าการปิดไว้เฉยๆ)
alter table shirts enable row level security;

-- 3) สร้างนโยบายอนุญาตให้ "ทุกคนที่ถือ anon key" อ่าน/เพิ่ม/แก้ไข/ลบข้อมูลได้
--    หมายเหตุ: แอปนี้ไม่มีระบบ login ใครก็ตามที่มีลิงก์เว็บสามารถแก้ข้อมูลได้ทุกคน
--    ถ้าจะใช้คนเดียวก็เพียงพอ แต่ถ้าจะให้หลายคนใช้ร่วมกันแบบมีบัญชีแยกกัน
--    ควรทำระบบ Supabase Auth เพิ่มในอนาคต
create policy "อ่านได้ทุกคน" on shirts
  for select using (true);

create policy "เพิ่มได้ทุกคน" on shirts
  for insert with check (true);

create policy "แก้ไขได้ทุกคน" on shirts
  for update using (true);

create policy "ลบได้ทุกคน" on shirts
  for delete using (true);
