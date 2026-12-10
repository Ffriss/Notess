// app/page.js
//
// นี่คือ "หน้าแรก" ของแอป (Next.js จะโหลดไฟล์นี้เป็นหน้า / อัตโนมัติ)
//
// ขั้นแรกเช็กก่อนว่าล็อกอินหรือยัง (useAuth)
//   - ยังไม่ล็อกอิน -> แสดง LoginPage
//   - ล็อกอินแล้ว   -> แสดง Ledger (ตัวแอปจริง)
//
// Ledger เป็น "ตัวประสาน" (orchestrator) ระหว่าง:
//   - useShirts()  -> ข้อมูลเสื้อของผู้ใช้คนนี้ + ฟังก์ชันเพิ่ม/แก้/ลบ
//   - Navbar        -> สลับหน้า สต็อก/รายงาน + ปุ่มเพิ่ม + ออกจากระบบ
//   - StockPage / ReportPage -> เนื้อหาหลักของแต่ละหน้า
//   - AddEditModal / DetailModal -> หน้าต่างป๊อปอัป

"use client";

import { useState } from "react";
import { useAuth } from "../lib/useAuth";
import { useShirts } from "../lib/useShirts";
import LoginPage from "../components/LoginPage";
import Navbar from "../components/Navbar";
import StockPage from "../components/StockPage";
import ReportPage from "../components/ReportPage";
import AddEditModal from "../components/modals/AddEditModal";
import DetailModal from "../components/modals/DetailModal";

export default function Home() {
  const { session, ready, signOut } = useAuth();

  if (!ready) return <div className="loading-bar"></div>;
  if (!session) return <LoginPage />;

  // key = user id: ถ้าสลับบัญชี ข้อมูลของบัญชีเก่าจะถูกล้างทิ้งทั้งหมด
  return <Ledger key={session.user.id} email={session.user.email} onSignOut={signOut} />;
}

function Ledger({ email, onSignOut }) {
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

  // คืนค่า true ถ้าบันทึกสำเร็จ (ฟอร์มจะปิดเฉพาะตอนสำเร็จ ข้อมูลที่กรอกจะไม่หาย)
  async function handleSubmitForm(data, editId) {
    if (editId) return await updateItem(editId, data);
    return !!(await addItem(data));
  }

  // เปลี่ยนเป็น "ขายไปแล้ว" -> เปิดฟอร์มแก้ไขให้กรอกราคาขาย (วันที่ขายใส่วันนี้ให้)
  // เปลี่ยนกลับเป็น "มีอยู่" -> สลับทันที
  function handleToggleStatus(id) {
    const item = items.find((x) => x.id === id);
    if (!item) return;
    if (item.status === "มีอยู่") {
      openEditModal({
        ...item,
        status: "ขายไปแล้ว",
        sellDate: item.sellDate || new Date().toISOString().split("T")[0],
      });
    } else {
      toggleStatus(id);
    }
  }

  return (
    <>
      {loading && <div className="loading-bar"></div>}

      <Navbar
        page={page}
        onChangePage={setPage}
        onOpenAdd={openAddModal}
        email={email}
        onSignOut={onSignOut}
      />

      {/* ไม่แสดงรายละเอียดทางเทคนิคให้ผู้ใช้เห็น (รายละเอียดอยู่ใน console) */}
      {error && <div className="banner-err">{error}</div>}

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
        onToggleStatus={handleToggleStatus}
      />
    </>
  );
}
