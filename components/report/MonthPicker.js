// components/report/MonthPicker.js
//
// แถบปุ่มแตะเลือกเดือนด้านบนของหน้ารายงาน: "ทุกเดือน" หรือเดือนใดเดือนหนึ่ง

import { mkLabel } from "../../lib/helpers";

export default function MonthPicker({ months, selectedMonth, onSelectMonth }) {
  return (
    <div className="chips" role="group" aria-label="เลือกเดือน">
      <button
        className={"chip" + (selectedMonth === "all" ? " on" : "")}
        aria-pressed={selectedMonth === "all"}
        onClick={() => onSelectMonth("all")}
      >
        ทุกเดือน
      </button>
      {months.map((mk) => (
        <button
          key={mk}
          className={"chip" + (selectedMonth === mk ? " on" : "")}
          aria-pressed={selectedMonth === mk}
          onClick={() => onSelectMonth(mk)}
        >
          {mkLabel(mk)}
        </button>
      ))}
    </div>
  );
}
