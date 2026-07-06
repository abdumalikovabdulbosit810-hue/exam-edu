import { NavLink } from "react-router-dom";
import {
  Home,
  CreditCard,
  Users,
  BarChart3,
  TrendingUp,
  ShoppingCart,
  Radio,
  Settings,
} from "lucide-react";

const Header = () => {
  const menuItems = [
    { path: "/student/home", label: "Bosh sahifa", icon: Home },
    { path: "/student/payments", label: "To'lovlarim", icon: CreditCard },
    { path: "/student/groups", label: "Guruhlarim", icon: Users },
    { path: "/student/metrics", label: "Ko'rsatkichlarim", icon: BarChart3 },
    { path: "/student/rating", label: "Reyting", icon: TrendingUp },
    { path: "/student/shop", label: "Do'kon", icon: ShoppingCart },
    { path: "/student/extra", label: "Qo'shimcha darslar", icon: Radio },
    { path: "/student/settings", label: "Sozlamalar", icon: Settings },
  ];

  return (
    <header className="flex flex-col gap-6 pt-3 px-4 bg-white border-r border-slate-100 h-screen select-none">
      <div className="flex items-center gap-2 px-2 pb-5 border-b border-slate-100">
        <div className="w-8 h-8 flex items-center justify-center rounded bg-cyan-50 text-cyan-600 font-black text-xl italic tracking-tighter">
          N
        </div>
        <div className="text-xl font-bold tracking-tight">
          <span className="text-[#0f2c59]">Najot</span>
          <span className="text-[#d97706]">Edu</span>
        </div>
      </div>

      <nav className="flex flex-col gap-1.5">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-4 text-[15px] font-medium px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? "text-[#d97706] bg-[#fdf8f2] font-semibold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <IconComponent
                    className={`w-[22px] h-[22px] transition-colors duration-200 ${
                      isActive ? "text-[#d97706]" : "text-slate-400"
                    }`}
                    strokeWidth={2.2}
                  />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </header>
  );
};

export default Header;
