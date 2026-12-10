// app/manifest.js
//
// Web App Manifest: ทำให้ติดตั้งเว็บนี้ลงมือถือเป็น "แอป" ได้ (PWA)
// - Android (Chrome): เมนู ⋮ -> ติดตั้งแอป / เพิ่มลงในหน้าจอหลัก
// - iPhone (Safari): ปุ่มแชร์ -> เพิ่มไปยังหน้าจอโฮม (iPhone ใช้ apple-icon.png + metadata ใน layout.js)
// Next.js จะเสิร์ฟไฟล์นี้ที่ /manifest.webmanifest และใส่ <link rel="manifest"> ให้เอง

export default function manifest() {
  return {
    name: "Notess - บันทึกเสื้อมือสอง",
    short_name: "Notess",
    description: "แอปบันทึกซื้อ-ขายเสื้อมือสอง",
    lang: "th",
    start_url: "/",
    scope: "/",
    display: "standalone", // เปิดเต็มจอ ไม่มีแถบที่อยู่เว็บ
    orientation: "portrait",
    background_color: "#FFFFFF", // สีพื้นหน้าจอตอนเปิดแอป
    theme_color: "#FFFFFF", // สีแถบสถานะด้านบน (ตรงกับ navbar สีขาว)
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // Android บางรุ่นตัดไอคอนเป็นวงกลม/ทรงอื่น: ไฟล์นี้เว้นขอบไว้ให้ตัดได้ไม่โดนรูป
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
