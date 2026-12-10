// app/layout.js
// ไฟล์นี้คือ "โครงหลัก" ของทุกหน้าในเว็บ (Next.js เรียกว่า Root Layout)
// ทุกหน้าที่เราสร้างจะถูกห่อด้วยไฟล์นี้เสมอ
//
// ฟอนต์โหลดผ่าน next/font: Next.js จะดาวน์โหลดฟอนต์มาเก็บไว้ในเว็บเราเองตอน build
// ผู้ใช้จึงไม่ต้องโหลดจาก Google โดยตรง (เร็วกว่า และไม่ต้องเปิด CSP ให้โดเมนภายนอก)
import { Anuphan } from "next/font/google";
import "./globals.css";

const anuphan = Anuphan({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-main",
});

export const metadata = {
  title: "Notess - บันทึกเสื้อมือสอง",
  description: "แอปบันทึกซื้อ-ขายเสื้อมือสอง",
  applicationName: "Notess",
  // สำหรับ iPhone ตอนกด "เพิ่มไปยังหน้าจอโฮม": เปิดแบบเต็มจอ และใช้ชื่อสั้นใต้ไอคอน
  appleWebApp: {
    capable: true,
    title: "Notess",
    statusBarStyle: "default",
  },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#171A21" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="th" className={anuphan.variable}>
      <body>{children}</body>
    </html>
  );
}
