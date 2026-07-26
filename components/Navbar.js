// components/Navbar.js
//
// แถบด้านบนสุดของแอป: โลโก้ + ปุ่มสลับหน้า (สต็อก / รายงาน) + ปุ่มเพิ่มเสื้อ
//
// component นี้ "ไม่เก็บ state เอง" — มันรับค่ามาจาก parent (props) แล้วเรียก
// ฟังก์ชันที่ parent ส่งมาให้ เวลามีการคลิก แบบนี้เรียกว่า "presentational component"
// ทำให้เข้าใจง่าย เพราะแค่ดู props ก็รู้แล้วว่ามันทำอะไรได้บ้าง

export default function Navbar({ page, onChangePage, onOpenAdd }) {
  return (
    <div className="nav">
      <div className="brand">
        THRIFT LEDGER
        <small>บันทึกเสื้อมือสอง</small>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <div className="nav-tabs">
          <button
            className={"ntab" + (page === "stock" ? " on" : "")}
            onClick={() => onChangePage("stock")}
          >
            สต็อก
          </button>
          <button
            className={"ntab" + (page === "report" ? " on" : "")}
            onClick={() => onChangePage("report")}
          >
            รายงาน
          </button>
        </div>
        <button className="add-btn" onClick={onOpenAdd}>
          + เพิ่ม
        </button>
      </div>
    </div>
  );
}
