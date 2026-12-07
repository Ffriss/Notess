// components/report/CalcItem.js
//
// แถวเดียวในเครื่องคำนวณกำไร กดที่แถวเพื่อเลือก/ยกเลิกเลือก

import { thb, fmtDate } from "../../lib/helpers";
import { safeImg } from "../../lib/useShirts";
import Icon from "../Icon";

export default function CalcItem({ item, isSold, isSelected, onToggle }) {
  const profit = (item.sell || 0) - (item.cost || 0);
  const img = safeImg(item.img);
  const subDate = isSold
    ? `ขาย ${fmtDate(item.sellDate) || "-"}`
    : `ซื้อ ${fmtDate(item.buyDate) || "-"}`;

  return (
    <button
      className={"calc-item" + (isSelected ? " sel" : "")}
      aria-pressed={isSelected}
      onClick={() => onToggle(item.id)}
    >
      <span className="calc-chk">{isSelected && <Icon name="check" size={14} strokeWidth={3} />}</span>

      <span className="ci-thumb">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt="" loading="lazy" />
        ) : (
          <Icon name="shirt" size={18} strokeWidth={1.5} />
        )}
      </span>

      <span className="ci-info">
        <span className="ci-name" style={{ display: "block" }}>{item.name || "ไม่มีชื่อ"}</span>
        <span className="ci-sub">
          {[item.brand, item.size].filter(Boolean).join(" · ") || "ไม่ระบุแบรนด์"} · {subDate}
        </span>
      </span>

      <span className="ci-money">
        {isSold ? (
          <>
            <span className={"ci-profit " + (profit >= 0 ? "g" : "r")} style={{ display: "block" }}>
              {profit >= 0 ? "+" : ""}
              {thb(profit)}
            </span>
            <span className="ci-cost">ทุน {thb(item.cost)}</span>
          </>
        ) : (
          <span className="ci-profit">ทุน {thb(item.cost)}</span>
        )}
      </span>
    </button>
  );
}
