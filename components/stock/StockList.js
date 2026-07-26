// components/stock/StockList.js
//
// แสดงรายการเสื้อทั้งหมด (ที่กรอง/เรียงแล้ว) ทีละแถวด้วย StockRow
// ถ้าไม่มีรายการเลย จะแสดงข้อความว่างแทน

import StockRow from "./StockRow";

export default function StockList({ items, onSelectItem }) {
  if (items.length === 0) {
    return (
      <div className="empty">
        <div className="ei">👕</div>
        ยังไม่มีรายการ
        <br />
        <small>กด &quot;+ เพิ่ม&quot; เพื่อเริ่มต้น</small>
      </div>
    );
  }

  return (
    <div className="slist">
      {items.map((item) => (
        <StockRow key={item.id} item={item} onClick={() => onSelectItem(item.id)} />
      ))}
    </div>
  );
}
