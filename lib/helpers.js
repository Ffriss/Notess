// lib/helpers.js
//
// รวมฟังก์ชันเล็กๆ ที่ใช้บ่อยหลายที่ในแอป (แปลงตัวเลขเป็นเงินบาท, แปลงวันที่ ฯลฯ)
// แยกออกมาไว้ที่เดียว จะได้ไม่ต้องเขียนซ้ำในแต่ละ component

// แปลงตัวเลขเป็นข้อความแบบ "฿1,234" (ติดลบเป็น "-฿30" ไม่ใช่ "฿-30")
export function thb(n) {
  const v = Math.round(n || 0);
  return (v < 0 ? "-" : "") + "฿" + Math.abs(v).toLocaleString("en-US");
}

// แปลงวันที่ (YYYY-MM-DD) ให้เป็นภาษาไทยอ่านง่าย เช่น "12 ก.ค. 2569"
export function fmtDate(d) {
  if (!d) return null;
  try {
    return new Date(d + "T00:00").toLocaleDateString("th-TH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch (e) {
    return d;
  }
}

// ตัดวันที่ YYYY-MM-DD ให้เหลือแค่ "YYYY-MM" ใช้เป็น key ของแต่ละเดือน
export function mkKey(d) {
  return d ? d.slice(0, 7) : null;
}

// แปลง key เดือน "2026-07" ให้เป็นข้อความไทย เช่น "ก.ค. 2569"
export function mkLabel(mk) {
  if (!mk) return "";
  const [y, m] = mk.split("-");
  const monthNames = [
    "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
    "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
  ];
  return monthNames[parseInt(m, 10) - 1] + " " + (parseInt(y, 10) + 543);
}

// หา key เดือนของแต่ละรายการ (ใช้วันขายก่อน ถ้าไม่มีใช้วันซื้อ ถ้าไม่มีอีกใช้เวลาที่บันทึก)
export function itemMonthKey(x) {
  return mkKey(x.sellDate) || mkKey(x.buyDate) || new Date(x.ts).toISOString().slice(0, 7);
}
