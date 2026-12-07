// components/stock/FilterBar.js
//
// แถบตัวกรองด้านบนของรายการเสื้อ มี 4 อย่าง:
// 1. ช่องค้นหาข้อความ
// 2. กรองตามสถานะ (มีอยู่ / ขายไปแล้ว)
// 3. กรองตามแบรนด์ (Quiksilver, Billabong, ...) <- ฟีเจอร์ใหม่ที่เพิ่มให้
// 4. เรียงลำดับ
//
// component นี้ไม่เก็บ state เอง ทุกค่ามาจาก parent (StockPage) ผ่าน props
// เวลาผู้ใช้พิมพ์หรือเลือก จะเรียก onXxxChange ที่ parent ส่งมาให้

export default function FilterBar({
  query,
  onQueryChange,
  status,
  onStatusChange,
  brand,
  onBrandChange,
  brandOptions,
  sort,
  onSortChange,
}) {
  return (
    <div className="frow">
      <input
        className="finput"
        type="text"
        placeholder="ค้นหา ชื่อ แบรนด์ สี"
        maxLength={100}
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />

      <select
        className="fsel"
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
      >
        <option value="">ทุกสถานะ</option>
        <option value="มีอยู่">มีอยู่</option>
        <option value="ขายไปแล้ว">ขายไปแล้ว</option>
      </select>

      {/* ตัวกรองแบรนด์ - รายชื่อแบรนด์จะดึงมาจากข้อมูลจริงอัตโนมัติ
          (ดูได้จาก StockPage.js ที่คำนวณ brandOptions ส่งเข้ามา) */}
      <select
        className="fsel"
        value={brand}
        onChange={(e) => onBrandChange(e.target.value)}
      >
        <option value="">ทุกแบรนด์</option>
        {brandOptions.map((b) => (
          <option key={b} value={b}>
            {b}
          </option>
        ))}
      </select>

      <select
        className="fsel"
        value={sort}
        onChange={(e) => onSortChange(e.target.value)}
      >
        <option value="newest">ใหม่สุด</option>
        <option value="oldest">เก่าสุด</option>
        <option value="pd">กำไรมากสุด</option>
        <option value="ca">ทุนน้อยสุด</option>
      </select>
    </div>
  );
}
