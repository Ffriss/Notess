// components/report/MonthSummary.js
//
// สรุปตัวเลขของ "เดือนที่กำลังเลือกอยู่" เท่านั้น (ต่างจาก ReportSummary ที่รวมทุกเดือน)

import { thb } from "../../lib/helpers";

export default function MonthSummary({ monthSold, monthHave }) {
  const cost = monthSold.reduce((sum, x) => sum + (x.cost || 0), 0);
  const rev = monthSold.reduce((sum, x) => sum + (x.sell || 0), 0);
  const stockCost = monthHave.reduce((sum, x) => sum + (x.cost || 0), 0);

  return (
    <div className="month-summary">
      <div className="msc">
        <div className="msv">{monthSold.length}</div>
        <div className="msl">ขายแล้ว (ตัว)</div>
      </div>
      <div className="msc">
        <div className="msv">{monthHave.length}</div>
        <div className="msl">มีอยู่ (ตัว)</div>
      </div>
      <div className="msc r">
        <div className="msv">{thb(cost)}</div>
        <div className="msl">ทุนขาย (จ่ายไปแล้ว)</div>
      </div>
      <div className="msc" style={{ background: "var(--a-bg)" }}>
        <div className="msv" style={{ color: "var(--a)" }}>
          {thb(stockCost)}
        </div>
        <div className="msl">ทุนค้างสต็อก</div>
      </div>
      <div className="msc g" style={{ gridColumn: "1/-1" }}>
        <div className="msv">{thb(rev - cost)}</div>
        <div className="msl">กำไรสุทธิ (จากรายการที่ขายแล้ว)</div>
      </div>
    </div>
  );
}
