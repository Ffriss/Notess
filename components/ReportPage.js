// components/ReportPage.js
//
// หน้า "รายงาน" ทั้งหน้า ประกอบด้วย:
// 1. ReportSummary - สรุปยอดรวมทุกช่วงเวลา
// 2. MonthPicker    - เลือกดูเฉพาะเดือน
// 3. MonthSummary   - สรุปยอดของเดือนที่เลือก
// 4. CalcPanel       - เครื่องคำนวณกำไรจากรายการที่ติ๊กเลือก
// 5. BarChart        - กราฟแท่งรายเดือน
//
// component นี้เก็บ state 3 อย่าง: เดือนที่เลือก, แท็บของ CalcPanel, และ
// รายการที่ถูกติ๊กเลือกอยู่ (selected)

"use client";

import { useState, useMemo } from "react";
import { getMonthLists } from "../lib/reportUtils";
import ReportSummary from "./report/ReportSummary";
import MonthPicker from "./report/MonthPicker";
import MonthSummary from "./report/MonthSummary";
import CalcPanel from "./report/CalcPanel";
import BarChart from "./report/BarChart";

export default function ReportPage({ items }) {
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [calcTab, setCalcTab] = useState("sold");
  const [selected, setSelected] = useState(new Set());

  const { sold, byMonthSold, monthSold, monthHave } = useMemo(
    () => getMonthLists(items, selectedMonth),
    [items, selectedMonth]
  );

  const months = useMemo(
    () => Object.keys(byMonthSold).sort().reverse(),
    [byMonthSold]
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
    <div className="page on">
      <ReportSummary sold={sold} />

      <MonthPicker
        months={months}
        selectedMonth={selectedMonth}
        onSelectMonth={handleSelectMonth}
      />

      <MonthSummary monthSold={monthSold} monthHave={monthHave} />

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

      <BarChart
        byMonthSold={byMonthSold}
        selectedMonth={selectedMonth}
        onSelectMonth={handleSelectMonth}
      />
    </div>
  );
}
