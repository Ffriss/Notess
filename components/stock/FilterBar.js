// components/stock/FilterBar.js
//
// ส่วนกรองรายการเหนือตารางรูป:
// 1. ปุ่มแตะเลือกสถานะ (ทั้งหมด / มีอยู่ / ขายแล้ว) พร้อมจำนวน
// 2. ปุ่ม "กรอง" เปิด/ปิดแผงเลือกแบรนด์และการเรียงลำดับ
// 3. ช่องค้นหา (จอคอมอยู่แถวเดียวกับปุ่ม, มือถืออยู่แถวถัดไป)
//
// ไม่เก็บ state ของตัวกรองเอง (อยู่ที่ StockPage) ยกเว้นแค่ว่าแผงกรองเปิดอยู่ไหม

"use client";

import { useState } from "react";
import Icon from "../Icon";

const STATUS_CHIPS = [
  ["", "ทั้งหมด"],
  ["มีอยู่", "มีอยู่"],
  ["ขายไปแล้ว", "ขายแล้ว"],
];

export default function FilterBar({
  query,
  onQueryChange,
  status,
  onStatusChange,
  counts,
  brand,
  onBrandChange,
  brandOptions,
  sort,
  onSortChange,
}) {
  const [panelOpen, setPanelOpen] = useState(false);
  const extraActive = brand !== "" || sort !== "newest";

  return (
    <>
      <div className="filter-row">
      <div className="chips">
        {STATUS_CHIPS.map(([value, label]) => (
          <button
            key={label}
            className={"chip" + (status === value ? " on" : "")}
            aria-pressed={status === value}
            onClick={() => onStatusChange(value)}
          >
            {label}
            <span className="count">{counts[value] ?? 0}</span>
          </button>
        ))}
        <button
          className={"chip" + (panelOpen || extraActive ? " on" : "")}
          aria-expanded={panelOpen}
          onClick={() => setPanelOpen((v) => !v)}
        >
          <Icon name="filter" size={15} />
          กรอง
        </button>
      </div>

      <div className="search">
        <Icon name="search" size={17} />
        <input
          type="search"
          placeholder="ค้นหา ชื่อ แบรนด์ สี"
          aria-label="ค้นหา"
          maxLength={100}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
      </div>
      </div>

      {panelOpen && (
        <div className="filter-panel">
          <select
            className="fsel"
            aria-label="กรองแบรนด์"
            value={brand}
            onChange={(e) => onBrandChange(e.target.value)}
          >
            <option value="">ทุกแบรนด์</option>
            {brandOptions.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          <select
            className="fsel"
            aria-label="เรียงลำดับ"
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
          >
            <option value="newest">ใหม่สุด</option>
            <option value="oldest">เก่าสุด</option>
            <option value="pd">กำไรมากสุด</option>
            <option value="ca">ทุนน้อยสุด</option>
          </select>
        </div>
      )}
    </>
  );
}
