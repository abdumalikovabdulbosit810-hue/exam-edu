import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { fetchGroups } from "../features/groupsSlice";
import { pickField } from "../../services/teacherApi";

const PlannedGroups = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { groups, loading, error } = useSelector(
    (state) => state.groups,
  );

  // Haqiqiy backend (Swagger: /teachers/my/groups) dan guruhlarni yuklaydi
  useEffect(() => {
    dispatch(fetchGroups());
  }, [dispatch]);

  // "Rejalashtirilgan" — start_date hali kelmagan guruhlar
  const planned = groups.filter((g) => {
    const startDate = pickField(
      g.raw || {},
      ["start_date"],
      "",
    );
    if (!startDate) return false;
    const date = new Date(startDate);
    return !Number.isNaN(date.getTime()) && date.getTime() > Date.now();
  });

  return (
    <div className="max-w-6xl mx-auto py-2">
      <h1 className="text-3xl font-bold mb-6 text-textDark dark:text-textLight">
        {t("plannedGroups.title")}
      </h1>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800">
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {t("groups.name")}
                </th>
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {t("groups.course")}
                </th>
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Boshlanish sanasi
                </th>
                <th className="py-4 px-6 text-right">
                  <button
                    type="button"
                    onClick={() => dispatch(fetchGroups())}
                    className={`text-gray-400 hover:text-gray-600 transition-colors ${loading ? "animate-spin" : ""}`}
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-20 text-center bg-white dark:bg-gray-800"
                  >
                    <span className="text-gray-500 font-medium">
                      Yuklanmoqda...
                    </span>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-20 text-center bg-white dark:bg-gray-800"
                  >
                    <span className="text-red-500 font-medium">{error}</span>
                  </td>
                </tr>
              ) : planned.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-20 text-center bg-white dark:bg-gray-800"
                  >
                    <span className="text-gray-500 font-medium">
                      {t("plannedGroups.empty")}
                    </span>
                  </td>
                </tr>
              ) : (
                planned.map((g) => (
                  <tr
                    key={g.id}
                    onClick={() => navigate(`/teacher/groups/${g.id}`)}
                    className="cursor-pointer border-b border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750"
                  >
                    <td className="py-4 px-6 font-semibold text-textDark dark:text-textLight">
                      {g.name}
                    </td>
                    <td className="py-4 px-6 text-sm text-textDark dark:text-textLight">
                      {g.course}
                    </td>
                    <td className="py-4 px-6 text-sm text-textDark dark:text-textLight">
                      {pickField(g.raw || {}, ["start_date"])}
                    </td>
                    <td />
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PlannedGroups;
