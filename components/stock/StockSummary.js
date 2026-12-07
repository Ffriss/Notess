// components/stock/StockSummary.js
//
// ตัวเลขสรุปด้านบนของหน้า "สต็อก": กำไรรวม / ยังอยู่ในมือ / ขายแล้ว / ทุนค้าง
// - มือถือ: การ์ดเดียว กำไรรวมตัวใหญ่ด้านบน อีก 3 ตัวเรียงแถวล่าง
// - จอคอม:  แยกเป็น 4 ช่องเรียงแถวเดียว (จัดด้วย CSS ใน globals.css)
// กำไรเป็นสีเขียว, ขาดทุนเป็นสีแดง, ศูนย์เป็นสีปกติ

import { thb } from "../../lib/helpers";
import Icon from "../Icon";

export default function StockSummary({ items }) {
  const soldItems = items.filter((x) => x.status === "ขายไปแล้ว");
  const haveItems = items.filter((x) => x.status === "มีอยู่");
  const totalProfit = soldItems.reduce((sum, x) => sum + ((x.sell || 0) - (x.cost || 0)), 0);
  const stockCost = haveItems.reduce((sum, x) => sum + (x.cost || 0), 0);
  const tone = totalProfit > 0 ? " pos" : totalProfit < 0 ? " neg" : "";

  return (
    <section className="summary" aria-label="สรุปภาพรวม">
      <div className="sum-item sum-profit">
        <div className="k">กำไรรวม</div>
        <div className={"v num" + tone}>{thb(totalProfit)}</div>
      </div>
      <div className="sum-item">
        <div className="k">
          <Icon name="shirt" size={14} />
          ยังอยู่ในมือ
        </div>
        <div className="v num">{haveItems.length} ตัว</div>
      </div>
      <div className="sum-item">
        <div className="k">
          <Icon name="check" size={14} />
          ขายแล้ว
        </div>
        <div className="v num">{soldItems.length} ตัว</div>
      </div>
      <div className="sum-item">
        <div className="k">
          <Icon name="wallet" size={14} />
          ทุนค้าง
        </div>
        <div className="v num">{thb(stockCost)}</div>
      </div>
    </section>
  );
}
