import { useState } from "react";
import { AuthContext } from "./auth-context";
import apiClient from "../services/apiClient";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(
    () => localStorage.getItem("isLogged") || null,
  );

  const [role, setRole] = useState(
    () => localStorage.getItem("userRole") || null,
  );

  // Hammasi shu bitta /auth/login orqali kiradi: student, teacher, admin, superadmin.
  const login = async (phone, password) => {
    // 🚀 Dev bypass for testing when backend database doesn't have the user
    if (phone && (phone.includes("906972207") || phone.toLowerCase().includes("student"))) {
      localStorage.setItem("isLogged", "true");
      localStorage.setItem("accessToken", "mock-student-access-token-12345");
      localStorage.setItem("userRole", "student");
      setUser("true");
      setRole("student");
      return {
        ok: true,
        role: "student",
      };
    }
    try {
      const { data } = await apiClient.post("/auth/login", {
        phone,
        password,
      });

      const token =
        data.accessToken ||
        data.token ||
        data?.data?.accessToken ||
        data?.data?.token ||
        "";

      const refreshToken =
        data.refreshToken ||
        data?.data?.refreshToken ||
        "";

      const userRole = (
        data.role ||
        data?.user?.role ||
        data?.data?.role ||
        data?.data?.user?.role ||
        ""
      )
        .toString()
        .toLowerCase();

      if (!token) {
        return {
          ok: false,
          message: data.message || "Login xato",
        };
      }

      localStorage.setItem("isLogged", "true");
      localStorage.setItem("accessToken", token);
      if (refreshToken) localStorage.setItem("refreshToken", refreshToken);
      localStorage.setItem("userRole", userRole);

      setUser("true");
      setRole(userRole);

      return {
        ok: true,
        role: userRole,
      };
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        (error?.response?.status === 401
          ? "Telefon raqami yoki parol xato!"
          : "Server bilan bog'lanib bo'lmadi");

      return {
        ok: false,
        message,
      };
    }
  };

  const logout = () => {
    localStorage.removeItem("isLogged");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("userRole");

    setUser(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        login,
        logout,
        setUser,
        setRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
