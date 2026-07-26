// components/stock/StockRow.js
//
// แถวเดียวของรายการเสื้อในหน้าสต็อก แสดงรูป, ชื่อ, ทุน/กำไร, สถานะ
// เมื่อคลิกที่แถว จะเรียก onClick (parent จะเปิดหน้าต่างรายละเอียดให้)

import { thb } from "../../lib/helpers";

export default function StockRow({ item, onClick }) {
  const profit = (item.sell || 0) - (item.cost || 0);
  const isSold = item.status === "ขายไปแล้ว";

  return (
    <div className={"srow" + (isSold ? " sold" : "")} onClick={onClick}>
      <div className="sthumb">
        {item.img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.img} alt={item.name} />
        ) : (
          <div style={{ fontSize: 26, opacity: 0.25 }}>👕</div>
        )}
      </div>

      <div className="sbody">
        <div className="sname">{item.name || "ไม่มีชื่อ"}</div>
        <div className="ssub">
          {[item.brand, item.size, item.color].filter(Boolean).join(" · ") || "—"}
        </div>
        <div className="smoney">
          <div className="mi">
            <div className="ml">ทุน</div>
            <div className="mv">{thb(item.cost)}</div>
          </div>
          {isSold && (
            <div className="mi">
              <div className="ml">ขายได้</div>
              <div className="mv">{thb(item.sell)}</div>
            </div>
          )}
          {isSold && (
            <div className="mi">
              <div className="ml">กำไร</div>
              <div className={"mv " + (profit >= 0 ? "g" : "r")}>
                {profit >= 0 ? "+" : ""}
                {thb(profit)}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="sdot-wrap">
        <div className={"sdot" + (isSold ? " s" : "")}></div>
        <div className="sdotl">{isSold ? "ขายแล้ว" : "มีอยู่"}</div>
      </div>
    </div>
  );
}
