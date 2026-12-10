// lib/useShirts.js
//
// นี่คือ "custom hook" — ฟังก์ชันพิเศษของ React ที่รวมทุกอย่างเกี่ยวกับ
// ข้อมูลเสื้อ "ของผู้ใช้ที่ล็อกอินอยู่" ไว้ที่เดียว: การโหลดข้อมูล, การเพิ่ม/แก้/ลบ, และคุยกับ Supabase
//
// ข้อดีคือ component อื่นๆ (เช่นหน้า StockPage) ไม่ต้องรู้เรื่อง Supabase เลย
// แค่เรียก useShirts() แล้วได้ items + ฟังก์ชันมาใช้ได้ทันที

"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "./supabaseClient";

// Supabase เก็บข้อมูลเป็น "แถว" (row) ที่ใช้ชื่อคอลัมน์แบบ snake_case (buy_date)
// แต่ในโค้ด React เราอยากใช้ camelCase (buyDate) ให้เขียนง่ายขึ้น
// ฟังก์ชัน 2 ตัวนี้เลยทำหน้าที่แปลงไปมาระหว่างสองรูปแบบ

function rowToItem(r) {
  return {
    id: r.id,
    name: r.name,
    brand: r.brand || "",
    size: r.size || "",
    color: r.color || "",
    source: r.source || "",
    cost: r.cost || 0,
    sell: r.sell || 0,
    status: r.status || "มีอยู่",
    buyDate: r.buy_date || "",
    sellDate: r.sell_date || "",
    notes: r.notes || "",
    img: safeImg(r.img),
    ts: r.ts || 0,
  };
}

// ตัดข้อความให้ไม่ยาวเกินกำหนด (ฐานข้อมูลก็มี check constraint ซ้ำอีกชั้น)
function clip(s, max) {
  return s ? String(s).slice(0, max) : null;
}

// เงินต้องเป็นตัวเลข >= 0 และไม่ใหญ่เกินจริง
function money(n) {
  const v = Number(n);
  return Number.isFinite(v) && v >= 0 ? Math.min(v, 100000000) : 0;
}

// วันที่ต้องเป็นรูปแบบ YYYY-MM-DD เท่านั้น
function dateOrNull(d) {
  return /^\d{4}-\d{2}-\d{2}$/.test(d || "") ? d : null;
}

// เก็บเฉพาะรูปที่เป็น data URL ของรูปภาพจริง กันการยัดลิงก์แปลกๆ เข้ามา
export function safeImg(src) {
  return typeof src === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(src)
    ? src
    : null;
}

// user_id ไม่ต้องส่งไป: ฐานข้อมูลใส่ให้เองจาก auth.uid() ของคนที่ล็อกอินอยู่
// (และ RLS จะไม่ยอมให้ใส่ user_id ของคนอื่น)
function itemToRow(d) {
  return {
    name: clip(d.name, 200) || "ไม่มีชื่อ",
    brand: clip(d.brand, 100),
    size: clip(d.size, 20),
    color: clip(d.color, 50),
    source: clip(d.source, 100),
    cost: money(d.cost),
    sell: money(d.sell),
    status: d.status === "ขายไปแล้ว" ? "ขายไปแล้ว" : "มีอยู่",
    buy_date: dateOrNull(d.buyDate),
    sell_date: dateOrNull(d.sellDate),
    notes: clip(d.notes, 2000),
    img: safeImg(d.img),
    ts: d.ts || Date.now(),
  };
}

export function useShirts() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // โหลดข้อมูลทั้งหมดจาก Supabase (เรียงจากใหม่ไปเก่า)
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from("shirts")
      .select("*")
      .order("ts", { ascending: false });
    setLoading(false);
    if (error) {
      console.error(error);
      setError("โหลดข้อมูลไม่สำเร็จ ลองรีเฟรชหน้าอีกครั้ง");
      return;
    }
    setItems((data || []).map(rowToItem));
  }, []);

  // โหลดข้อมูลครั้งแรกตอนเปิดแอป
  useEffect(() => {
    load();
  }, [load]);

  // เพิ่มรายการใหม่
  const addItem = useCallback(async (data) => {
    const row = itemToRow({ ...data, ts: Date.now() });
    const { data: inserted, error } = await supabase
      .from("shirts")
      .insert(row)
      .select()
      .single();
    if (error) {
      console.error(error);
      alert("บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง");
      return null;
    }
    const newItem = rowToItem(inserted);
    setItems((prev) => [newItem, ...prev]);
    return newItem;
  }, []);

  // แก้ไขรายการที่มีอยู่แล้ว (ใช้ id เดิม) คืนค่า true ถ้าบันทึกสำเร็จ
  const updateItem = useCallback(
    async (id, data) => {
      const row = itemToRow(data);
      delete row.ts; // แก้ไขแล้วไม่เปลี่ยนเวลาที่บันทึกครั้งแรก
      const { data: updated, error } = await supabase
        .from("shirts")
        .update(row)
        .eq("id", id)
        .select("id");
      if (error) {
        console.error(error);
        alert("บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง");
        return false;
      }
      // ไม่มี error แต่ไม่มีแถวไหนถูกแก้ = รายการนี้ถูกลบไปแล้ว (เช่น ลบจากอีกเครื่อง)
      if (!updated || updated.length === 0) {
        alert("ไม่พบรายการนี้แล้ว อาจถูกลบจากเครื่องอื่น");
        load();
        return false;
      }
      setItems((prev) =>
        prev.map((x) => (x.id === id ? { ...x, ...rowToItem({ ...row, id, ts: x.ts }) } : x))
      );
      return true;
    },
    [load]
  );

  // ลบรายการ
  const deleteItem = useCallback(async (id) => {
    const { error } = await supabase.from("shirts").delete().eq("id", id);
    if (error) {
      console.error(error);
      alert("ลบไม่สำเร็จ ลองใหม่อีกครั้ง");
      return;
    }
    setItems((prev) => prev.filter((x) => x.id !== id));
  }, []);

  // สลับสถานะ "มีอยู่" <-> "ขายไปแล้ว" อย่างรวดเร็ว
  const toggleStatus = useCallback(
    async (id) => {
      const current = items.find((x) => x.id === id);
      if (!current) return;
      const newStatus = current.status === "มีอยู่" ? "ขายไปแล้ว" : "มีอยู่";
      await updateItem(id, { ...current, status: newStatus });
    },
    [items, updateItem]
  );

  return { items, loading, error, reload: load, addItem, updateItem, deleteItem, toggleStatus };
}
