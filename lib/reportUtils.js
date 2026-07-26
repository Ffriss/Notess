// lib/reportUtils.js
//
// ฟังก์ชันช่วยจัดกลุ่มรายการเสื้อตาม "เดือน" สำหรับใช้ในหน้ารายงาน
// แยกออกมาจาก component เพราะเป็น logic ล้วนๆ ไม่เกี่ยวกับการแสดงผล
// ทำให้ทดสอบและอ่านง่ายขึ้น

import { mkKey, itemMonthKey } from "./helpers";

// รับรายการเสื้อทั้งหมด แล้วแยกเป็นกลุ่มตามเดือน
// คืนค่า:
//   sold, have        = รายการที่ขายแล้ว/ยังมีอยู่ (ทั้งหมด ไม่กรองเดือน)
//   byMonthSold        = { "2026-07": {soldItems, rev, cost}, ... }
//   byMonthHave         = { "2026-07": [item, item, ...], ... }
//   monthSold, monthHave = รายการเฉพาะเดือนที่เลือก (selectedMonth)
export function getMonthLists(items, selectedMonth) {
  const sold = items.filter((x) => x.status === "ขายไปแล้ว");
  const have = items.filter((x) => x.status === "มีอยู่");

  const byMonthSold = {};
  sold.forEach((x) => {
    const mk = itemMonthKey(x);
    if (!byMonthSold[mk]) byMonthSold[mk] = { soldItems: [], rev: 0, cost: 0 };
    byMonthSold[mk].soldItems.push(x);
    byMonthSold[mk].rev += x.sell || 0;
    byMonthSold[mk].cost += x.cost || 0;
  });

  const byMonthHave = {};
  have.forEach((x) => {
    const mk = mkKey(x.buyDate) || new Date(x.ts).toISOString().slice(0, 7);
    if (!byMonthHave[mk]) byMonthHave[mk] = [];
    byMonthHave[mk].push(x);
  });

  const monthSold =
    selectedMonth === "all" ? sold : byMonthSold[selectedMonth]?.soldItems || [];
  const monthHave =
    selectedMonth === "all" ? have : byMonthHave[selectedMonth] || [];

  return { sold, have, byMonthSold, byMonthHave, monthSold, monthHave };
}
