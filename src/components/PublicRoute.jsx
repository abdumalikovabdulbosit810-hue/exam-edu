import { Navigate, Outlet } from "react-router-dom";

const PublicRoute = () => {
  const isLogged = localStorage.getItem("isLogged") === "true";

  const role =
    localStorage.getItem("userRole") || localStorage.getItem("role") || "";

  if (isLogged) {
    switch (role.toLowerCase()) {
      case "admin":
      case "superadmin":
        return <Navigate to="/" replace />;

      case "teacher":
      case "manager":
        return <Navigate to="/teacher" replace />;

      case "student":
        return <Navigate to="/student" replace />;

      default:
        break;
    }
  }

  return <Outlet />;
};

export default PublicRoute;
