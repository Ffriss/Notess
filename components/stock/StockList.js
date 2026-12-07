// components/stock/StockList.js
//
// ตารางรูปเสื้อ (2 คอลัมน์บนมือถือ ขยายเป็น 3-5 คอลัมน์บนจอกว้าง)
// ถ้าไม่มีรายการ จะแสดงข้อความว่างแทน

import StockRow from "./StockRow";
import Icon from "../Icon";

export default function StockList({ items, onSelectItem, isFiltered }) {
  if (items.length === 0) {
    return (
      <div className="empty">
        <Icon name="shirt" size={40} strokeWidth={1.5} />
        {isFiltered ? "ไม่พบรายการที่ตรงกับตัวกรอง" : "ยังไม่มีรายการ"}
        <small>
          {isFiltered ? "ลองเปลี่ยนคำค้นหาหรือตัวกรอง" : 'กด "เพิ่ม" เพื่อบันทึกเสื้อตัวแรก'}
        </small>
      </div>
    );
  }

  return (
    <div className="grid">
      {items.map((item) => (
        <StockRow key={item.id} item={item} onClick={() => onSelectItem(item.id)} />
      ))}
    </div>
  );
}
