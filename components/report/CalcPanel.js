// components/report/CalcPanel.js
//
// เครื่องคำนวณกำไรจากรายการที่ติ๊กเลือก (พับเก็บไว้ แตะเพื่อเปิด)
// มี 2 แท็บ: "ขายแล้ว" (คิดกำไรได้จริง) กับ "มีอยู่" (ดูแค่ทุนที่ค้างอยู่ในสต็อก)

"use client";

import { useState } from "react";
import { thb } from "../../lib/helpers";
import Icon from "../Icon";
import CalcItem from "./CalcItem";

export default function CalcPanel({
  monthSold,
  monthHave,
  calcTab,
  onSwitchTab,
  selected,
  onToggleSelect,
  onSelectAll,
  onClearSelect,
}) {
  const [open, setOpen] = useState(false);
  const isSold = calcTab === "sold";
  const list = isSold ? monthSold : monthHave;

  // คำนวณผลรวมของรายการที่ถูกติ๊กเลือกไว้เท่านั้น
  const selectedItems = list.filter((x) => selected.has(x.id));
  const selectedCost = selectedItems.reduce((sum, x) => sum + (x.cost || 0), 0);
  const selectedRev = selectedItems.reduce((sum, x) => sum + (x.sell || 0), 0);
  const allSelected = list.length > 0 && list.every((x) => selected.has(x.id));

  return (
    <section className={"card calc-panel" + (open ? " open" : "")}>
      <button className="calc-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span className="calc-ic">
          <Icon name="calculator" size={18} />
        </span>
        <span>
          <span className="calc-title" style={{ display: "block" }}>คำนวณกำไรที่เลือก</span>
          <span className="calc-sub">
            {selectedItems.length > 0
              ? `เลือกอยู่ ${selectedItems.length} ตัว`
              : "ติ๊กเลือกบางตัวเพื่อดูยอดรวม"}
          </span>
        </span>
        <span className="calc-chev">
          <Icon name="chevronDown" size={18} />
        </span>
      </button>

      {open && (
        <div className="calc-body">
          <div className="calc-tools">
            <div className="seg" role="tablist">
              <button
                role="tab"
                aria-selected={isSold}
                className={isSold ? "on" : ""}
                onClick={() => onSwitchTab("sold")}
              >
                ขายแล้ว ({monthSold.length})
              </button>
              <button
                role="tab"
                aria-selected={!isSold}
                className={!isSold ? "on" : ""}
                onClick={() => onSwitchTab("have")}
              >
                มีอยู่ ({monthHave.length})
              </button>
            </div>
            <button className="link-btn" onClick={() => onSelectAll(list)}>
              {allSelected ? "ยกเลิกทั้งหมด" : "เลือกทั้งหมด"}
            </button>
            {selectedItems.length > 0 && (
              <button className="link-btn" onClick={onClearSelect}>
                ล้าง
              </button>
            )}
          </div>

          <div className="calc-result-row">
            <div className="cr">
              <div className="cr-v num">{thb(selectedCost)}</div>
              <div className="cr-l">{isSold ? "ทุน" : "ทุนค้างสต็อก"}</div>
            </div>
            <div className={"cr" + (isSold ? "" : " muted")}>
              <div className="cr-v num">{isSold ? thb(selectedRev) : "-"}</div>
              <div className="cr-l">รายรับ</div>
            </div>
            <div className={"cr g" + (isSold ? "" : " muted")}>
              <div className="cr-v num">{isSold ? thb(selectedRev - selectedCost) : "-"}</div>
              <div className="cr-l">กำไร</div>
            </div>
          </div>

          <div className="calc-items-scroll">
            {list.length === 0 ? (
              <div className="calc-empty">
                {isSold ? "ไม่มีรายการที่ขายแล้วในช่วงนี้" : "ไม่มีรายการที่ยังมีอยู่ในช่วงนี้"}
              </div>
            ) : (
              list.map((item) => (
                <CalcItem
                  key={item.id}
                  item={item}
                  isSold={isSold}
                  isSelected={selected.has(item.id)}
                  onToggle={onToggleSelect}
                />
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}
