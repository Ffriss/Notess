// components/report/BarChart.js
//
// กราฟแท่งแสดง กำไร/ทุน รายเดือน (ย้อนหลังสูงสุด 10 เดือน)
// วาดด้วย <div> ธรรมดา + CSS width% ไม่ได้ใช้ library กราฟ เพื่อให้โค้ดเข้าใจง่าย

import { thb, mkLabel } from "../../lib/helpers";

export default function BarChart({ byMonthSold, selectedMonth, onSelectMonth }) {
  const months = Object.keys(byMonthSold).sort().reverse();

  if (months.length === 0) return null;

  // หาค่าสูงสุด (ทั้งกำไรและทุน) เพื่อใช้คำนวณความยาวแท่งเป็น %
  const maxValue = Math.max(
    ...months.map((mk) =>
      Math.max(byMonthSold[mk].rev - byMonthSold[mk].cost, byMonthSold[mk].cost)
    ),
    1
  );

  // แสดงย้อนหลังแค่ 10 เดือนล่าสุด และเรียงจากเก่าไปใหม่ในกราฟ
  const monthsToShow = months.slice(0, 10).reverse();

  return (
    <div className="chart-sect">
      <div className="ct">กำไร / ทุน รายเดือน (ภาพรวม)</div>
      <div className="legend">
        <div className="li">
          <div className="ld" style={{ background: "var(--g)" }}></div>
          กำไร
        </div>
        <div className="li">
          <div
            className="ld"
            style={{ background: "var(--b-bg)", border: "1px solid var(--bd)" }}
          ></div>
          ทุน
        </div>
      </div>

      <div className="bar-chart">
        {monthsToShow.map((mk) => {
          const d = byMonthSold[mk];
          const profit = d.rev - d.cost;
          const profitWidth = Math.max(Math.round((profit / maxValue) * 100), 2);
          const costWidth = Math.max(Math.round((d.cost / maxValue) * 100), 2);
          const isActive = selectedMonth === mk;

          return (
            <div
              key={mk}
              className="br"
              onClick={() => onSelectMonth(mk)}
              style={{ cursor: "pointer", opacity: isActive ? 1 : 0.75 }}
            >
              <div className="bm">{mkLabel(mk).replace(" ", "\n")}</div>
              <div className="btrack">
                <div
                  className="bbar profit"
                  style={{
                    width: profitWidth + "%",
                    boxShadow: isActive ? "0 0 0 2px var(--g)" : "none",
                  }}
                ></div>
                <div
                  className="bbar cost"
                  style={{
                    width: costWidth + "%",
                    boxShadow: isActive ? "0 0 0 2px var(--b)" : "none",
                  }}
                ></div>
              </div>
              <div
                className="bval"
                style={{ color: profit >= 0 ? "var(--g)" : "var(--r)" }}
              >
                {thb(profit)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
