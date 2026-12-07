// components/report/BarChart.js
//
// กราฟแท่งแนวนอนแสดงกำไรรายเดือน (ย้อนหลังสูงสุด 12 เดือน ใหม่สุดอยู่บน)
// วาดด้วย <div> + CSS width% ไม่ได้ใช้ library กราฟ
// เดือนที่เลือกอยู่จะเป็นสีน้ำเงินเข้ม แตะแท่งเพื่อเลือกเดือนนั้น

import { thb, mkLabel } from "../../lib/helpers";

export default function BarChart({ byMonthSold, selectedMonth, onSelectMonth }) {
  const months = Object.keys(byMonthSold).sort().reverse().slice(0, 12);
  if (months.length === 0) return null;

  const profits = months.map((mk) => byMonthSold[mk].rev - byMonthSold[mk].cost);
  const maxAbs = Math.max(...profits.map((p) => Math.abs(p)), 1);

  return (
    <section className="card chart-sect">
      <h2 className="section-title">กำไรรายเดือน</h2>
      <div className="bar-chart">
        {months.map((mk, i) => {
          const profit = profits[i];
          const width = Math.max(Math.round((Math.abs(profit) / maxAbs) * 100), 2);
          const isActive = selectedMonth === mk;
          return (
            <button
              key={mk}
              className={"br" + (isActive ? " on" : "")}
              aria-pressed={isActive}
              onClick={() => onSelectMonth(isActive ? "all" : mk)}
            >
              <span className="bm">{mkLabel(mk)}</span>
              <span className="btrack">
                <span
                  className={"bbar" + (profit < 0 ? " neg" : "")}
                  style={{ width: width + "%", display: "block" }}
                ></span>
              </span>
              <span className={"bval num" + (profit < 0 ? " neg" : "")}>{thb(profit)}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
