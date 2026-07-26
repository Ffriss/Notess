// lib/useShirts.js
//
// นี่คือ "custom hook" — ฟังก์ชันพิเศษของ React ที่รวมทุกอย่างเกี่ยวกับ
// ข้อมูลเสื้อไว้ที่เดียว: การโหลดข้อมูล, การเพิ่ม/แก้/ลบ, และคุยกับ Supabase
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
    img: r.img || null,
    ts: r.ts || 0,
  };
}

function itemToRow(d) {
  return {
    name: d.name,
    brand: d.brand || null,
    size: d.size || null,
    color: d.color || null,
    source: d.source || null,
    cost: d.cost || 0,
    sell: d.sell || 0,
    status: d.status,
    buy_date: d.buyDate || null,
    sell_date: d.sellDate || null,
    notes: d.notes || null,
    img: d.img || null,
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
      setError("โหลดข้อมูลไม่สำเร็จ: " + error.message);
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
      alert("บันทึกไม่สำเร็จ: " + error.message);
      return null;
    }
    const newItem = rowToItem(inserted);
    setItems((prev) => [newItem, ...prev]);
    return newItem;
  }, []);

  // แก้ไขรายการที่มีอยู่แล้ว (ใช้ id เดิม)
  const updateItem = useCallback(async (id, data) => {
    const row = itemToRow(data);
    const { error } = await supabase.from("shirts").update(row).eq("id", id);
    if (error) {
      alert("บันทึกไม่สำเร็จ: " + error.message);
      return;
    }
    setItems((prev) =>
      prev.map((x) => (x.id === id ? { ...x, ...data, id } : x))
    );
  }, []);

  // ลบรายการ
  const deleteItem = useCallback(async (id) => {
    const { error } = await supabase.from("shirts").delete().eq("id", id);
    if (error) {
      alert("ลบไม่สำเร็จ: " + error.message);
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
