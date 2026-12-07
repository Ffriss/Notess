/** @type {import('next').NextConfig} */

// Security headers ที่ส่งไปกับทุกหน้า
//
// Content-Security-Policy (CSP) คือ "รายชื่อที่อนุญาต" ว่าหน้าเว็บโหลดสคริปต์/รูป/เชื่อมต่อ
// ไปที่ไหนได้บ้าง ถ้ามีคนฝังสคริปต์แปลกปลอมเข้ามา (XSS) browser จะไม่ยอมส่งข้อมูล
// ไปที่อื่นนอกจาก Supabase ของเรา ซึ่งสำคัญเพราะ token ล็อกอินอยู่ใน browser
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseOrigin = supabaseUrl ? new URL(supabaseUrl).origin : "https://*.supabase.co";
const supabaseWs = supabaseOrigin.replace(/^https:/, "wss:");
const isDev = process.env.NODE_ENV !== "production";

const csp = [
  "default-src 'self'",
  // Next.js ใส่ inline script สำหรับโหลดหน้า จึงต้องมี 'unsafe-inline'
  // ตอน dev ต้องมี 'unsafe-eval' ด้วย (hot reload) แต่ตอน production ไม่มี
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data: blob:",
  `connect-src 'self' ${supabaseOrigin} ${supabaseWs}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  // ห้ามเว็บอื่นเอาหน้าเราไปใส่ iframe (กัน clickjacking หลอกให้กดปุ่มลบ)
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false, // ไม่บอกว่าใช้ Next.js เวอร์ชันไหน
  images: { unoptimized: true }, // แอปไม่ได้ใช้ next/image จึงปิดตัวแปลงรูปฝั่ง server ไปเลย
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

module.exports = nextConfig;
