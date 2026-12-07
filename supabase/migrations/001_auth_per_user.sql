-- ========================================================
-- ย้ายฐานข้อมูลเดิม (ใครก็แก้ได้) -> ต้องล็อกอิน และแยกข้อมูลตามบัญชี
--
-- ขั้นตอน:
--   1. Deploy แอปเวอร์ชันใหม่ แล้วสมัครบัญชีของคุณผ่านหน้าเว็บก่อน
--      (และกดยืนยันอีเมลให้เรียบร้อย)
--   2. แก้อีเมลในบรรทัดที่เขียนว่า YOUR_EMAIL_HERE ด้านล่าง ให้เป็นอีเมลของคุณ
--   3. รันไฟล์นี้ทั้งหมดใน Supabase Dashboard -> SQL Editor
--
-- ทั้งไฟล์ทำงานใน transaction เดียว ถ้าขั้นไหนพัง จะยกเลิกทั้งหมด ข้อมูลไม่เสีย
-- ========================================================

begin;

-- 1) ลบ policy เก่าที่เปิดให้ "ทุกคน" อ่าน/เพิ่ม/แก้/ลบ ได้
drop policy if exists "อ่านได้ทุกคน"  on public.shirts;
drop policy if exists "เพิ่มได้ทุกคน" on public.shirts;
drop policy if exists "แก้ไขได้ทุกคน" on public.shirts;
drop policy if exists "ลบได้ทุกคน"   on public.shirts;

-- 2) เพิ่มคอลัมน์เจ้าของข้อมูล
alter table public.shirts
  add column if not exists user_id uuid default auth.uid()
    references auth.users (id) on delete cascade;

-- 3) ยกข้อมูลเดิมทั้งหมดให้เป็นของบัญชีคุณ
do $$
declare
  owner_id uuid;
begin
  select id into owner_id from auth.users where email = lower('YOUR_EMAIL_HERE');
  if owner_id is null then
    raise exception 'ไม่พบบัญชีอีเมลนี้ สมัครผ่านหน้าเว็บก่อน แล้วแก้ YOUR_EMAIL_HERE ให้ถูก';
  end if;
  update public.shirts set user_id = owner_id where user_id is null;
end $$;

alter table public.shirts alter column user_id set not null;

create index if not exists shirts_user_ts_idx on public.shirts (user_id, ts desc);

-- 4) ข้อจำกัดข้อมูล (not valid = ไม่ตรวจข้อมูลเก่า เผื่อมีแถวเก่าที่ไม่ผ่าน
--    แต่ข้อมูลใหม่ทุกแถวต้องผ่าน)
alter table public.shirts
  add constraint shirts_name_len   check (char_length(name) between 1 and 200) not valid,
  add constraint shirts_brand_len  check (brand  is null or char_length(brand)  <= 100) not valid,
  add constraint shirts_size_len   check (size   is null or char_length(size)   <= 20) not valid,
  add constraint shirts_color_len  check (color  is null or char_length(color)  <= 50) not valid,
  add constraint shirts_source_len check (source is null or char_length(source) <= 100) not valid,
  add constraint shirts_notes_len  check (notes  is null or char_length(notes)  <= 2000) not valid,
  add constraint shirts_money      check (cost >= 0 and sell >= 0 and cost <= 100000000 and sell <= 100000000) not valid,
  add constraint shirts_status     check (status in ('มีอยู่', 'ขายไปแล้ว')) not valid,
  add constraint shirts_dates      check (
    (buy_date  is null or buy_date  ~ '^\d{4}-\d{2}-\d{2}$') and
    (sell_date is null or sell_date ~ '^\d{4}-\d{2}-\d{2}$')
  ) not valid,
  add constraint shirts_img check (
    img is null or (img ~ '^data:image/(jpeg|png|webp);base64,' and octet_length(img) <= 1500000)
  ) not valid;

-- 5) RLS: คนไม่ล็อกอินห้ามแตะ, คนล็อกอินเห็นเฉพาะของตัวเอง
alter table public.shirts enable row level security;
alter table public.shirts force row level security;

revoke all on public.shirts from anon;
grant select, insert, update, delete on public.shirts to authenticated;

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

commit;

-- ตรวจผล: ควรเห็น policy 4 ตัวที่ขึ้นต้นด้วย shirts_ และไม่มี policy ภาษาไทยเก่าเหลือ
-- select policyname, cmd, roles from pg_policies where tablename = 'shirts';
