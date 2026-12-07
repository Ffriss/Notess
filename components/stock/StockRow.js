// components/stock/StockRow.js
//
// การ์ดเสื้อ 1 ตัวในตารางรูป: รูป + ป้ายแขวนราคา + ชื่อ + แบรนด์/ไซซ์
// - ยังไม่ขาย: ป้ายสีส้มแสดงราคาทุน
// - ขายแล้ว:   ป้ายสีเขียวแสดงกำไร (แดงถ้าขาดทุน) และรูป/ชื่อจางลง
// เมื่อกดการ์ด จะเรียก onClick (parent จะเปิดหน้าต่างรายละเอียด)

import { thb } from "../../lib/helpers";
import { safeImg } from "../../lib/useShirts";
import Icon from "../Icon";

export default function StockRow({ item, onClick }) {
  const profit = (item.sell || 0) - (item.cost || 0);
  const isSold = item.status === "ขายไปแล้ว";
  const img = safeImg(item.img);
  const sub = [item.brand, item.size].filter(Boolean).join(" · ");

  return (
    <button className={"tile" + (isSold ? " sold" : "")} onClick={onClick}>
      <div className="tile-img">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt="" loading="lazy" />
        ) : (
          <Icon name="shirt" size={40} strokeWidth={1.5} />
        )}
        {isSold ? (
          <span className={"ptag " + (profit >= 0 ? "sold" : "loss")}>
            {profit >= 0 ? "+" : ""}
            {thb(profit)}
          </span>
        ) : (
          <span className="ptag">{thb(item.cost)}</span>
        )}
      </div>
      <div className="tile-body">
        <div className="tile-name">{item.name || "ไม่มีชื่อ"}</div>
        <div className="tile-sub">
          {[sub, isSold ? "ขายแล้ว" : ""].filter(Boolean).join(" · ") || "ไม่ระบุแบรนด์"}
        </div>
      </div>
    </button>
  );
}
