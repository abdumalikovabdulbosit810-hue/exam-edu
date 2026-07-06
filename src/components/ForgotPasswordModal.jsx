import { useState, useEffect, useRef } from "react";
import apiClient from "../services/apiClient";

const RESEND_SECONDS = 60;

/**
 * 3 bosqichli "Parolni tiklash" oqimi (swaggerdan tasdiqlangan):
 *  1) Telefon raqami kiritiladi  -> POST /auth/send-otp    { phone }
 *  2) SMS kod tasdiqlanadi       -> POST /auth/verify-otp  { phone, otp: number }
 *  3) Yangi parol o'rnatiladi    -> POST /auth/update-password  { phone, otp, password }
 *
 * Eslatma: 3-qadam uchun aniq endpoint hali swaggerdan tasdiqlanmagan
 * (UpdatePasswordDto sxemasi mavjud, lekin yo'li ko'rsatilmagan). Agar
 * backend boshqacha manzil/maydon kutsa, faqat handleUpdatePassword
 * funksiyasidagi apiClient.post(...) qatorini almashtirish kifoya.
 */
const ForgotPasswordModal = ({ open, onClose, onSuccess }) => {
  const [step, setStep] = useState(1); // 1: phone, 2: otp, 3: new password
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!open) {
      // Modal yopilganda holatni tozalaymiz
      setStep(1);
      setPhone("");
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setError("");
      setLoading(false);
      clearInterval(timerRef.current);
    }
  }, [open]);

  useEffect(() => {
    if (step === 2) {
      setSecondsLeft(RESEND_SECONDS);
      clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [step]);

  if (!open) return null;

  const extractErrorMessage = (err, fallback) => {
    const msg = err?.response?.data?.message;
    if (Array.isArray(msg)) return msg.join("; ");
    if (typeof msg === "string") return msg;
    return fallback;
  };

  // 1-QADAM: telefon raqamiga SMS kod yuborish
  const handleSendCode = async (e) => {
    e.preventDefault();
    setError("");
    if (!phone.trim()) {
      setError("Telefon raqamini kiriting");
      return;
    }
    setLoading(true);
    try {
      await apiClient.post("/auth/send-otp", { phone });
      setStep(2);
    } catch (err) {
      setError(extractErrorMessage(err, "Kodni yuborib bo'lmadi. Raqamni tekshiring."));
    } finally {
      setLoading(false);
    }
  };

  // Kodni qayta yuborish
  const handleResendCode = async () => {
    if (secondsLeft > 0) return;
    setError("");
    setLoading(true);
    try {
      await apiClient.post("/auth/send-otp", { phone });
      setSecondsLeft(RESEND_SECONDS);
    } catch (err) {
      setError(extractErrorMessage(err, "Kodni qayta yuborib bo'lmadi."));
    } finally {
      setLoading(false);
    }
  };

  // 2-QADAM: SMS kodni tasdiqlash
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    if (!otp.trim()) {
      setError("SMS kodni kiriting");
      return;
    }
    setLoading(true);
    try {
      await apiClient.post("/auth/verify-otp", { phone, otp: Number(otp) });
      setStep(3);
    } catch (err) {
      setError(extractErrorMessage(err, "Kod noto'g'ri yoki muddati o'tgan."));
    } finally {
      setLoading(false);
    }
  };

  // 3-QADAM: yangi parolni saqlash
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 6) {
      setError("Parol kamida 6 ta belgidan iborat bo'lishi kerak");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Parollar mos kelmadi");
      return;
    }
    setLoading(true);
    try {
      await apiClient.post("/auth/update-password", {
        phone,
        otp: Number(otp),
        password: newPassword,
      });
      onSuccess?.(phone);
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err, "Parolni yangilab bo'lmadi."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        {step === 1 && (
          <form onSubmit={handleSendCode}>
            <h2 className="text-xl font-bold text-[#1e2a4a] mb-2">
              Parolni tiklash
            </h2>
            <p className="text-sm text-gray-500 mb-5">
              Tizimda ro'yxatdan o'tgan telefon raqamingizni kiriting. Biz
              sizga tasdiqlash kodini yuboramiz.
            </p>

            {error && (
              <div className="mb-4 text-sm text-red-500 font-medium">{error}</div>
            )}

            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Telefon raqami"
              autoFocus
              className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 outline-none focus:border-[#1e2a4a] transition-all text-sm font-medium mb-6"
            />

            <div className="flex items-center justify-end gap-6">
              <button
                type="button"
                onClick={onClose}
                className="text-gray-500 font-medium text-sm hover:text-gray-700"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-[#1e2a4a] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#2a3a5e] transition-all disabled:opacity-60"
              >
                {loading ? "Yuborilmoqda..." : "Kodni yuborish"}
              </button>
            </div>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp}>
            <h2 className="text-xl font-bold text-[#1e2a4a] mb-2">
              SMS kodni tasdiqlash
            </h2>
            <p className="text-sm text-gray-500 mb-1">
              Tasdiqlash kodi quyidagi raqamga yuborildi:{" "}
              <span className="font-semibold text-gray-700">{phone}</span>
            </p>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-sm text-[#1e2a4a] underline font-medium mb-5"
            >
              O'zgartirish
            </button>

            {error && (
              <div className="mb-4 text-sm text-red-500 font-medium">{error}</div>
            )}

            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="SMS Kod"
              autoFocus
              className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 outline-none focus:border-[#1e2a4a] transition-all text-sm font-medium mb-3"
            />

            <div className="text-xs text-gray-500 mb-6">
              Kodni qayta yuborish:{" "}
              {secondsLeft > 0 ? (
                <span className="font-semibold">{secondsLeft} soniya</span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendCode}
                  className="text-[#1e2a4a] underline font-semibold"
                >
                  Qayta yuborish
                </button>
              )}
            </div>

            <div className="flex items-center justify-end gap-6">
              <button
                type="button"
                onClick={onClose}
                className="text-gray-500 font-medium text-sm hover:text-gray-700"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-[#1e2a4a] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#2a3a5e] transition-all disabled:opacity-60"
              >
                {loading ? "Tekshirilmoqda..." : "Kodni tasdiqlash"}
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleUpdatePassword}>
            <h2 className="text-xl font-bold text-[#1e2a4a] mb-2">
              Yangi parol o'rnatish
            </h2>
            <p className="text-sm text-gray-500 mb-5">
              Hisobingiz uchun yangi xavfsiz parol kiriting.
            </p>

            {error && (
              <div className="mb-4 text-sm text-red-500 font-medium">{error}</div>
            )}

            <label className="block text-xs text-gray-500 mb-1">Yangi parol</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoFocus
              className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 outline-none focus:border-[#1e2a4a] transition-all text-sm font-medium mb-4"
            />

            <label className="block text-xs text-gray-500 mb-1">
              Parolni tasdiqlash
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 outline-none focus:border-[#1e2a4a] transition-all text-sm font-medium mb-6"
            />

            <div className="flex items-center justify-end gap-6">
              <button
                type="button"
                onClick={onClose}
                className="text-gray-500 font-medium text-sm hover:text-gray-700"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-[#1e2a4a] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#2a3a5e] transition-all disabled:opacity-60"
              >
                {loading ? "Saqlanmoqda..." : "Parolni yangilash"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordModal;
