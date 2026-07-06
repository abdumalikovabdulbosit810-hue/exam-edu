import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = ({ allowedRole }) => {
  const isAuth = localStorage.getItem("isLogged") === "true";
  const rawRole = localStorage.getItem("userRole") || "";

  // Rol nomini har doim kichik harfga o'tkazamiz (katta-kichik harf muammosini yo'qotadi)
  const userRole = rawRole.toLowerCase().trim();

  // 1. Agar foydalanuvchi umuman login qilmagan bo'lsa -> To'g'ridan-to'g'ri login sahifasiga
  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }

  // 2. Rollarni tekshirish qismi
  if (allowedRole) {
    const hasAccess = Array.isArray(allowedRole)
      ? allowedRole.some((role) => role.toLowerCase().trim() === userRole)
      : allowedRole.toLowerCase().trim() === userRole;

    // ⚠️ AGAR FOYDALANUVCHINING ROLI BU SAHIFAGA TO'G'RI KELMASA:
    if (!hasAccess) {
      console.warn(
        `Kirish rad etildi! Kutildi: ${allowedRole}, Keldi: ${userRole}`,
      );

      // Cheksiz siklga tushib qolmaslik uchun uni loginga emas, o'zining asosiy sahifasiga burib yuboramiz:
      if (userRole === "admin" || userRole === "superadmin") {
        return <Navigate to="/" replace />;
      }
      if (userRole === "manager" || userRole === "teacher") {
        return <Navigate to="/teacher" replace />;
      }
      if (userRole === "student") {
        return <Navigate to="/student" replace />;
      }

      // Agar roli mutlaqo noma'lum bo'lsa, xavfsizlik uchun hamma narsani tozalab loginga otadi
      localStorage.clear();
      return <Navigate to="/login" replace />;
    }
  }

  // Hamma tekshiruvlardan o'tsa, ichki sahifalarni ko'rsatadi
  return <Outlet />;
};

export default ProtectedRoute;
