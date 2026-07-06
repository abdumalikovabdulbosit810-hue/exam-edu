import axios from "axios";

// CRM N26 group backend (Swagger: https://najot-edu.softwareengineer.uz/swagger#/)
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE || "https://najot-edu.softwareengineer.uz/api/v1";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

// Har bir so'rovga tokenni avtomatik qo'shib boradi
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Token eskirgan/hato bo'lsa foydalanuvchini avtomatik login sahifasiga qaytaradi
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("isLogged");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("userRole");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export default apiClient;
