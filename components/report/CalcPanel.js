// components/report/CalcPanel.js
//
// กล่อง "คำนวณกำไรที่เลือก" ให้ผู้ใช้ติ๊กเลือกเสื้อบางตัว แล้วดูผลรวมทุน/รายรับ/กำไร
// มี 2 แท็บ: "ขายแล้ว" (คิดกำไรได้จริง) กับ "มีอยู่" (ดูแค่ทุนที่ค้างอยู่ในสต็อก)

import { thb } from "../../lib/helpers";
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
  const isSold = calcTab === "sold";
  const list = isSold ? monthSold : monthHave;

  // คำนวณผลรวมของรายการที่ถูกติ๊กเลือกไว้เท่านั้น
  const selectedItems = list.filter((x) => selected.has(x.id));
  const selectedCost = selectedItems.reduce((sum, x) => sum + (x.cost || 0), 0);
  const selectedRev = selectedItems.reduce((sum, x) => sum + (x.sell || 0), 0);

  return (
    <div className="calc-panel">
      <div className="calc-head">
        <span>🧮 คำนวณกำไรที่เลือก</span>
        <div className="calc-head-right">
          <button className="sel-all-btn" onClick={() => onSelectAll(list)}>
            เลือกทั้งหมด
          </button>
          <button className="clear-sel-btn" onClick={onClearSelect}>
            ล้าง
          </button>
        </div>
      </div>

      <div className="calc-body">
        <div className="calc-result-row">
          <div className={"cr" + (isSold ? " r" : "")}>
            <div className="cr-v" style={{ color: isSold ? "var(--r)" : "var(--a)" }}>
              {thb(selectedCost)}
            </div>
            <div className="cr-l">{isSold ? "ทุนที่เลือก" : "ทุนค้างสต็อก"}</div>
          </div>
          <div className="cr" style={{ opacity: isSold ? 1 : 0.4 }}>
            <div className="cr-v">{isSold ? thb(selectedRev) : "—"}</div>
            <div className="cr-l">{isSold ? "รายรับที่เลือก" : "—"}</div>
          </div>
          <div className="cr g" style={{ opacity: isSold ? 1 : 0.4 }}>
            <div className="cr-v">{isSold ? thb(selectedRev - selectedCost) : "—"}</div>
            <div className="cr-l">{isSold ? "กำไรที่เลือก" : "—"}</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
          <button
            className={"calc-tab" + (calcTab === "sold" ? " on" : "")}
            onClick={() => onSwitchTab("sold")}
          >
            🏷️ ขายแล้ว ({monthSold.length})
          </button>
          <button
            className={"calc-tab" + (calcTab === "have" ? " on" : "")}
            onClick={() => onSwitchTab("have")}
          >
            📦 มีอยู่ ({monthHave.length})
          </button>
        </div>

        <div className="calc-items-scroll">
          {list.length === 0 ? (
            <div style={{ textAlign: "center", padding: 20, color: "var(--tx3)", fontSize: 13 }}>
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
    </div>
  );
}
