-- ========================================================
-- สำหรับติดตั้งใหม่ (ฐานข้อมูลยังว่าง)
-- รันไฟล์นี้ทั้งหมดใน Supabase Dashboard -> SQL Editor -> New query
--
-- ถ้ามีตาราง shirts และข้อมูลอยู่แล้ว ให้รัน
-- supabase/migrations/001_auth_per_user.sql แทน
-- ========================================================

-- 1) ตารางเก็บข้อมูลเสื้อ แต่ละแถวเป็นของผู้ใช้ 1 คน (user_id)
create table if not exists public.shirts (
  id bigint primary key generated always as identity,
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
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
  ts bigint default extract(epoch from now())::bigint,

  -- กันข้อมูลขยะ / ข้อมูลใหญ่ผิดปกติ (ฝั่ง browser ก็ตรวจ แต่ฐานข้อมูลต้องตรวจเองด้วย
  -- เพราะคนร้ายเรียก API ตรงได้โดยไม่ผ่านหน้าเว็บ)
  constraint shirts_name_len   check (char_length(name) between 1 and 200),
  constraint shirts_brand_len  check (brand  is null or char_length(brand)  <= 100),
  constraint shirts_size_len   check (size   is null or char_length(size)   <= 20),
  constraint shirts_color_len  check (color  is null or char_length(color)  <= 50),
  constraint shirts_source_len check (source is null or char_length(source) <= 100),
  constraint shirts_notes_len  check (notes  is null or char_length(notes)  <= 2000),
  constraint shirts_money      check (cost >= 0 and sell >= 0 and cost <= 100000000 and sell <= 100000000),
  constraint shirts_status     check (status in ('มีอยู่', 'ขายไปแล้ว')),
  constraint shirts_dates      check (
    (buy_date  is null or buy_date  ~ '^\d{4}-\d{2}-\d{2}$') and
    (sell_date is null or sell_date ~ '^\d{4}-\d{2}-\d{2}$')
  ),
  -- รูปต้องเป็น data URL ของรูปภาพ และไม่เกิน ~1.5 MB
  constraint shirts_img check (
    img is null or (img ~ '^data:image/(jpeg|png|webp);base64,' and octet_length(img) <= 1500000)
  )
);

create index if not exists shirts_user_ts_idx on public.shirts (user_id, ts desc);

-- 2) เปิด Row Level Security: ถ้าไม่มี policy อนุญาต = ห้ามทุกอย่าง
alter table public.shirts enable row level security;
alter table public.shirts force row level security;

-- 3) คนที่ยังไม่ล็อกอิน (role anon) ห้ามแตะตารางนี้เลย
revoke all on public.shirts from anon;
grant select, insert, update, delete on public.shirts to authenticated;

-- 4) ผู้ใช้ที่ล็อกอินแล้ว เห็น/เพิ่ม/แก้/ลบ ได้เฉพาะแถวของตัวเอง
--    (select auth.uid()) ครอบวงเล็บไว้ให้ Postgres คำนวณครั้งเดียวต่อคำสั่ง เร็วกว่า
create policy "shirts_select_own" on public.shirts
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "shirts_insert_own" on public.shirts
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "shirts_update_own" on public.shirts
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "shirts_delete_own" on public.shirts
  for delete to authenticated
  using ((select auth.uid()) = user_id);
