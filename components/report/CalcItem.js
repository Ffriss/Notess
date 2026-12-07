// components/report/CalcItem.js
//
// แถวเดียวในเครื่องคำนวณกำไร (Calc Panel) กดที่แถวเพื่อเลือก/ยกเลิกเลือก

import { thb, fmtDate } from "../../lib/helpers";
import { safeImg } from "../../lib/useShirts";

export default function CalcItem({ item, isSold, isSelected, onToggle }) {
  const profit = (item.sell || 0) - (item.cost || 0);
  const subDate = isSold
    ? `ขาย ${fmtDate(item.sellDate) || "—"}`
    : `ซื้อ ${fmtDate(item.buyDate) || "—"}`;

  return (
    <div
      className={"calc-item" + (isSelected ? " sel" : "")}
      onClick={() => onToggle(item.id)}
    >
      <div className="calc-chk" aria-hidden="true"></div>

      <div className="ci-thumb">
        {safeImg(item.img) && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={safeImg(item.img)} alt={item.name} />
        )}
      </div>

      <div className="ci-info">
        <div className="ci-name">{item.name || "ไม่มีชื่อ"}</div>
        <div className="ci-sub">
          {[item.brand, item.size].filter(Boolean).join(" · ") || "—"} · {subDate}
        </div>
      </div>

      <div className="ci-money">
        {isSold ? (
          <>
            <div className={"ci-profit " + (profit >= 0 ? "g" : "r")}>
              {profit >= 0 ? "+" : ""}
              {thb(profit)}
            </div>
            <div className="ci-cost">ทุน {thb(item.cost)}</div>
          </>
        ) : (
          <>
            <div className="ci-profit">
              ทุน {thb(item.cost)}
            </div>
            <div className="ci-cost">ซื้อ {fmtDate(item.buyDate) || "—"}</div>
          </>
        )}
      </div>
    </div>
  );
}
