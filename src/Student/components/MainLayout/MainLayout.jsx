import Header from "../Header";
import { Outlet } from "react-router-dom";

const MainLayout = () => {
  return (
    <div className="flex min-h-screen">
      <div className="w-64 bg-gray-100">
        <Header />
      </div>

      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  );
};

export default MainLayout;
