import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Archive, Layers, MoreVertical, RefreshCw } from "lucide-react";
import clsx from "clsx";
import { fetchGroups, toggleGroupStatus } from "../features/groupsSlice";

const Groups = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { groups, searchQuery, loading, error } = useSelector(
    (state) => state.groups,
  );
  const [activeTab, setActiveTab] = useState("active");
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    dispatch(fetchGroups());
  }, [dispatch]);

  const filteredGroups = groups.filter((group) => {
    const matchesTab =
      activeTab === "active"
        ? group.status === "ACTIVE"
        : group.status === "ARCHIVED";
    const matchesSearch = group.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleRefresh = () => {
    dispatch(fetchGroups());
  };

  const handleToggleStatus = (id) => {
    dispatch(toggleGroupStatus(id));
  };

  return (
    <div className="max-w-6xl mx-auto py-2">
      <h1 className="text-3xl font-bold mb-6 text-textDark dark:text-textLight">
        {t("groups.title")}
      </h1>

      <div className="flex items-center gap-4 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab("active")}
          className={clsx(
            "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors text-sm",
            activeTab === "active"
              ? "bg-white dark:bg-gray-800 text-textDark dark:text-textLight shadow-sm border border-gray-200 dark:border-gray-700"
              : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800",
          )}
        >
          <Layers className="w-4 h-4" />
          {t("groups.tabActive")}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("archive")}
          className={clsx(
            "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors text-sm",
            activeTab === "archive"
              ? "bg-white dark:bg-gray-800 text-textDark dark:text-textLight shadow-sm border border-gray-200 dark:border-gray-700"
              : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800",
          )}
        >
          <Archive className="w-4 h-4" />
          {t("groups.tabArchive")}
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800">
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {t("groups.status")}
                </th>
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {t("groups.name")}
                </th>
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {t("groups.course")}
                </th>
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">
                  {t("groups.duration")}
                </th>
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {t("groups.time")}
                </th>
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {t("groups.room")}
                </th>
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {t("groups.teacher")}
                </th>
                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">
                  {t("groups.students")}
                </th>
                <th className="py-4 px-6 text-right">
                  <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={loading}
                    className={clsx(
                      "text-gray-400 hover:text-gray-600 transition-colors",
                      loading && "animate-spin",
                    )}
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-gray-500">
                    Yuklanmoqda...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-red-500">
                    {error}
                  </td>
                </tr>
              ) : filteredGroups.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-gray-500">
                    {t("plannedGroups.empty")}
                  </td>
                </tr>
              ) : (
                filteredGroups.map((group) => {
                  const isActive = group.status === "ACTIVE";
                  return (
                    <tr
                      key={group.id}
                      onClick={() => navigate(`/teacher/groups/${group.id}`)}
                      className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors bg-white dark:bg-gray-800 group"
                    >
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isActive}
                            onClick={(event) => {
                              event.stopPropagation();
                              handleToggleStatus(group.id);
                            }}
                            className={clsx(
                              "w-10 h-6 rounded-full relative flex items-center p-1 transition-colors duration-200",
                              isActive
                                ? "bg-primary"
                                : "bg-gray-300 dark:bg-gray-600",
                            )}
                          >
                            <div
                              className={clsx(
                                "bg-white w-4 h-4 rounded-full shadow-sm transition-transform duration-200",
                                isActive ? "translate-x-4" : "translate-x-0",
                              )}
                            />
                          </button>
                          <span
                            className={clsx(
                              "text-xs font-bold px-2 py-1 rounded",
                              isActive
                                ? "text-green-500 bg-green-50 dark:bg-green-900/30"
                                : "text-gray-500 bg-gray-100 dark:bg-gray-700",
                            )}
                          >
                            {isActive
                              ? t("groups.active")
                              : t("groups.archived")}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap font-semibold text-textDark dark:text-textLight">
                        {group.name}
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span className="text-xs font-medium text-pink-600 bg-pink-50 dark:bg-pink-900/30 px-2 py-1 rounded">
                          {group.course}
                        </span>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap text-center text-sm text-textDark dark:text-textLight">
                        {group.duration} {t("groups.months")}
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="text-sm font-semibold text-textDark dark:text-textLight">
                          {group.time}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {group.days}
                        </div>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap text-sm text-textDark dark:text-textLight">
                        {group.room}
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap text-sm text-textDark dark:text-textLight">
                        {group.teacher || "—"}
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap text-center font-semibold text-textDark dark:text-textLight">
                        {group.students}
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap text-right relative">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setOpenMenuId(
                              openMenuId === group.id ? null : group.id,
                            );
                          }}
                          className="text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MoreVertical className="w-5 h-5" />
                        </button>
                        {openMenuId === group.id && (
                          <div className="absolute right-6 top-12 z-10 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 min-w-[120px]">
                            <button
                              type="button"
                              onClick={() => {
                                handleToggleStatus(group.id);
                                setOpenMenuId(null);
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                              {isActive
                                ? t("groups.archive")
                                : t("groups.activate")}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Groups;
