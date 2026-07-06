import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import {
  Users,
  BookOpen,
  Home,
  UserCheck,
  BarChart2,
  ArrowLeft,
  RefreshCw,
  Clock,
} from "lucide-react";
import apiClient, { API_BASE_URL } from "../../services/apiClient";

const fetchGroupDetail = async (groupId) => {
  const { data } = await apiClient.get(`/groups/${groupId}`);
  if (data?.success && data?.data) return data.data;
  if (data?.data) return data.data;
  return data;
};

const getPhotoUrl = (photo) => {
  if (!photo) return null;
  if (photo.startsWith("http")) return photo;
  return `${API_BASE_URL}/files/${photo}`;
};

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

const TeacherGroupDetailNew = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

  const groupFromStore = useSelector((state) =>
    state.groups.groups.find((item) => item.id === id)
  );

  const {
    data: group,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ["teacher", "group-detail-new", id],
    queryFn: () => fetchGroupDetail(id),
    enabled: Boolean(id),
    retry: 1,
    staleTime: 30_000,
    placeholderData: groupFromStore ?? undefined,
  });

  const studentCount = group?.student_count ?? group?.students_count ?? "—";
  const averageAge = group?.averageAge ?? group?.average_age ?? "—";
  const roomCapacity = group?.room_capacity ?? group?.room?.capacity ?? "—";
  const teachers = Array.isArray(group?.teachers) ? group.teachers : [];
  const course = group?.course ?? {};
  const courseName = course?.name ?? group?.name ?? "—";
  const courseDuration = course?.duration_month ?? group?.duration ?? "—";

  return (
    <div className="max-w-6xl mx-auto py-2">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 shadow-sm transition hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <ArrowLeft className="w-4 h-4" />
          {t("teacherGroupDetail.back", "Orqaga")}
        </button>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2 text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
        >
          <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
          Yangilash
        </button>
      </div>

      {/* Loading */}
      {isLoading && !group && (
        <div className="rounded-xl bg-white dark:bg-gray-800 p-12 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-primary animate-spin" />
          <p className="text-gray-500 dark:text-gray-400">Yuklanmoqda...</p>
        </div>
      )}

      {/* Error */}
      {error && !group && (
        <div className="rounded-xl bg-white dark:bg-gray-800 p-8 shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-textDark dark:text-textLight mb-3">
            Guruh topilmadi
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            ID: {id || "—"} &nbsp;|&nbsp; {String(error)}
          </p>
        </div>
      )}

      {/* Main Content */}
      {group && (
        <div className="grid gap-6">

          {/* Hero karta */}
          <div className="rounded-2xl bg-gradient-to-br from-primary to-blue-600 p-8 shadow-lg text-white">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-blue-100 text-sm font-medium mb-1 uppercase tracking-wider">
                  Kurs
                </p>
                <h1 className="text-3xl font-bold">{courseName}</h1>
                <p className="mt-2 text-blue-100">
                  Davomiylik:{" "}
                  <span className="font-semibold text-white">
                    {courseDuration} oy
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-3 bg-white/20 rounded-2xl px-6 py-4">
                <BookOpen className="w-8 h-8 text-white" />
                <div>
                  <p className="text-xs text-blue-100 uppercase">Kurs ID</p>
                  <p className="text-xl font-bold">#{course?.id ?? "—"}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Statistika */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-6 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                  Talabalar
                </p>
                <p className="text-3xl font-bold text-textDark dark:text-textLight">
                  {studentCount}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-6 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center">
                <BarChart2 className="w-6 h-6 text-amber-500" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                  O'rtacha yosh
                </p>
                <p className="text-3xl font-bold text-textDark dark:text-textLight">
                  {averageAge}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-6 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-green-50 dark:bg-green-900/30 flex items-center justify-center">
                <Home className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                  Xona sig'imi
                </p>
                <p className="text-3xl font-bold text-textDark dark:text-textLight">
                  {roomCapacity}
                </p>
              </div>
            </div>
          </div>

          {/* O'qituvchilar */}
          <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-3">
              <UserCheck className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-bold text-textDark dark:text-textLight">
                O'qituvchilar
              </h2>
              <span className="ml-auto bg-primary/10 text-primary text-xs font-bold px-2.5 py-1 rounded-full">
                {teachers.length} ta
              </span>
            </div>

            {teachers.length === 0 ? (
              <div className="px-6 py-10 text-center text-gray-400 dark:text-gray-500 text-sm">
                O'qituvchilar topilmadi
              </div>
            ) : (
              <div className="divide-y divide-gray-50 dark:divide-gray-700">
                {teachers.map((teacher, index) => {
                  const photoUrl = getPhotoUrl(teacher.photo);
                  return (
                    <div
                      key={teacher.id ?? index}
                      className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
                    >
                      <div className="w-11 h-11 rounded-full overflow-hidden flex-shrink-0 relative">
                        {photoUrl && (
                          <img
                            src={photoUrl}
                            alt={teacher.full_name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = "none";
                            }}
                          />
                        )}
                        {!photoUrl && (
                          <div className="w-full h-full bg-gradient-to-br from-primary to-blue-500 flex items-center justify-center text-white font-bold text-sm">
                            {getInitials(teacher.full_name)}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-textDark dark:text-textLight truncate">
                          {teacher.full_name || "—"}
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                          ID: #{teacher.id}
                        </p>
                      </div>

                      <span className="text-xs font-medium bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 px-3 py-1 rounded-full">
                        O'qituvchi
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Kurs tafsilotlari */}
          <div className="rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-5">
              <Clock className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-bold text-textDark dark:text-textLight">
                Kurs ma'lumotlari
              </h2>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-gray-50 dark:bg-gray-900 p-4">
                <dt className="text-xs uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2">
                  Kurs nomi
                </dt>
                <dd className="text-base font-bold text-textDark dark:text-textLight">
                  {courseName}
                </dd>
              </div>
              <div className="rounded-xl bg-gray-50 dark:bg-gray-900 p-4">
                <dt className="text-xs uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2">
                  Davomiylik
                </dt>
                <dd className="text-base font-bold text-textDark dark:text-textLight">
                  {courseDuration} oy
                </dd>
              </div>
              <div className="rounded-xl bg-gray-50 dark:bg-gray-900 p-4">
                <dt className="text-xs uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2">
                  Guruh ID
                </dt>
                <dd className="text-base font-bold text-textDark dark:text-textLight">
                  #{id}
                </dd>
              </div>
            </dl>
          </div>

        </div>
      )}
    </div>
  );
};

export default TeacherGroupDetailNew;
