// app/layout.js
// ไฟล์นี้คือ "โครงหลัก" ของทุกหน้าในเว็บ (Next.js เรียกว่า Root Layout)
// ทุกหน้าที่เราสร้างจะถูกห่อด้วยไฟล์นี้เสมอ
import "./globals.css";

export const metadata = {
  title: "THRIFT LEDGER - บันทึกเสื้อมือสอง",
  description: "แอปบันทึกซื้อ-ขายเสื้อมือสอง เชื่อมต่อกับ Supabase",
};

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
