import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { Alert } from "@mui/material";
import loginpage_img from "../assets/study.svg";
import logo from "../assets/logo-md.png";
import ForgotPasswordModal from "../components/ForgotPasswordModal";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetSuccess, setResetSuccess] = useState("");

  const { login, user, role } = useAuth();
  const navigate = useNavigate();

  // =========================================================================
  // 🧭 TABAQALASHTIRIB NAVIGATSIYA QILISH FUNKSIYASI
  // =========================================================================
  const redirectByUserRole = useCallback(
    (userRole) => {
      if (!userRole) return;

      // Katta-kichik harf muammosini yo'qotamiz
      const normalizedRole = userRole.toLowerCase();

      if (normalizedRole === "admin" || normalizedRole === "superadmin") {
        navigate("/"); // Admin/Superadmin bosh sahifasi
      } else if (normalizedRole === "student") {
        navigate("/student"); // Student paneli
      } else if (normalizedRole === "teacher" || normalizedRole === "manager") {
        navigate("/teacher"); // Teacher paneli
      } else {
        navigate("/");
      }
    },
    [navigate],
  );

  // =========================================================================
  // ⚡ TIZIMGA ALLAQACHON KIRILGAN BO'LSA, AVTOMATIK YO'NALTIRISH
  // =========================================================================
  useEffect(() => {
    const savedLogged = localStorage.getItem("isLogged") === "true";
    const savedRole = localStorage.getItem("userRole");

    if (user === "true" || savedLogged) {
      const activeRole = role || savedRole;
      if (activeRole) {
        redirectByUserRole(activeRole);
      }
    }
  }, [user, role, redirectByUserRole]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // =========================================================================
    // 🌐 HAMMA ROLLAR (student, teacher, admin, superadmin) FAQAT REAL BACKEND
    // (https://najot-edu.softwareengineer.uz) ORQALI LOGIN QILADI.
    // =========================================================================
    try {
      const result = await login(username, password);

      if (result && result.ok) {
        const finalRole = result.role || localStorage.getItem("userRole");
        redirectByUserRole(finalRole);
      } else {
        setError(result?.message || "Telefon raqami yoki parol xato!");
      }
    } catch (err) {
      console.error("Login xatoligi:", err);
      setError("Server bilan ulanishda xatolik yuz berdi!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full font-sans select-none">
      {/* ILLUSTRASTION */}
      <div className="hidden lg:flex w-1/2 bg-[#1e2a4a] items-center justify-center">
        <img src={loginpage_img} alt="Illustration" className="max-w-[80%]" />
      </div>

      {/* LOGIN FORM */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-6 bg-white">
        <div className="w-full max-w-[400px]">
          <div className="text-center mb-10">
            <h2 className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-4 leading-relaxed">
              MUHAMMAD AL-XORAZMIY NOMIDAGI <br />
              TOSHKENT AXBOROT TEXNOLOGIYALARI <br />
              UNIVERSITETI
            </h2>
            <div className="w-20 h-20 rounded-full mx-auto flex items-center justify-center mb-4 overflow-hidden shadow-sm">
              <img
                src={logo}
                className="w-full h-full object-contain"
                alt="TATU"
              />
            </div>
            <h1 className="text-xl font-bold text-[#1e2a4a] tracking-tight">
              LEARNING MANAGEMENT SYSTEM
            </h1>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <Alert
                variant="filled"
                severity="error"
                sx={{
                  borderRadius: "10px",
                  fontSize: "13px",
                  fontWeight: "600",
                }}
              >
                {error}
              </Alert>
            )}

            {resetSuccess && (
              <Alert
                variant="filled"
                severity="success"
                sx={{
                  borderRadius: "10px",
                  fontSize: "13px",
                  fontWeight: "600",
                }}
              >
                {resetSuccess}
              </Alert>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Foydalanuvchi (Telefon)
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="+998906942321"
                className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 outline-none focus:border-[#1e2a4a] transition-all text-sm font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Parol
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Parolni kiriting"
                  className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 outline-none focus:border-[#1e2a4a] transition-all text-sm font-medium pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPass ? (
                    <VisibilityOff fontSize="small" />
                  ) : (
                    <Visibility fontSize="small" />
                  )}
                </button>
              </div>
              <div className="text-right mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setResetSuccess("");
                    setForgotOpen(true);
                  }}
                  className="text-sm font-medium text-[#1e2a4a] hover:underline"
                >
                  Parolni unutdingizmi?
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1e2a4a] text-white py-3 rounded-xl font-bold hover:bg-[#2a3a5e] transition-all shadow-md disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
            >
              {loading && (
                <svg
                  className="animate-spin h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8z"
                  />
                </svg>
              )}
              {loading ? "Yuklanmoqda..." : "Kirish"}
            </button>
          </form>
        </div>
      </div>

      <ForgotPasswordModal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        onSuccess={(phone) => {
          setUsername(phone);
          setPassword("");
          setResetSuccess("Parol muvaffaqiyatli yangilandi. Endi yangi parol bilan kiring.");
        }}
      />
    </div>
  );
};

export default Login;
