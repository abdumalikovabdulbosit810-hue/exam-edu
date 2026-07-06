import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "../components/MainLayout/MainLayout";
import Home from "../pages/Home";
import Payments from "../pages/Payments";
import Groups from "../pages/Groups";
import Metrics from "../pages/Metrics";
import Rating from "../pages/Rating";
import Shop from "../pages/Shop";
import Extra from "../pages/Extra";
import Settings from "../pages/Settings";

const AppRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/student/home" replace />} />
      <Route path="/student" element={<MainLayout />}>
        <Route index element={<Navigate to="home" replace />} />
        <Route path="home" element={<Home />} />
        <Route path="payments" element={<Payments />} />
        <Route path="groups" element={<Groups />} />
        <Route path="metrics" element={<Metrics />} />
        <Route path="rating" element={<Rating />} />
        <Route path="shop" element={<Shop />} />
        <Route path="extra" element={<Extra />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/student/home" replace />} />
    </Routes>
  );
};

export default AppRouter;
