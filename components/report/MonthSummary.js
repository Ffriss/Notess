// components/report/MonthSummary.js
//
// สรุปตัวเลขของช่วงที่เลือก ("ทุกเดือน" หรือเดือนเดียว)
// แถวบน: ขายแล้ว / รายรับ / ทุนที่ขายไป / ทุนค้างสต็อก
// แถวล่าง: กำไร (พื้นเขียว หรือแดงถ้าขาดทุน)

import { thb } from "../../lib/helpers";

export default function MonthSummary({ monthSold, monthHave, isAll }) {
  const cost = monthSold.reduce((sum, x) => sum + (x.cost || 0), 0);
  const rev = monthSold.reduce((sum, x) => sum + (x.sell || 0), 0);
  const stockCost = monthHave.reduce((sum, x) => sum + (x.cost || 0), 0);
  const profit = rev - cost;

  return (
    <div className="stat-grid">
      <div className="card stat">
        <div className="k">ขายแล้ว</div>
        <div className="v num">{monthSold.length} ตัว</div>
      </div>
      <div className="card stat">
        <div className="k">รายรับ</div>
        <div className="v num">{thb(rev)}</div>
      </div>
      <div className="card stat">
        <div className="k">ทุนที่ขายไป</div>
        <div className="v num">{thb(cost)}</div>
      </div>
      <div className="card stat">
        <div className="k">ทุนค้างสต็อก</div>
        <div className="v num">{thb(stockCost)}</div>
      </div>
      <div className={"card stat profit" + (profit < 0 ? " neg" : "")}>
        <div className="k">{isAll ? "กำไรทั้งหมด" : "กำไรเดือนนี้"}</div>
        <div className="v num">
          {profit > 0 ? "+" : ""}
          {thb(profit)}
        </div>
      </div>
    </div>
  );
}
