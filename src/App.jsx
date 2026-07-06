import { Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider as ReduxProvider } from "react-redux";
import { AuthProvider } from "./context/AuthContext";
import { ModalProvider } from "./context/ModalContext";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import MainLayout from "./layout/MainLayout";
// Teacher panel (yangi exam_n dizayni, real Swagger backendga ulangan)
import "./teacherPanel/i18n";
import { store as teacherStore } from "./teacherPanel/features/store";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Teachers from "./pages/Teachers";
import Classes from "./pages/Classes";
import GroupDetail from "./pages/GroupDetail";
import AddStudentsToGroup from "./pages/AddStudentsToGroup";
import CreateHomework from "./pages/CreateHomework";
import Students from "./pages/Students";
import Gifts from "./pages/Gifts";
import Management from "./pages/Management";
import Subscription from "./pages/Subscription";

import CreateExam from "./pages/CreateExam";
import ExamDetail from "./pages/ExamDetail";
import ExamReview from "./pages/ExamReview";
import StudentLayout from "./Student/components/MainLayout/MainLayout";
import StudentHome from "./Student/pages/Home";
import StudentPayments from "./Student/pages/Payments";
import StudentGroups from "./Student/pages/Groups";
import StudentMetrics from "./Student/pages/Metrics";
import StudentRating from "./Student/pages/Rating";
import StudentShop from "./Student/pages/Shop";
import StudentExtra from "./Student/pages/Extra";
import StudentSettings from "./Student/pages/Settings";

import TeacherLayout from "./teacherPanel/layout/TeacherLayout";
import TeacherGroups from "./teacherPanel/pages/Groups";
import TeacherGroupDetail from "./teacherPanel/pages/TeacherGroupDetail";
import TeacherPlannedGroups from "./teacherPanel/pages/PlannedGroups";
import TeacherProfile from "./teacherPanel/pages/Profile";

const NotFoundRedirect = () => {
  const isLogged = localStorage.getItem("isLogged") === "true";
  const rawRole =
    localStorage.getItem("userRole") || localStorage.getItem("role") || "";
  const userRole = rawRole.toLowerCase().trim();

  if (!isLogged) return <Navigate to="/login" replace />;

  if (userRole === "admin" || userRole === "superadmin")
    return <Navigate to="/" replace />;
  if (userRole === "student") return <Navigate to="/student" replace />;
  if (userRole === "manager" || userRole === "teacher")
    return <Navigate to="/teacher" replace />;

  return <Navigate to="/login" replace />;
};

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ModalProvider>
          <Routes>
            <Route element={<PublicRoute />}>
              <Route path="/login" element={<Login />} />
            </Route>

            <Route
              element={<ProtectedRoute allowedRole={["admin", "superadmin"]} />}
            >
              <Route element={<MainLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="home" element={<Dashboard />} />
                <Route path="teachers" element={<Teachers />} />

                <Route path="classes">
                  <Route index element={<Classes />} />
                  <Route path=":id" element={<GroupDetail />} />
                  <Route
                    path=":id/add-students"
                    element={<AddStudentsToGroup />}
                  />
                  <Route
                    path=":id/homework/create"
                    element={<CreateHomework />}
                  />
                  <Route path=":id/exam/make" element={<CreateExam />} />
                  <Route path="exams/:id" element={<ExamDetail />} />
                  <Route
                    path="exams/:id/review/:studentId"
                    element={<ExamReview />}
                  />
                </Route>

                <Route path="students" element={<Students />} />
                <Route path="gifts" element={<Gifts />} />
                <Route path="management" element={<Management />} />
                <Route path="subscription" element={<Subscription />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute allowedRole="student" />}>
              <Route path="/student" element={<StudentLayout />}>
                <Route index element={<Navigate to="home" replace />} />
                <Route path="home" element={<StudentHome />} />
                <Route path="payments" element={<StudentPayments />} />
                <Route path="groups" element={<StudentGroups />} />
                <Route path="metrics" element={<StudentMetrics />} />
                <Route path="rating" element={<StudentRating />} />
                <Route path="shop" element={<StudentShop />} />
                <Route path="extra" element={<StudentExtra />} />
                <Route path="settings" element={<StudentSettings />} />
              </Route>
            </Route>

            {/* 🔒 TEACHER (o'qituvchi) MARSHRUTLARI — real backend (/teachers/my/...) */}
            <Route
              element={<ProtectedRoute allowedRole={["teacher", "manager"]} />}
            >
              <Route
                path="/teacher"
                element={
                  <ReduxProvider store={teacherStore}>
                    <TeacherLayout />
                  </ReduxProvider>
                }
              >
                <Route index element={<TeacherGroups />} />
                <Route path="groups" element={<TeacherGroups />} />
                <Route path="groups/:id" element={<TeacherGroupDetail />} />
                <Route
                  path="planned-groups"
                  element={<TeacherPlannedGroups />}
                />
                <Route path="profile" element={<TeacherProfile />} />
              </Route>
            </Route>

            {/* 🔄 NOTO'G'RI YO'L KIRITILGANDA AVTOMATIK YO'NALTIRISH */}
            <Route path="*" element={<NotFoundRedirect />} />
          </Routes>
        </ModalProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
