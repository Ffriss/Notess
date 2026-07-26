// components/report/ReportSummary.js
//
// การ์ดสรุปยอดรวม "ทุกช่วงเวลา" (ไม่สนเดือนที่เลือก) ด้านบนของหน้ารายงาน

import { thb } from "../../lib/helpers";

export default function ReportSummary({ sold }) {
  const rev = sold.reduce((sum, x) => sum + (x.sell || 0), 0);
  const cost = sold.reduce((sum, x) => sum + (x.cost || 0), 0);

  return (
    <div className="sum-grid">
      <div className="sc">
        <div className="sv">{sold.length}</div>
        <div className="sl">ขายแล้ว (ตัว)</div>
      </div>
      <div className="sc">
        <div className="sv">{thb(rev)}</div>
        <div className="sl">รายรับรวม</div>
      </div>
      <div className="sc r">
        <div className="sv">{thb(cost)}</div>
        <div className="sl">ทุนรวม</div>
      </div>
      <div className="sc g">
        <div className="sv">{thb(rev - cost)}</div>
        <div className="sl">กำไรสุทธิ</div>
      </div>
    </div>
  );
}
