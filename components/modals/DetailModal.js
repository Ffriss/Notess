// components/modals/DetailModal.js
//
// หน้าต่างแสดงรายละเอียดของเสื้อ 1 ตัว มีปุ่มแก้ไข / ลบ / สลับสถานะ

"use client";

import { thb, fmtDate } from "../../lib/helpers";
import { safeImg } from "../../lib/useShirts";
import Icon from "../Icon";

export default function DetailModal({ isOpen, item, onClose, onEdit, onDelete, onToggleStatus }) {
  if (!isOpen || !item) return null;

  const isSold = item.status === "ขายไปแล้ว";
  const profit = (item.sell || 0) - (item.cost || 0);

  const rows = [
    ["แบรนด์", item.brand],
    ["ไซซ์", item.size],
    ["สี", item.color],
    ["ซื้อจาก", item.source],
    ["วันที่ซื้อมา", fmtDate(item.buyDate)],
    ["วันที่ขาย", isSold ? fmtDate(item.sellDate) : null],
  ].filter(([, value]) => value);

  function handleBackdropClick(e) {
    if (e.target === e.currentTarget) onClose();
  }

  function handleDelete() {
    if (confirm("ลบรายการนี้? ลบแล้วกู้คืนไม่ได้")) {
      onDelete(item.id);
      onClose();
    }
  }

  return (
    <div className="ov open" onClick={handleBackdropClick}>
      <div className="sheet">
        <div className="hdl"></div>
        <div className="shh">
          <span className="sht">รายละเอียด</span>
          <button className="icon-btn" onClick={onClose} aria-label="ปิด">
            <Icon name="x" size={18} />
          </button>
        </div>

        <div className="dimg">
          {safeImg(item.img) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={safeImg(item.img)} alt={item.name} />
          ) : (
            <Icon name="shirt" size={64} strokeWidth={1.25} />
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

        <div className="dbody">
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8, marginBottom: 4 }}>
            <div className="dname">{item.name || "ไม่มีชื่อ"}</div>
            <span className={"status-pill " + (isSold ? "sold" : "have")}>{item.status}</span>
          </div>

          <div className="dmrow">
            <div className="dmb">
              <div className="dml">ทุน</div>
              <div className="dmv num">{thb(item.cost)}</div>
            </div>
            <div className="dmb">
              <div className="dml">ราคาขาย</div>
              <div className="dmv num">{isSold ? thb(item.sell) : "-"}</div>
            </div>
            <div className="dmb">
              <div className="dml">กำไร</div>
              <div className={"dmv num" + (isSold ? (profit >= 0 ? " g" : " r") : "")}>
                {isSold ? (profit >= 0 ? "+" : "") + thb(profit) : "-"}
              </div>
            </div>
          </div>

          <div className="itbl">
            {rows.map(([label, value]) => (
              <div className="ir" key={label}>
                <span className="ik">{label}</span>
                <span className="iv">{value}</span>
              </div>
            ))}
          </div>

          {item.notes && <div className="dnotes">{item.notes}</div>}

          <div className="dacts">
            <button className="dbtn" onClick={() => onEdit(item)}>
              <Icon name="pencil" size={16} />
              แก้ไข
            </button>
            <button className="dbtn del" onClick={handleDelete}>
              <Icon name="trash" size={16} />
              ลบ
            </button>
            <button
              className={"dbtn tog" + (item.status === "มีอยู่" ? " ts" : "")}
              onClick={() => onToggleStatus(item.id)}
            >
              <Icon name="repeat" size={16} />
              {item.status === "มีอยู่" ? 'เปลี่ยนเป็น "ขายไปแล้ว"' : 'เปลี่ยนเป็น "มีอยู่"'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
