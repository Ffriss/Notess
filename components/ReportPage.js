// components/ReportPage.js
//
// หน้า "รายงาน" ทั้งหน้า ประกอบด้วย:
// 1. MonthPicker  - ปุ่มแตะเลือก "ทุกเดือน" หรือเดือนเดียว
// 2. MonthSummary - สรุปยอดของช่วงที่เลือก
// 3. BarChart     - กราฟกำไรรายเดือน
// 4. CalcPanel    - เครื่องคำนวณกำไรจากรายการที่ติ๊กเลือก (พับเก็บได้)
//
// component นี้เก็บ state 3 อย่าง: เดือนที่เลือก, แท็บของ CalcPanel, และ
// รายการที่ถูกติ๊กเลือกอยู่ (selected)

"use client";

import { useState, useMemo } from "react";
import { getMonthLists } from "../lib/reportUtils";
import MonthPicker from "./report/MonthPicker";
import MonthSummary from "./report/MonthSummary";
import CalcPanel from "./report/CalcPanel";
import BarChart from "./report/BarChart";

export default function ReportPage({ items }) {
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [calcTab, setCalcTab] = useState("sold");
  const [selected, setSelected] = useState(new Set());

  const { byMonthSold, byMonthHave, monthSold, monthHave } = useMemo(
    () => getMonthLists(items, selectedMonth),
    [items, selectedMonth]
  );

  // เดือนที่มีของขายแล้ว หรือมีของที่ซื้อเข้ามา (ยังไม่ขาย) อย่างใดอย่างหนึ่ง
  const months = useMemo(
    () =>
      Array.from(new Set([...Object.keys(byMonthSold), ...Object.keys(byMonthHave)]))
        .sort()
        .reverse(),
    [byMonthSold, byMonthHave]
  );

  function handleSelectMonth(mk) {
    setSelectedMonth(mk);
    setSelected(new Set()); // เปลี่ยนเดือนแล้วล้างของที่เคยติ๊กไว้
  }

  function handleSwitchTab(tab) {
    setCalcTab(tab);
    setSelected(new Set());
  }

  function handleToggleSelect(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleSelectAll(list) {
    setSelected((prev) => {
      const allIds = list.map((x) => x.id);
      const allSelected = allIds.every((id) => prev.has(id));
      const next = new Set(prev);
      if (allSelected) allIds.forEach((id) => next.delete(id));
      else allIds.forEach((id) => next.add(id));
      return next;
    });
  }

  function handleClearSelect() {
    setSelected(new Set());
  }

  return (
    <main className="page">
      <MonthPicker
        months={months}
        selectedMonth={selectedMonth}
        onSelectMonth={handleSelectMonth}
      />

      <MonthSummary monthSold={monthSold} monthHave={monthHave} isAll={selectedMonth === "all"} />

      <BarChart
        byMonthSold={byMonthSold}
        selectedMonth={selectedMonth}
        onSelectMonth={handleSelectMonth}
      />

      <CalcPanel
        monthSold={monthSold}
        monthHave={monthHave}
        calcTab={calcTab}
        onSwitchTab={handleSwitchTab}
        selected={selected}
        onToggleSelect={handleToggleSelect}
        onSelectAll={handleSelectAll}
        onClearSelect={handleClearSelect}
      />

    </main>
  );
}
