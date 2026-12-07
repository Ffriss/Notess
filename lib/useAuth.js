// lib/useAuth.js
//
// hook สำหรับเช็กว่าผู้ใช้ล็อกอินอยู่หรือไม่ (ใช้ Supabase Auth)
// - session = null      -> ยังไม่ล็อกอิน
// - session = {...}     -> ล็อกอินแล้ว (session.user คือข้อมูลผู้ใช้)
// - ready = false       -> กำลังเช็กสถานะอยู่ (ยังไม่รู้ผล)
//
// หมายเหตุด้านความปลอดภัย: การซ่อนหน้าจอฝั่ง browser ไม่ใช่สิ่งที่ปกป้องข้อมูล
// ตัวที่ปกป้องจริงคือ Row Level Security ในฐานข้อมูล (ดู supabase/schema.sql)
// ซึ่งจะไม่ส่งข้อมูลของคนอื่นกลับมาเลย ต่อให้มีคนแก้โค้ดฝั่ง browser ก็ตาม

"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "./supabaseClient";

export function useAuth() {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setReady(true);
    });

    // ติดตามการเปลี่ยนสถานะ เช่น ล็อกอิน, ออกจากระบบ, token หมดอายุ
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setReady(true);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  return { session, ready, signOut };
}
