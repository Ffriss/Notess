// components/report/MonthPicker.js
//
// แถบปุ่มเลือกเดือน (pill) ด้านบนของหน้ารายงาน กด "ทั้งหมด" หรือเลือกเดือนใดเดือนหนึ่ง

import { mkLabel } from "../../lib/helpers";

export default function MonthPicker({ months, selectedMonth, onSelectMonth }) {
  return (
    <div className="month-picker-wrap">
      <div className="mp-head">
        <span>เลือกเดือน</span>
        <span className="calc-info">
          {selectedMonth === "all" ? "ทั้งหมด" : mkLabel(selectedMonth)}
        </span>
      </div>
      <div className="month-pills-scroll">
        <button
          className={"mpill-btn all" + (selectedMonth === "all" ? " on" : "")}
          onClick={() => onSelectMonth("all")}
        >
          ทั้งหมด
        </button>
        {months.map((mk) => (
          <button
            key={mk}
            className={"mpill-btn" + (selectedMonth === mk ? " on" : "")}
            onClick={() => onSelectMonth(mk)}
          >
            {mkLabel(mk)}
          </button>
        ))}
      </div>
    </div>
  );
}
