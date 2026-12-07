// components/StockPage.js
//
// หน้า "สต็อก" ทั้งหน้า ประกอบด้วย 3 ส่วน:
// 1. StockSummary   - การ์ดสรุปตัวเลข
// 2. FilterBar       - ปุ่มเลือกสถานะ, แผงกรองแบรนด์/เรียงลำดับ, ช่องค้นหา
// 3. StockList       - ตารางรูปเสื้อ
//
// component นี้เป็นคนเก็บ "state ของตัวกรอง" ไว้เอง (query, status, brand, sort)
// แล้วคำนวณรายการที่กรอง+เรียงแล้วส่งต่อให้ StockList แสดงผล

"use client";

import { useState, useMemo } from "react";
import StockSummary from "./stock/StockSummary";
import FilterBar from "./stock/FilterBar";
import StockList from "./stock/StockList";

export default function StockPage({ items, onSelectItem }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [brand, setBrand] = useState("");
  const [sort, setSort] = useState("newest");

  // ดึงรายชื่อแบรนด์ที่ไม่ซ้ำกันจากข้อมูลจริง เพื่อเอาไปทำ dropdown กรองแบรนด์
  // เช่น ถ้ามีเสื้อ Quiksilver และ Billabong อยู่ในสต็อก dropdown จะมี 2 ตัวเลือกนี้ให้เลือก
  const brandOptions = useMemo(() => {
    const set = new Set(items.map((x) => x.brand).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "th"));
  }, [items]);

  // จำนวนต่อสถานะ สำหรับแสดงบนปุ่มเลือกสถานะ
  const counts = useMemo(
    () => ({
      "": items.length,
      "มีอยู่": items.filter((x) => x.status === "มีอยู่").length,
      "ขายไปแล้ว": items.filter((x) => x.status === "ขายไปแล้ว").length,
    }),
    [items]
  );

  const isFiltered = query !== "" || status !== "" || brand !== "";

  // กรอง + เรียงลำดับรายการตามตัวกรองที่เลือกไว้
  const filteredItems = useMemo(() => {
    const q = query.toLowerCase();

    let list = items.filter((x) => {
      const searchText = [x.name, x.brand, x.color, x.source, x.notes]
        .join(" ")
        .toLowerCase();
      const matchQuery = !q || searchText.includes(q);
      const matchStatus = !status || x.status === status;
      const matchBrand = !brand || x.brand === brand;
      return matchQuery && matchStatus && matchBrand;
    });

    list = [...list].sort((a, b) => {
      if (sort === "newest") return b.ts - a.ts;
      if (sort === "oldest") return a.ts - b.ts;
      if (sort === "pd")
        return (b.sell || 0) - (b.cost || 0) - ((a.sell || 0) - (a.cost || 0));
      if (sort === "ca") return (a.cost || 0) - (b.cost || 0);
      return 0;
    });

    return list;
  }, [items, query, status, brand, sort]);

  return (
    <main className="page">
      <StockSummary items={items} />

      <FilterBar
        query={query}
        onQueryChange={setQuery}
        status={status}
        onStatusChange={setStatus}
        counts={counts}
        brand={brand}
        onBrandChange={setBrand}
        brandOptions={brandOptions}
        sort={sort}
        onSortChange={setSort}
      />

      <StockList items={filteredItems} onSelectItem={onSelectItem} isFiltered={isFiltered} />
    </main>
  );
}
