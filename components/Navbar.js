// components/Navbar.js
//
// แถบด้านบน: โลโก้ + สลับหน้า สต็อก/รายงาน + ปุ่มเพิ่ม + ออกจากระบบ
// - จอกว้าง (คอม): ทุกอย่างอยู่แถวเดียว ปุ่มเพิ่มอยู่บนแถบ
// - จอมือถือ: ตัวสลับหน้าอยู่แถวที่สอง และปุ่มเพิ่มลอยอยู่มุมขวาล่าง (กดด้วยนิ้วโป้งง่าย)
//
// component นี้ "ไม่เก็บ state เอง" รับค่าจาก parent ผ่าน props ทั้งหมด

import Icon from "./Icon";

function PageSwitch({ page, onChangePage, className }) {
  return (
    <div className={"seg " + (className || "")} role="tablist">
      <button
        role="tab"
        aria-selected={page === "stock"}
        className={page === "stock" ? "on" : ""}
        onClick={() => onChangePage("stock")}
      >
        <Icon name="shirt" size={16} />
        สต็อก
      </button>
      <button
        role="tab"
        aria-selected={page === "report"}
        className={page === "report" ? "on" : ""}
        onClick={() => onChangePage("report")}
      >
        <Icon name="chart" size={16} />
        รายงาน
      </button>
    </div>
  );
}

export default function Navbar({ page, onChangePage, onOpenAdd, email, onSignOut }) {
  return (
    <>
      <header className="nav">
        <div className="nav-top">
          <div className="brand">
            <span className="brand-mark">
              <Icon name="shirt" size={17} />
            </span>
            Notess
          </div>

          <PageSwitch page={page} onChangePage={onChangePage} className="nav-seg-desk" />

          <div className="nav-actions">
            <button className="btn-primary add-desk" onClick={onOpenAdd}>
              <Icon name="plus" size={17} />
              เพิ่มรายการ
            </button>
            <button
              className="icon-btn"
              onClick={onSignOut}
              title={email ? `ออกจากระบบ (${email})` : "ออกจากระบบ"}
              aria-label="ออกจากระบบ"
            >
              <Icon name="logout" size={18} />
            </button>
          </div>
        </div>

        <div className="nav-seg">
          <PageSwitch page={page} onChangePage={onChangePage} />
        </div>
      </header>

      <button className="fab" onClick={onOpenAdd} aria-label="เพิ่มรายการ">
        <Icon name="plus" size={20} />
        เพิ่ม
      </button>
    </>
  );
}
