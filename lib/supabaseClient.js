// lib/supabaseClient.js
//
// ไฟล์นี้สร้าง "ตัวเชื่อมต่อ" ไปยัง Supabase ไว้ใช้ทั่วทั้งแอป
// ค่า URL และ anon key จะอ่านมาจาก environment variables
// (ตั้งค่าไว้ในไฟล์ .env.local ตอนพัฒนา และตั้งใน Vercel ตอน deploy จริง)
//
// ทำไมต้องขึ้นต้นด้วย NEXT_PUBLIC_ ?
// เพราะ Next.js จะเอาตัวแปรที่ขึ้นต้นด้วย NEXT_PUBLIC_ เท่านั้น
// ไปฝังไว้ในโค้ดฝั่ง browser ได้ ตัวแปรอื่นจะใช้ได้แค่ฝั่ง server เท่านั้น

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // แจ้งเตือนใน console ตอน dev เผื่อลืมตั้งค่า .env.local
  console.warn(
    "⚠️ ยังไม่ได้ตั้งค่า NEXT_PUBLIC_SUPABASE_URL หรือ NEXT_PUBLIC_SUPABASE_ANON_KEY " +
      "กรุณาสร้างไฟล์ .env.local ดูตัวอย่างได้จาก .env.local.example"
  );
}

// สร้าง client ตัวเดียวแล้วส่งออกไปให้ทั้งแอปใช้ร่วมกัน
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
