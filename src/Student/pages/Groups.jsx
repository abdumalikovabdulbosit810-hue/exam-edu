import { useState, useEffect } from "react";
import { useAuth } from "../../context/useAuth";
import apiClient from "../../services/apiClient";
import {
  Plus,
  Search,
  Bell,
  Moon,
  ChevronDown,
  Calendar,
  ChevronLeft,
  AlertTriangle,
} from "lucide-react";

// studentApi = global apiClient (https://najot-edu.softwareengineer.uz/api/v1)
const studentApi = apiClient;

// Week day mapping
const WEEK_DAY_MAP = {
  MONDAY: "Du",
  TUESDAY: "Se",
  WEDNESDAY: "Cho",
  THURSDAY: "Pa",
  FRIDAY: "Ju",
  SATURDAY: "Sha",
  SUNDAY: "Ya",
};

const formatWeekDays = (weekDays) => {
  if (!weekDays) return "-";
  if (typeof weekDays === "string") return weekDays;
  if (Array.isArray(weekDays)) {
    return weekDays.map((d) => WEEK_DAY_MAP[d] || d).join(", ");
  }
  return "-";
};

// Sana formatlash
const formatCustomDate = (dateVal, includeTime = false) => {
  if (!dateVal || dateVal === "-") return "-";
  const date = new Date(dateVal);
  if (isNaN(date.getTime())) return dateVal;
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  if (includeTime) {
    const hh = String(date.getHours()).padStart(2, "0");
    const min = String(date.getMinutes()).padStart(2, "0");
    return `${yyyy} M${mm} ${dd} ${hh}:${min}`;
  }
  return `${yyyy} M${mm} ${dd}`;
};

const Groups = () => {
  const { role, logout } = useAuth();

  const [currentView, setCurrentView] = useState("groups");
  const [activeTab, setActiveTab] = useState("faol");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentLang, setCurrentLang] = useState("O'zbekcha");
  const [isLangOpen, setIsLangOpen] = useState(false);

  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedHomework, setSelectedHomework] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);
  const [homeworkFilter, setHomeworkFilter] = useState("Barchasi");
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);

  const [homeworkData, setHomeworkData] = useState([]);
  const [homeworkLoading, setHomeworkLoading] = useState(false);
  const [homeworkError, setHomeworkError] = useState(null);

  // =====================================================================
  // API 1: GET /api/v1/students/my/groups
  // =====================================================================
  useEffect(() => {
    let active = true;
    const fetchGroups = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await studentApi.get("/students/my/groups");
        if (!active) return;
        const rawData = res.data?.data || res.data || [];
        const list = Array.isArray(rawData) ? rawData : [];

        const mapped = list.map((g) => {
          const id = g.id || g.group_id;
          const name = g.name || g.group_name || `Guruh #${id}`;
          const course = g.course;
          const direction =
            (course && typeof course === "object" ? course.name : course) ||
            g.direction ||
            g.course_name ||
            "-";
          const isActive =
            g.is_active !== false &&
            g.status !== "archive" &&
            g.status !== "finished" &&
            g.status !== "tugagan" &&
            g.status !== "ARCHIVE";
          const status = isActive ? "faol" : "tugagan";
          const teachers = g.teachers || [];
          const weekDays = g.week_day || g.week_days || [];
          const startTime = g.start_time || "";
          const startDate = g.start_date || g.startDate || "-";

          return {
            id,
            name,
            direction,
            status,
            teachers,
            teacherCount: teachers.length,
            startDate,
            weekDays,
            startTime,
          };
        });

        setGroups(mapped);
      } catch (err) {
        console.error("[Groups] /students/my/groups xatolik:", err);
        if (active) {
          setError(
            "Backend bilan ulanishda xatolik yuz berdi. " +
              "Lokal server (localhost:3000) ishga tushirilganini tekshiring."
          );
          setGroups([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchGroups();
    return () => { active = false; };
  }, []);

  // =====================================================================
  // API 2: Guruh tanlanganda darslar, videolar, vazifalar yuklash
  //  GET /api/v1/groups/{groupId}/lessons/all  (yoki /lessons)
  //  GET /api/v1/groups/{groupId}/lessons/{lessonId}/videos
  //  GET /api/v1/groups/{groupId}/lessons/{lessonId}/homeworks
  //  GET /api/v1/homework/own/{lessonId}
  // =====================================================================
  useEffect(() => {
    if (!selectedGroup) return;
    let active = true;

    const fetchLessons = async () => {
      try {
        setHomeworkLoading(true);
        setHomeworkError(null);
        setHomeworkData([]);

        // 1. Darslarni olish
        let lessonsRaw = [];
        try {
          const r = await studentApi.get(`/groups/${selectedGroup.id}/lessons/all`);
          lessonsRaw = r.data?.data || r.data || [];
        } catch {
          try {
            const r2 = await studentApi.get(`/groups/${selectedGroup.id}/lessons`);
            lessonsRaw = r2.data?.data || r2.data || [];
          } catch (e2) {
            console.error("[Groups] lessons olishda xatolik:", e2);
          }
        }

        if (!Array.isArray(lessonsRaw)) lessonsRaw = [];
        if (!active) return;

        // 2. Har bir dars uchun parallel so'rovlar
        const enriched = await Promise.all(
          lessonsRaw.map(async (lesson) => {
            const lessonId = lesson.id || lesson.lesson_id;

            // 2a. Videolar: GET /groups/{groupId}/lessons/{lessonId}/videos
            let videos = [];
            try {
              const vr = await studentApi.get(
                `/groups/${selectedGroup.id}/lessons/${lessonId}/videos`
              );
              const vData = vr.data?.data || vr.data || [];
              videos = (Array.isArray(vData) ? vData : []).map((v, i) => ({
                id: v.id || i,
                title:
                  v.title ||
                  v.name ||
                  v.original_name ||
                  v.file_name ||
                  `${i + 1}-video`,
                url: v.url || v.video_url || v.path || "",
              }));
            } catch {
              // video yo'q bo'lishi mumkin
            }

            // 2b. Vazifa: GET /groups/{groupId}/lessons/{lessonId}/homeworks
            let homeworkInfo = {};
            try {
              const hr = await studentApi.get(
                `/groups/${selectedGroup.id}/lessons/${lessonId}/homeworks`
              );
              const hData = hr.data?.data || hr.data;
              if (Array.isArray(hData)) {
                homeworkInfo = hData[0] || {};
              } else if (hData && typeof hData === "object") {
                homeworkInfo = hData;
              }
            } catch {
              // homework yo'q
            }

            // 2c. O'quvchi o'z vazifasi: GET /homework/own/{lessonId}
            let ownHw = {};
            try {
              const or = await studentApi.get(`/homework/own/${lessonId}`);
              const oData = or.data?.data || or.data;
              if (Array.isArray(oData)) {
                ownHw = oData[0] || {};
              } else if (oData && typeof oData === "object") {
                ownHw = oData;
              }
            } catch {
              // topshirilmagan
            }

            // Vazifa statusi
            const rawStatus = (
              ownHw.status ||
              homeworkInfo.status ||
              lesson.homework_status ||
              ""
            ).toUpperCase();

            let displayStatus = "Berilmagan";
            if (rawStatus === "ACCEPTED" || rawStatus === "CHECKED") {
              displayStatus = "Qabul qilingan";
            } else if (rawStatus === "REJECTED" || rawStatus === "RETURNED") {
              displayStatus = "Qaytarilgan";
            } else if (rawStatus === "PENDING") {
              displayStatus = "Kutayotganlar";
            } else if (rawStatus === "NOT-COMPLETED" || rawStatus === "FAILED") {
              displayStatus = "Bajarilmagan";
            } else if (homeworkInfo.id || homeworkInfo.title) {
              // Homework bor, lekin student hali topshirmagan
              displayStatus = "Bajarilmagan";
            }

            return {
              id: lessonId,
              topic:
                lesson.topic ||
                lesson.name ||
                lesson.title ||
                "Mavzu kiritilmagan",
              videos,
              status: displayStatus,
              deadline: formatCustomDate(
                homeworkInfo.deadline ||
                  homeworkInfo.end_date ||
                  lesson.deadline ||
                  null,
                true
              ),
              date: formatCustomDate(
                lesson.date || lesson.start_time || lesson.created_at || null
              ),
              taskDescription:
                homeworkInfo.description ||
                homeworkInfo.title ||
                lesson.description ||
                "Vazifa sharti kiritilmagan",
              mySubmission:
                ownHw.title || ownHw.description || ownHw.text || "",
              teacherComment:
                ownHw.comment ||
                ownHw.teacher_comment ||
                ownHw.feedback ||
                "",
              ball:
                ownHw.grade ||
                ownHw.score ||
                ownHw.ball ||
                null,
              homeworkId: homeworkInfo.id || null,
              ownFile: ownHw.file || ownHw.files || null,
            };
          })
        );

        if (active) {
          setHomeworkData(enriched);
        }
      } catch (err) {
        console.error("[Groups] lessons yuklashda xatolik:", err);
        if (active) {
          setHomeworkError("Darslarni yuklashda xatolik yuz berdi.");
          setHomeworkData([]);
        }
      } finally {
        if (active) setHomeworkLoading(false);
      }
    };

    fetchLessons();
    return () => { active = false; };
  }, [selectedGroup]);

  // =====================================================================
  // Handlerlar
  // =====================================================================
  const handleTeacherClick = (e, group) => {
    e.stopPropagation();
    setSelectedGroup(group);
    setIsTeacherModalOpen(true);
  };

  const handleGroupClick = (group) => {
    setSelectedGroup(group);
    setSearchQuery("");
    setCurrentView("homework");
  };

  const handleHomeworkClick = (item) => {
    setSelectedHomework(item);
    setActiveVideo(item.videos?.length > 0 ? item.videos[0] : null);
    setCurrentView("homework-detail");
  };

  const handleBackClick = () => {
    if (currentView === "homework-detail") {
      setCurrentView("homework");
    } else if (currentView === "homework") {
      setCurrentView("groups");
    }
    setSearchQuery("");
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Qaytarilgan":
        return "bg-[#f3a022] text-white";
      case "Qabul qilingan":
        return "bg-[#4caf50] text-white";
      case "Berilmagan":
        return "bg-[#6c757d] text-white";
      case "Bajarilmagan":
        return "bg-[#dc3545] text-white";
      case "Kutayotganlar":
        return "bg-[#2196f3] text-white";
      default:
        return "bg-gray-200 text-gray-800";
    }
  };

  const filteredGroups = groups.filter((g) => {
    const matchTab = g.status === activeTab;
    const q = searchQuery.toLowerCase();
    return (
      matchTab &&
      (g.name.toLowerCase().includes(q) ||
        g.direction.toLowerCase().includes(q))
    );
  });

  const filteredHomework = homeworkData.filter((item) => {
    const matchStatus =
      homeworkFilter === "Barchasi" || item.status === homeworkFilter;
    return matchStatus && item.topic.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Modal o'qituvchilar jadvali
  const modalTeachers =
    selectedGroup?.teachers?.length > 0
      ? selectedGroup.teachers.map((t) => ({
          name: t.full_name || t.name || "Ustoz",
          role: t.role || "TEACHER",
          days: formatWeekDays(
            selectedGroup.weekDays || selectedGroup.week_day || t.week_days
          ),
          time:
            selectedGroup.startTime ||
            (t.start_time && t.end_time
              ? `${t.start_time} - ${t.end_time}`
              : "-"),
        }))
      : [];

  // =====================================================================
  // Render
  // =====================================================================
  return (
    <div className="w-full flex-1 min-h-screen bg-[#fcfcfd] text-gray-800 relative select-none font-sans">
      {/* HEADER */}
      <header className="h-16 px-6 flex items-center justify-between border-b bg-white border-gray-100 sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBackClick}
            disabled={currentView === "groups"}
            className={`p-1.5 rounded-lg border transition-all ${
              currentView !== "groups"
                ? "bg-[#fdf7f2] border-amber-200 text-[#bf7e3a] hover:bg-[#fbeee4] cursor-pointer"
                : "bg-gray-50 border-gray-200 text-gray-300 cursor-not-allowed"
            }`}
          >
            <ChevronLeft size={18} />
          </button>

          <button className="p-2 rounded-lg border bg-white border-gray-200 text-gray-500 hover:bg-gray-50">
            <Calendar size={18} />
          </button>

          <button className="bg-[#7c3aed] hover:bg-[#6d28d9] text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-medium transition-all shadow-sm">
            <Plus size={16} strokeWidth={3} />
            <span>Qo'shish</span>
            <ChevronDown size={14} className="opacity-80" />
          </button>

          <div className="relative w-64">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={16}
            />
            <input
              type="text"
              placeholder={
                currentView === "groups"
                  ? "Guruhlarni qidirish..."
                  : "Mavzularni qidirish..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl text-sm border outline-none bg-white border-gray-200 text-gray-700 focus:border-[#7c3aed] placeholder-gray-300"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <button
              onClick={() => setIsLangOpen(!isLangOpen)}
              className="flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-gray-50"
            >
              {currentLang}
              <ChevronDown size={14} className="text-gray-500" />
            </button>
            {isLangOpen && (
              <div className="absolute right-0 mt-1 w-36 rounded-xl shadow-lg border bg-white border-gray-100 z-40 overflow-hidden">
                {["O'zbekcha", "English", "Русский"].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => { setCurrentLang(lang); setIsLangOpen(false); }}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 text-gray-700"
                  >
                    {lang}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button className="p-2 rounded-xl text-gray-600 hover:bg-gray-100 relative">
            <Bell size={20} />
            <span className="absolute top-1.5 right-2 w-2 h-2 bg-red-500 rounded-full" />
          </button>
          <button className="p-2 rounded-xl text-gray-600 hover:bg-gray-100">
            <Moon size={20} />
          </button>
          <button
            onClick={logout}
            className="w-9 h-9 rounded-full bg-[#7c3aed] text-white flex items-center justify-center font-bold text-sm shadow-sm uppercase cursor-pointer"
            title="Tizimdan chiqish"
          >
            {role ? role.charAt(0) : "S"}
          </button>
        </div>
      </header>

      {/* ASOSIY KONTENT */}
      <main className="p-6 max-w-[1600px] mx-auto">

        {/* ============================================================
            VIEW 1: GURUHLAR RO'YXATI
            ============================================================ */}
        {currentView === "groups" && (
          <div>
            {/* Tabs */}
            <div className="flex items-center border-b border-gray-200 mb-6">
              {["faol", "tugagan"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-3 font-bold text-base border-b-2 transition-all capitalize ${
                    activeTab === tab
                      ? "border-[#bf7e3a] text-[#bf7e3a]"
                      : "border-transparent text-gray-400 hover:text-gray-600"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Xatolik */}
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-2">
                <AlertTriangle size={16} className="flex-shrink-0" />
                {error}
              </div>
            )}

            {/* Jadval */}
            <div className="rounded-2xl border overflow-hidden shadow-sm bg-white border-gray-100">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b text-xs font-bold tracking-wider uppercase bg-white border-gray-100 text-gray-900">
                    <th className="py-5 px-6 w-16 text-center">#</th>
                    <th className="py-5 px-6">Guruh nomi</th>
                    <th className="py-5 px-6">Yo'nalishi</th>
                    <th className="py-5 px-6 text-center">O'qituvchi</th>
                    <th className="py-5 px-6">Boshlash vaqti</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center">
                        <div className="flex items-center justify-center gap-2 text-gray-400">
                          <div className="w-5 h-5 border-2 border-[#bf7e3a] border-t-transparent rounded-full animate-spin" />
                          Yuklanmoqda...
                        </div>
                      </td>
                    </tr>
                  ) : filteredGroups.length > 0 ? (
                    filteredGroups.map((group, idx) => (
                      <tr
                        key={group.id}
                        className="text-sm font-medium hover:bg-gray-50/80 text-gray-700 transition-colors"
                      >
                        <td className="py-5 px-6 text-center text-gray-400">
                          {idx + 1}
                        </td>
                        <td
                          onClick={() => handleGroupClick(group)}
                          className="py-5 px-6 font-semibold text-[#111e36] cursor-pointer hover:text-[#7c3aed]"
                        >
                          {group.name}
                        </td>
                        <td className="py-5 px-6 text-gray-500">{group.direction}</td>
                        <td className="py-5 px-6">
                          <div className="flex justify-center">
                            <span
                              onClick={(e) => handleTeacherClick(e, group)}
                              className="w-6 h-6 rounded-full bg-[#dfbca0]/30 text-[#bf7e3a] font-bold text-xs flex items-center justify-center cursor-pointer hover:bg-[#dfbca0]/50 transition-all"
                            >
                              {group.teacherCount}
                            </span>
                          </div>
                        </td>
                        <td className="py-5 px-6 text-gray-600 font-mono text-[13px]">
                          {formatCustomDate(group.startDate)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-gray-400">
                        {error ? "Ma'lumot yuklanmadi." : "Hech qanday guruh topilmadi."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ============================================================
            VIEW 2: GURUH DARSLARI
            ============================================================ */}
        {currentView === "homework" && (
          <div>
            <div className="mb-4 flex items-center gap-2">
              <span className="text-xs font-semibold uppercase bg-purple-50 text-purple-600 px-2.5 py-1 rounded-md">
                Guruh: {selectedGroup?.name}
              </span>
            </div>

            <div className="mb-4">
              <h2 className="text-[17px] font-bold text-[#1f2937] mb-2">
                Uy vazifa statusi
              </h2>
              <div className="relative inline-block w-52">
                <select
                  value={homeworkFilter}
                  onChange={(e) => setHomeworkFilter(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-[14px] font-medium text-gray-700 outline-none appearance-none cursor-pointer focus:border-[#bf7e3a]"
                >
                  {[
                    "Barchasi",
                    "Qaytarilgan",
                    "Qabul qilingan",
                    "Berilmagan",
                    "Bajarilmagan",
                    "Kutayotganlar",
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                />
              </div>
            </div>

            {homeworkError && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-2">
                <AlertTriangle size={16} className="flex-shrink-0" />
                {homeworkError}
              </div>
            )}

            <div className="rounded-2xl border border-gray-100 overflow-hidden shadow-sm bg-white mt-4">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b text-[14px] font-bold text-gray-900 bg-white">
                    <th className="py-4 px-6 w-[30%]">Mavzular</th>
                    <th className="py-4 px-6 text-center w-[10%]">Video</th>
                    <th className="py-4 px-6 text-center w-[20%]">Uy vazifa Holati</th>
                    <th className="py-4 px-6 w-[20%]">Uy vazifa tugash vaqti</th>
                    <th className="py-4 px-6 w-[20%]">Dars sanasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-[14px] font-medium text-gray-700">
                  {homeworkLoading ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center">
                        <div className="flex items-center justify-center gap-2 text-gray-400">
                          <div className="w-5 h-5 border-2 border-[#bf7e3a] border-t-transparent rounded-full animate-spin" />
                          Darslar yuklanmoqda...
                        </div>
                      </td>
                    </tr>
                  ) : filteredHomework.length > 0 ? (
                    filteredHomework.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => handleHomeworkClick(item)}
                        className="hover:bg-gray-50/60 cursor-pointer transition-colors"
                      >
                        <td className="py-4 px-6 font-semibold text-gray-800 hover:text-[#7c3aed]">
                          {item.topic}
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex justify-center">
                            <span className="w-6 h-6 rounded-full border border-sky-400 text-sky-500 flex items-center justify-center text-[12px] font-semibold">
                              {item.videos?.length || 0}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex justify-center">
                            <span
                              className={`px-4 py-1.5 rounded-md text-[13px] font-semibold min-w-[130px] text-center shadow-sm ${getStatusStyle(item.status)}`}
                            >
                              {item.status}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-gray-600 font-mono text-[13px]">
                          {item.deadline}
                        </td>
                        <td className="py-4 px-6 text-gray-600 font-mono text-[13px]">
                          {item.date}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-gray-400">
                        Hech qanday dars yoki vazifa topilmadi.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ============================================================
            VIEW 3: DARS BATAFSILOTLARI
            ============================================================ */}
        {currentView === "homework-detail" && selectedHomework && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* CHAP: Video + Vazifalar */}
            <div className="lg:col-span-8 space-y-5">
              {/* Video player */}
              {activeVideo && activeVideo.url ? (
                <div className="bg-black rounded-2xl overflow-hidden shadow-sm border border-gray-200">
                  <video
                    key={activeVideo.id}
                    controls
                    className="w-full aspect-video object-cover"
                    autoPlay
                  >
                    <source src={activeVideo.url} type="video/mp4" />
                  </video>
                  <div className="bg-white p-4 border-t border-gray-100 flex items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-amber-50 text-[#bf7e3a] text-xs font-bold rounded">
                      Ijro etilmoqda:
                    </span>
                    <p className="text-xs font-semibold text-gray-700 truncate">
                      {activeVideo.title}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-gray-200 p-12 flex flex-col items-center justify-center shadow-sm min-h-[380px]">
                  <div className="w-16 h-16 bg-[#e0efff] text-[#2f80ed] rounded-2xl flex items-center justify-center font-black text-2xl mb-3">
                    N
                  </div>
                  <span className="text-[11px] font-bold text-gray-400 tracking-wider uppercase mb-5">
                    NajotEdu CRM
                  </span>
                  <p className="text-sm font-bold text-gray-500">
                    {activeVideo
                      ? activeVideo.title
                      : "Ushbu dars uchun video material yuklanmagan"}
                  </p>
                </div>
              )}

              {/* Vazifalar paneli */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="text-base font-bold text-[#111e36]">Vazifalarim</h3>
                  {selectedHomework.ball && (
                    <span className="text-sm font-bold text-[#bf7e3a] bg-amber-50 px-3 py-1 rounded-lg">
                      Baholangan ball: {selectedHomework.ball}
                    </span>
                  )}
                </div>

                <div className="p-6 space-y-5 divide-y divide-gray-100">
                  {/* Vazifa sharti */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <h4 className="text-sm font-bold text-gray-900">
                        Uyga vazifa sharti:
                      </h4>
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-red-500 bg-red-50 px-2.5 py-1 rounded-md">
                        <AlertTriangle size={12} />
                        <span>Muddati: {selectedHomework.deadline}</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 font-medium">
                      {selectedHomework.taskDescription}
                    </p>
                    <span className="text-[11px] font-mono text-gray-400 block pt-1">
                      Dars sanasi: {selectedHomework.date}
                    </span>
                  </div>

                  {/* Topshirilgan javob */}
                  <div className="space-y-2 pt-4">
                    <div className="flex justify-between items-center">
                      <h4 className="text-sm font-bold text-gray-900">
                        Mening jo'natmalarim
                      </h4>
                      <span className="text-xs font-semibold text-gray-400">
                        Fayllar soni: {selectedHomework.ownFile ? 1 : 0}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 font-medium bg-gray-50 p-3 rounded-xl border border-dashed border-gray-200">
                      {selectedHomework.mySubmission ||
                        "Siz platformaga ushbu dars yuzasidan javob topshirmagansiz."}
                    </p>
                    {selectedHomework.teacherComment && (
                      <div className="bg-red-50 p-3.5 rounded-xl border border-red-100 mt-2 text-sm text-red-700 font-medium">
                        <span className="font-bold">O'qituvchi izohi: </span>
                        {selectedHomework.teacherComment}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* O'NG: Darslar ro'yxati */}
            <div className="lg:col-span-4 space-y-3">
              {homeworkData.map((item) => {
                const isSelected = item.id === selectedHomework.id;
                const hasVideos = item.videos?.length > 0;
                return (
                  <div key={item.id} className="w-full space-y-2">
                    <div
                      onClick={() => {
                        setSelectedHomework(item);
                        setActiveVideo(hasVideos ? item.videos[0] : null);
                      }}
                      className={`p-4 rounded-[14px] flex justify-between items-center cursor-pointer transition-all ${
                        isSelected
                          ? "bg-[#e9ba8c] text-[#3c2415]"
                          : "bg-[#fdf6f0] text-gray-800 hover:bg-[#f9eee3]"
                      }`}
                    >
                      <div className="space-y-1">
                        <h4 className="text-[15px] font-bold tracking-tight">
                          {item.topic}
                        </h4>
                        <div className={`text-xs font-medium ${isSelected ? "text-[#5c3e29]" : "text-gray-400"}`}>
                          <span>Sana: </span>
                          <span className="font-mono">{item.date}</span>
                        </div>
                      </div>
                      <ChevronDown
                        size={16}
                        className={`transition-transform ${
                          isSelected && hasVideos
                            ? "rotate-180 text-[#3c2415]"
                            : "text-gray-400 opacity-40"
                        }`}
                      />
                    </div>

                    {hasVideos && isSelected && (
                      <div className="space-y-2 pl-2">
                        {item.videos.map((vid) => {
                          const isVidActive = activeVideo?.id === vid.id;
                          return (
                            <div
                              key={vid.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveVideo(vid);
                              }}
                              className={`p-3.5 rounded-[14px] flex items-center gap-3 cursor-pointer transition-all ${
                                isVidActive
                                  ? "bg-[#d3a579] text-[#3c2415] shadow-sm"
                                  : "bg-[#f3cb9e] text-[#5c3e29] hover:bg-[#ebd0b2]"
                              }`}
                            >
                              <div className="flex-shrink-0">
                                {isVidActive ? (
                                  <div className="w-[18px] h-[18px] rounded-full border-2 border-[#3c2415] flex items-center justify-center">
                                    <div className="w-0 h-0 border-y-[4px] border-y-transparent border-l-[7px] border-l-[#3c2415] ml-[2px]" />
                                  </div>
                                ) : (
                                  <div className="w-[18px] h-[18px] rounded-full border-2 border-[#5c3e29]/70" />
                                )}
                              </div>
                              <span className="text-[13px] font-semibold tracking-tight truncate">
                                {vid.title}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* MODAL: O'QITUVCHILAR */}
      {isTeacherModalOpen && (
        <div
          onClick={() => setIsTeacherModalOpen(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-[1.5px] flex items-center justify-center z-50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[840px] bg-white rounded-2xl shadow-2xl p-7 border border-gray-100"
          >
            <div className="flex justify-between items-start mb-1">
              <h2 className="text-[22px] font-bold text-[#111e36]">
                {selectedGroup?.name || "Guruh"}
              </h2>
              <button
                onClick={() => setIsTeacherModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-3xl font-light leading-none -mt-2 focus:outline-none"
              >
                &times;
              </button>
            </div>
            <p className="text-[15px] font-medium text-[#4b5563] mb-6 capitalize">
              {selectedGroup?.status || "Faol"}
            </p>

            <div className="bg-white rounded-xl border border-gray-200/80 overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 bg-[#f9fafb] text-[14px] font-bold text-[#111e36]">
                    <th className="py-4 px-6">O'qituvchi</th>
                    <th className="py-4 px-6">Roli</th>
                    <th className="py-4 px-6">Dars kunlari</th>
                    <th className="py-4 px-6">Dars vaqti</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-[14px] font-medium text-[#111e36]">
                  {modalTeachers.length > 0 ? (
                    modalTeachers.map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50/50">
                        <td className="py-4 px-6 font-semibold text-slate-800">{row.name}</td>
                        <td className="py-4 px-6 text-[#4b5563] text-[13px]">{row.role}</td>
                        <td className="py-4 px-6 text-[#4b5563]">{row.days}</td>
                        <td className="py-4 px-6 text-slate-700">{row.time}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-gray-400">
                        O'qituvchilar ma'lumoti topilmadi.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Groups;
