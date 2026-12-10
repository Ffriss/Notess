// components/LoginPage.js
//
// หน้าเข้าสู่ระบบ / สมัครสมาชิก ด้วยอีเมล + รหัสผ่าน (Supabase Auth)
//
// สิ่งที่ทำเพื่อความปลอดภัย:
// - ข้อความ error ตอนล็อกอินไม่บอกว่า "ไม่มีอีเมลนี้" หรือ "รหัสผิด" แยกกัน
//   เพื่อไม่ให้คนร้ายใช้เดาว่าอีเมลไหนมีบัญชีอยู่ (user enumeration)
// - บังคับรหัสผ่านอย่างน้อย 8 ตัว (ควรตั้งใน Supabase Dashboard ให้ตรงกันด้วย)
// - ล็อกปุ่มชั่วคราวเมื่อกรอกผิดหลายครั้ง (ด่านแรกฝั่ง browser เท่านั้น
//   ด่านจริงคือ rate limit ของ Supabase ฝั่ง server ซึ่งข้ามไม่ได้)
// - ไม่เก็บรหัสผ่านไว้ใน state หลังส่งเสร็จ

"use client";

import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import Icon from "./Icon";

const MIN_PASSWORD = 8;
const MAX_ATTEMPTS = 5;
const LOCK_SECONDS = 30;

export default function LoginPage() {
  const [mode, setMode] = useState("signin"); // "signin" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState(""); // ยืนยันรหัสผ่าน (ใช้ตอนสมัครเท่านั้น)
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [failCount, setFailCount] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(Date.now());

  // นับถอยหลังตอนถูกล็อก
  useEffect(() => {
    if (lockedUntil <= Date.now()) return;
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= lockedUntil) clearInterval(t); // หมดเวลาล็อกแล้ว หยุดนับ
    }, 1000);
    return () => clearInterval(t);
  }, [lockedUntil]);

  const lockLeft = Math.max(0, Math.ceil((lockedUntil - now) / 1000));
  const isSignup = mode === "signup";

  function switchMode(next) {
    setMode(next);
    setError("");
    setNotice("");
    setPassword("");
    setConfirm("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy || lockLeft > 0) return;
    setError("");
    setNotice("");

    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("รูปแบบอีเมลไม่ถูกต้อง");
      return;
    }
    if (password.length < MIN_PASSWORD) {
      setError(`รหัสผ่านต้องมีอย่างน้อย ${MIN_PASSWORD} ตัวอักษร`);
      return;
    }
    if (isSignup && password !== confirm) {
      setError("รหัสผ่านทั้งสองช่องไม่ตรงกัน");
      setConfirm("");
      return;
    }

    setBusy(true);
    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });
        if (error) {
          setError(friendlySignupError(error));
        } else if (!data.session) {
          // เปิดยืนยันอีเมลไว้ใน Supabase: ต้องกดลิงก์ในอีเมลก่อนถึงจะเข้าได้
          setNotice("ส่งลิงก์ยืนยันไปที่อีเมลแล้ว กดลิงก์ในอีเมลก่อนเข้าสู่ระบบ");
          setMode("signin");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          const fails = failCount + 1;
          setFailCount(fails);
          if (fails >= MAX_ATTEMPTS) {
            setLockedUntil(Date.now() + LOCK_SECONDS * 1000);
            setNow(Date.now());
            setFailCount(0);
          }
          setError(friendlySigninError(error));
        }
      }
    } catch {
      setError("เชื่อมต่อไม่สำเร็จ ลองใหม่อีกครั้ง");
    } finally {
      setPassword("");
      setConfirm("");
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <div className="auth-mark">
          <Icon name="shirt" size={26} />
        </div>
        <div className="auth-brand">Notess</div>
        <div className="auth-sub">{isSignup ? "สร้างบัญชีใหม่" : "บันทึกซื้อขายเสื้อมือสอง"}</div>

        <div className="fg">
          <label htmlFor="auth-email">อีเมล</label>
          <div className="input-ic">
            <Icon name="mail" size={17} />
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              maxLength={254}
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="fg">
          <label htmlFor="auth-pass">รหัสผ่าน</label>
          <div className="input-ic">
            <Icon name="lock" size={17} />
            <input
              id="auth-pass"
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              minLength={MIN_PASSWORD}
              maxLength={72}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {isSignup && <div className="hint">อย่างน้อย {MIN_PASSWORD} ตัวอักษร</div>}
        </div>

        {isSignup && (
          <div className="fg">
            <label htmlFor="auth-pass2">ยืนยันรหัสผ่าน</label>
            <div className="input-ic">
              <Icon name="lock" size={17} />
              <input
                id="auth-pass2"
                type="password"
                autoComplete="new-password"
                maxLength={72}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
              />
            </div>
            {confirm && password !== confirm && <div className="hint err">ยังไม่ตรงกับช่องรหัสผ่าน</div>}
          </div>
        )}

        {error && (
          <div className="auth-msg err" role="alert">
            {error}
          </div>
        )}
        {notice && (
          <div className="auth-msg" role="status">
            {notice}
          </div>
        )}

        <button className="savebtn" type="submit" disabled={busy || lockLeft > 0}>
          {lockLeft > 0
            ? `ลองใหม่ใน ${lockLeft} วินาที`
            : busy
              ? "กำลังดำเนินการ…"
              : isSignup
                ? "สมัครสมาชิก"
                : "เข้าสู่ระบบ"}
        </button>

        <div className="auth-switch">
          {isSignup ? "มีบัญชีอยู่แล้ว?" : "ยังไม่มีบัญชี?"}{" "}
          <button
            type="button"
            className="linkbtn"
            onClick={() => switchMode(isSignup ? "signin" : "signup")}
          >
            {isSignup ? "เข้าสู่ระบบ" : "สมัครสมาชิก"}
          </button>
        </div>
      </form>
    </div>
  );
}

function friendlySigninError(error) {
  if (error.status === 429) return "ลองหลายครั้งเกินไป รอสักครู่แล้วลองใหม่";
  if (/not confirmed/i.test(error.message)) return "ยังไม่ได้ยืนยันอีเมล ตรวจลิงก์ในกล่องอีเมล";
  // ไม่แยกว่าอีเมลไม่มีหรือรหัสผิด
  return "อีเมลหรือรหัสผ่านไม่ถูกต้อง";
}

function friendlySignupError(error) {
  // เก็บสาเหตุจริงไว้ใน console ของ browser (กด F12) เผื่อต้องหาสาเหตุเพิ่ม
  console.error("signup error:", error.status, error.code, error.message);
  const msg = error.message || "";
  const code = error.code || "";

  // อีเมลระบบของ Supabase (ตัวฟรีที่ยังไม่ได้ตั้ง SMTP เอง) ส่งได้ไม่กี่ฉบับต่อชั่วโมง
  if (error.status === 429 || code === "over_email_send_rate_limit" || /rate limit/i.test(msg))
    return "ส่งอีเมลยืนยันเกินโควตาต่อชั่วโมงของ Supabase แล้ว รอประมาณ 1 ชั่วโมงแล้วลองใหม่";
  // ตัวฟรีของ Supabase ส่งอีเมลได้เฉพาะอีเมลของสมาชิกทีมในโปรเจกต์เท่านั้น
  if (code === "email_address_not_authorized" || /not authorized/i.test(msg))
    return "Supabase ยังส่งอีเมลไปที่อีเมลนี้ไม่ได้ ต้องตั้งค่า SMTP ของตัวเองก่อน หรือใช้อีเมลที่ใช้ล็อกอิน Supabase";
  if (code === "email_address_invalid" || /email.*invalid|invalid.*email/i.test(msg))
    return "Supabase ไม่รับอีเมลนี้ ลองใช้อีเมลจริงที่รับเมลได้";
  if (code === "signup_disabled" || /signups? not allowed/i.test(msg)) return "ปิดรับสมัครสมาชิกอยู่";
  if (code === "weak_password" || /weak|pwned|leaked/i.test(msg))
    return "รหัสผ่านนี้คาดเดาง่ายหรือเคยรั่วไหล ใช้รหัสอื่น";
  if (/password/i.test(msg)) return "รหัสผ่านไม่ผ่านเงื่อนไข ลองตั้งให้ยาวและซับซ้อนขึ้น";
  return "สมัครไม่สำเร็จ ลองใหม่อีกครั้ง";
}
