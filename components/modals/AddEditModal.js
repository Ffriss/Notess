// components/modals/AddEditModal.js
//
// หน้าต่างฟอร์ม "เพิ่มเสื้อใหม่" หรือ "แก้ไขเสื้อ" (ใช้ฟอร์มเดียวกัน)
// ถ้า prop `editingItem` เป็น null = โหมดเพิ่มใหม่
// ถ้า `editingItem` มีค่า = โหมดแก้ไข (ฟอร์มจะเติมข้อมูลเดิมให้อัตโนมัติ)

"use client";

import { useState, useEffect, useRef } from "react";
import Icon from "../Icon";

const emptyForm = {
  name: "",
  brand: "",
  cost: "",
  sell: "",
  size: "",
  color: "",
  source: "",
  buyDate: "",
  sellDate: "",
  notes: "",
  status: "มีอยู่",
};

// ย่อรูปให้เล็กลงก่อนเก็บ (กว้าง/สูงไม่เกิน 800px) แล้วแปลงเป็น base64
// เพื่อไม่ให้ไฟล์ใหญ่เกินไปตอนเก็บลงฐานข้อมูล
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // ไฟล์รูปต้นฉบับไม่เกิน 15 MB

function resizeImageToBase64(file) {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("not an image"));
    };
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxSize = 800;
      let w = img.width;
      let h = img.height;
      if (w > maxSize || h > maxSize) {
        const ratio = Math.min(maxSize / w, maxSize / h);
        w = Math.round(w * ratio);
        h = Math.round(h * ratio);
      }
      canvas.width = w;
      canvas.height = h;
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL("image/jpeg", 0.75));
    };
    img.src = url;
  });
}

export default function AddEditModal({ isOpen, editingItem, onClose, onSubmit }) {
  const [form, setForm] = useState(emptyForm);
  const [imgData, setImgData] = useState(null); // รูปใหม่ที่เพิ่งเลือก (base64)
  const [saving, setSaving] = useState(false); // ใช้แสดงผลปุ่ม
  const savingRef = useRef(false); // กันกดซ้ำจริง (state อัปเดตไม่ทันถ้ากดรัวๆ)

  // ทุกครั้งที่เปิด modal ใหม่ ให้เติมข้อมูลฟอร์มตามโหมด (เพิ่ม/แก้ไข)
  useEffect(() => {
    if (!isOpen) return;
    setSaving(false);
    savingRef.current = false;
    if (editingItem) {
      setForm({
        name: editingItem.name || "",
        brand: editingItem.brand || "",
        cost: editingItem.cost || "",
        sell: editingItem.sell || "",
        size: editingItem.size || "",
        color: editingItem.color || "",
        source: editingItem.source || "",
        buyDate: editingItem.buyDate || "",
        sellDate: editingItem.sellDate || "",
        notes: editingItem.notes || "",
        status: editingItem.status || "มีอยู่",
      });
      setImgData(editingItem.img || null);
    } else {
      setForm({ ...emptyForm, buyDate: new Date().toISOString().split("T")[0] });
      setImgData(null);
    }
  }, [isOpen, editingItem]);

  if (!isOpen) return null;

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleImageChange(e) {
    const file = e.target.files[0];
    e.target.value = ""; // ให้เลือกไฟล์เดิมซ้ำได้
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("เลือกได้เฉพาะไฟล์รูปภาพ");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      alert("ไฟล์รูปใหญ่เกิน 15 MB");
      return;
    }
    try {
      // วาดลง canvas แล้วแปลงเป็น JPEG ใหม่: ตัดข้อมูลแฝงในไฟล์ (เช่น พิกัด GPS) ทิ้งไปด้วย
      const base64 = await resizeImageToBase64(file);
      setImgData(base64);
    } catch {
      alert("เปิดไฟล์รูปนี้ไม่ได้");
    }
  }

  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) onClose();
  }

  async function handleSave() {
    if (savingRef.current) return;
    const name = form.name.trim();
    if (!name) {
      alert("กรุณาใส่ชื่อเสื้อ");
      return;
    }
    const data = {
      name,
      brand: form.brand.trim(),
      cost: parseFloat(form.cost) || 0,
      sell: parseFloat(form.sell) || 0,
      size: form.size,
      color: form.color.trim(),
      source: form.source.trim(),
      buyDate: form.buyDate,
      sellDate: form.sellDate,
      notes: form.notes.trim(),
      status: form.status,
      img: imgData,
    };
    savingRef.current = true;
    setSaving(true);
    let ok = false;
    try {
      ok = await onSubmit(data, editingItem ? editingItem.id : null);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
    if (ok) onClose(); // บันทึกไม่สำเร็จ = ฟอร์มยังเปิดอยู่ ข้อมูลที่กรอกไม่หาย
  }

  return (
    <div className="ov open" onClick={handleBackdropClick}>
      <div className="sheet">
        <div className="hdl"></div>
        <div className="shh">
          <span className="sht">{editingItem ? "แก้ไขเสื้อ" : "เพิ่มเสื้อใหม่"}</span>
          <button className="icon-btn" onClick={onClose} aria-label="ปิด">
            <Icon name="x" size={18} />
          </button>
        </div>

        <div className="shb">
          {/* กล่องอัปโหลดรูป */}
          <label className="imgarea" htmlFor="img-in">
            {imgData ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imgData} alt="" />
            ) : (
              <div className="imghint">
                <Icon name="image" size={28} strokeWidth={1.5} />
                แตะเพื่อเพิ่มรูปเสื้อ
              </div>
            )}
          </label>
          <input
            id="img-in"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            style={{ display: "none" }}
            onChange={handleImageChange}
          />

          {/* เลือกสถานะ */}
          <div className="field-label">สถานะ</div>
          <div className="strow">
            <div className="seg" role="radiogroup" aria-label="สถานะ">
              <button
                type="button"
                role="radio"
                aria-checked={form.status === "มีอยู่"}
                className={form.status === "มีอยู่" ? "on have" : ""}
                onClick={() => updateField("status", "มีอยู่")}
              >
                มีอยู่
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={form.status === "ขายไปแล้ว"}
                className={form.status === "ขายไปแล้ว" ? "on sold" : ""}
                onClick={() => updateField("status", "ขายไปแล้ว")}
              >
                ขายไปแล้ว
              </button>
            </div>
          </div>

          <div className="fg">
            <label>ชื่อเสื้อ / รายละเอียด *</label>
            <input
              type="text"
              placeholder="เช่น เสื้อยืด Vintage สีดำ"
              maxLength={200}
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
            />
          </div>

          <div className="f2">
            <div className="fg">
              <label>แบรนด์</label>
              <input
                type="text"
                placeholder="Quiksilver, Billabong..."
                maxLength={100}
                value={form.brand}
                onChange={(e) => updateField("brand", e.target.value)}
              />
            </div>
            <div className="fg">
              <label>ไซซ์</label>
              <select value={form.size} onChange={(e) => updateField("size", e.target.value)}>
                <option value="">—</option>
                <option>XS</option>
                <option>S</option>
                <option>M</option>
                <option>L</option>
                <option>XL</option>
                <option>XXL</option>
                <option>Free size</option>
              </select>
            </div>
            <div className="fg">
              <label>ทุน (ราคาที่ซื้อมา ฿)</label>
              <input
                type="number"
                min="0"
                max="100000000"
                inputMode="decimal"
                placeholder="0"
                value={form.cost}
                onChange={(e) => updateField("cost", e.target.value)}
              />
            </div>
            <div className="fg">
              <label>
                ราคาขาย ฿ <span style={{ color: "var(--tx3)", fontWeight: 400 }}>(ถ้าขายแล้ว)</span>
              </label>
              <input
                type="number"
                min="0"
                max="100000000"
                inputMode="decimal"
                placeholder="0"
                value={form.sell}
                onChange={(e) => updateField("sell", e.target.value)}
              />
            </div>
            <div className="fg">
              <label>วันที่ซื้อมา</label>
              <input
                type="date"
                value={form.buyDate}
                onChange={(e) => updateField("buyDate", e.target.value)}
              />
            </div>
            <div className="fg">
              <label>วันที่ขาย</label>
              <input
                type="date"
                value={form.sellDate}
                onChange={(e) => updateField("sellDate", e.target.value)}
              />
            </div>
            <div className="fg">
              <label>ซื้อจาก</label>
              <input
                type="text"
                placeholder="ตลาดนัด, IG..."
                maxLength={100}
                value={form.source}
                onChange={(e) => updateField("source", e.target.value)}
              />
            </div>
            <div className="fg">
              <label>สี</label>
              <input
                type="text"
                placeholder="ดำ, ขาว..."
                maxLength={50}
                value={form.color}
                onChange={(e) => updateField("color", e.target.value)}
              />
            </div>
          </div>

          <div className="fg">
            <label>หมายเหตุ</label>
            <textarea
              placeholder="บันทึกเพิ่มเติม..."
              maxLength={2000}
              value={form.notes}
              onChange={(e) => updateField("notes", e.target.value)}
            />
          </div>

          <button className="savebtn" onClick={handleSave} disabled={saving}>
            <Icon name="check" size={18} />
            {saving ? "กำลังบันทึก…" : "บันทึก"}
          </button>
        </div>
      </div>
    </div>
  );
}
