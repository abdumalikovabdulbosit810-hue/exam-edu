import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

const TeacherLayout = () => {
  return (
    <div className="flex h-screen overflow-hidden bg-contentBg dark:bg-contentBgDark transition-colors duration-200">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-contentBg dark:bg-contentBgDark p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default TeacherLayout;
