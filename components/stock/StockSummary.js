// components/stock/StockSummary.js
//
// การ์ดสรุปตัวเลข 4 ใบด้านบนของหน้า "สต็อก"
// รับ items (รายการเสื้อทั้งหมด) มาแล้วคำนวณผลรวมเอง

import { thb } from "../../lib/helpers";

export default function StockSummary({ items }) {
  const totalCost = items.reduce((sum, x) => sum + (x.cost || 0), 0);
  const soldItems = items.filter((x) => x.status === "ขายไปแล้ว");
  const totalProfit = soldItems.reduce(
    (sum, x) => sum + ((x.sell || 0) - (x.cost || 0)),
    0
  );
  const haveCount = items.filter((x) => x.status === "มีอยู่").length;

  return (
    <div className="sum-grid">
      <div className="sc b">
        <div className="sv">{items.length}</div>
        <div className="sl">ทั้งหมด (ตัว)</div>
      </div>
      <div className="sc">
        <div className="sv">{thb(totalCost)}</div>
        <div className="sl">ทุนรวม</div>
      </div>
      <div className="sc g">
        <div className="sv">{thb(totalProfit)}</div>
        <div className="sl">กำไรรวม</div>
      </div>
      <div className="sc">
        <div className="sv">{haveCount}</div>
        <div className="sl">ยังอยู่ในมือ</div>
      </div>
    </div>
  );
}
