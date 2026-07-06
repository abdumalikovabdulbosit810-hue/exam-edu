import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { Mail, Phone, MapPin, CalendarDays, Layers } from "lucide-react";
import { fetchMyProfile, pickField } from "../../services/teacherApi";
import { fetchGroups } from "../features/groupsSlice";

const Profile = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { groups } = useSelector((state) => state.groups);

  // Haqiqiy backend: GET /teachers/my/profile
  const { data: profile = {}, isLoading } = useQuery({
    queryKey: ["teacher", "my-profile"],
    queryFn: fetchMyProfile,
  });

  // Haqiqiy backend: GET /teachers/my/groups (Groups sahifasi bilan bir xil manba)
  useEffect(() => {
    dispatch(fetchGroups());
  }, [dispatch]);

  const fullName = pickField(profile, ["full_name", "fullName", "name"], "");
  const email = pickField(profile, ["email"], "—");
  const phone = pickField(profile, ["phone"], "—");
  const address = pickField(profile, ["address"], "—");
  const registeredDate = pickField(
    profile,
    ["created_at", "createdAt", "registered_at"],
    "—",
  );
  const photo = pickField(profile, ["photo", "photo_url", "avatar"], "");

  return (
    <div className="max-w-6xl mx-auto py-2">
      <h1 className="text-3xl font-bold mb-6 text-textDark dark:text-textLight">
        {t("profile.title")}
      </h1>
      ‹
      <div className="flex flex-col md:flex-row gap-6">
        {/* User Card */}
        <div className="w-full md:w-1/3 max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col">
          <div className="h-24 bg-emerald-500 relative"></div>
          <div className="flex flex-col items-center px-6 pb-8 -mt-12">
            <div className="w-24 h-24 bg-white rounded-full p-1 shadow-md mb-4 relative z-10 overflow-hidden flex items-center justify-center">
              {photo ? (
                <img
                  src={photo}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-2xl font-bold text-gray-400">
                  {fullName ? String(fullName).charAt(0).toUpperCase() : "T"}
                </div>
              )}
            </div>
            <h2 className="text-xl font-bold text-textDark dark:text-textLight mb-1">
              {isLoading ? "..." : fullName || "—"}
            </h2>
            <p className="text-sm text-gray-500">{t("profile.teacherRole")}</p>
          </div>
        </div>

        {/* Info Card */}
        <div className="flex-1 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 flex flex-col gap-8">
          <div>
            <h3 className="text-lg font-bold text-textDark dark:text-textLight mb-6">
              {t("profile.personalInfo")}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-gray-400 mb-1">
                  <Mail className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs">{t("profile.email")}</span>
                </div>
                <span className="font-semibold text-textDark dark:text-textLight text-sm truncate">
                  {email}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-gray-400 mb-1">
                  <Phone className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs">{t("profile.phone")}</span>
                </div>
                <span className="font-semibold text-textDark dark:text-textLight text-sm">
                  {phone}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-gray-400 mb-1">
                  <MapPin className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs">{t("profile.address")}</span>
                </div>
                <span className="font-semibold text-textDark dark:text-textLight text-sm">
                  {address}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-gray-400 mb-1">
                  <CalendarDays className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs">{t("profile.registeredDate")}</span>
                </div>
                <span className="font-semibold text-textDark dark:text-textLight text-sm">
                  {registeredDate}
                </span>
              </div>
            </div>

            <hr className="my-8 border-gray-100 dark:border-gray-700" />

            <h3 className="text-lg font-bold text-textDark dark:text-textLight mb-4">
              {t("profile.myGroups")}
            </h3>
            <div className="flex flex-wrap gap-3">
              {groups.length === 0 ? (
                <span className="text-sm text-gray-500">
                  Guruhlar topilmadi
                </span>
              ) : (
                groups.map((g) => (
                  <div
                    key={g.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-md text-sm font-bold"
                  >
                    <Layers className="w-4 h-4" />
                    {g.name}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
