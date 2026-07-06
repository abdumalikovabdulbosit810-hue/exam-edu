import React from "react";
import { Outlet, Link, useNavigate } from "react-router-dom";
import { LogOut, BookOpen, GraduationCap, Award, User } from "../icons";

const AdminPage = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* 4 TA MENYULI HEADER QISMI */}
      <header className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logotip */}
            <div className="flex items-center gap-2">
              <GraduationCap className="text-emerald-600" size={28} />
              <span className="font-bold text-xl text-slate-800 tracking-tight">
                O'quvchi Paneli
              </span>
            </div>

            {/* 4 TA ASOSIY MENYU */}
            <nav className="hidden md:flex space-x-8">
              <Link
                to="/student"
                className="text-sm font-semibold text-emerald-600 border-b-2 border-emerald-600 px-1 py-5 flex items-center gap-1.5 transition-all"
              >
                <BookOpen size={16} /> Darslarim
              </Link>
              <a
                href="#ratings"
                className="text-sm font-medium text-slate-500 hover:text-slate-800 px-1 py-5 flex items-center gap-1.5 transition-all"
              >
                <Award size={16} /> Reyting
              </a>
              <a
                href="#profile"
                className="text-sm font-medium text-slate-500 hover:text-slate-800 px-1 py-5 flex items-center gap-1.5 transition-all"
              >
                <User size={16} /> Profilim
              </a>
              <a
                href="#help"
                className="text-sm font-medium text-slate-500 hover:text-slate-800 px-1 py-5 flex items-center gap-1.5 transition-all"
              >
                Yordam
              </a>
            </nav>

            {/* Chiqish Tugmasi */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-slate-50 hover:bg-rose-50 text-slate-600 hover:text-rose-600 px-4 py-2 rounded-xl text-sm font-medium border border-slate-200 hover:border-rose-200 transition-all shadow-sm"
            >
              <LogOut size={16} /> Chiqish
            </button>
          </div>
        </div>
      </header>

      {/* ICHKI SAHIFALAR SHU YERGA CHIQADI */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminPage;
