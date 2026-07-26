// app/page.js
//
// นี่คือ "หน้าแรก" ของแอป (Next.js จะโหลดไฟล์นี้เป็นหน้า / อัตโนมัติ)
// หน้าที่ของไฟล์นี้คือเป็น "ตัวประสาน" (orchestrator) ระหว่าง:
//   - useShirts()  -> ข้อมูลเสื้อทั้งหมด + ฟังก์ชันเพิ่ม/แก้/ลบ
//   - Navbar        -> สลับหน้า สต็อก/รายงาน + ปุ่มเพิ่ม
//   - StockPage / ReportPage -> เนื้อหาหลักของแต่ละหน้า
//   - AddEditModal / DetailModal -> หน้าต่างป๊อปอัป
//
// state ที่เก็บไว้ตรงนี้คือ "อะไรกำลังเปิดอยู่" เท่านั้น (หน้าไหน, modal ไหน,
// กำลังดู/แก้ไขตัวไหน) ส่วนข้อมูลจริงอยู่ใน useShirts() ทั้งหมด

"use client";

import { useState } from "react";
import { useShirts } from "../lib/useShirts";
import Navbar from "../components/Navbar";
import StockPage from "../components/StockPage";
import ReportPage from "../components/ReportPage";
import AddEditModal from "../components/modals/AddEditModal";
import DetailModal from "../components/modals/DetailModal";

export default function Home() {
  const { items, loading, error, addItem, updateItem, deleteItem, toggleStatus } =
    useShirts();

  const [page, setPage] = useState("stock"); // "stock" | "report"
  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // null = โหมดเพิ่มใหม่
  const [selectedItemId, setSelectedItemId] = useState(null); // สำหรับหน้าต่างรายละเอียด

  // หา item ล่าสุดจาก id ที่เลือกไว้ (ทำแบบนี้เพื่อให้หน้าต่างรายละเอียด
  // อัปเดตอัตโนมัติทันทีที่ข้อมูลเปลี่ยน เช่น กดสลับสถานะ)
  const selectedItem = items.find((x) => x.id === selectedItemId) || null;

  function openAddModal() {
    setEditingItem(null);
    setAddModalOpen(true);
  }

  function openEditModal(item) {
    setSelectedItemId(null); // ปิดหน้าต่างรายละเอียดก่อน
    setEditingItem(item);
    setAddModalOpen(true);
  }

  function closeAddModal() {
    setAddModalOpen(false);
    setEditingItem(null);
  }

  async function handleSubmitForm(data, editId) {
    if (editId) {
      await updateItem(editId, data);
    } else {
      await addItem(data);
    }
  }

  return (
    <>
      {loading && <div className="loading-bar"></div>}

      <Navbar page={page} onChangePage={setPage} onOpenAdd={openAddModal} />

      {error && (
        <div
          style={{
            margin: 12,
            padding: 12,
            background: "var(--r-bg)",
            color: "var(--r)",
            borderRadius: "var(--rs)",
            fontSize: 13,
          }}
        >
          ⚠️ {error} — ตรวจสอบว่าตั้งค่า NEXT_PUBLIC_SUPABASE_URL และ
          NEXT_PUBLIC_SUPABASE_ANON_KEY ใน .env.local ถูกต้องหรือยัง
        </div>
      )}

      {page === "stock" ? (
        <StockPage items={items} onSelectItem={setSelectedItemId} />
      ) : (
        <ReportPage items={items} />
      )}

      <AddEditModal
        isOpen={isAddModalOpen}
        editingItem={editingItem}
        onClose={closeAddModal}
        onSubmit={handleSubmitForm}
      />

      <DetailModal
        isOpen={!!selectedItem}
        item={selectedItem}
        onClose={() => setSelectedItemId(null)}
        onEdit={openEditModal}
        onDelete={deleteItem}
        onToggleStatus={toggleStatus}
      />
    </>
  );
}
