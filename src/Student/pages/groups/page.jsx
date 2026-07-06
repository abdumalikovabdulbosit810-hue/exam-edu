"use client";

import { useState, useEffect } from "react";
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

const GroupsDashboard = () => {
  // --- STATES ---
  const [currentView, setCurrentView] = useState("groups");
  const [activeTab, setActiveTab] = useState("faol");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentLang, setCurrentLang] = useState("O'zbekcha");
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- SELECTIONS & FILTERS ---
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedHomework, setSelectedHomework] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);
  const [homeworkFilter, setHomeworkFilter] = useState("Barchasi");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // --- MOCK DATA ---
  const modalTableData = [
    {
      name: "Mohirbek",
      role: "TEACHER",
      days: "Se, Pa, Sha",
      time: "16:00 - 18:00",
    },
    {
      name: "Azizbek",
      role: "TEACHER",
      days: "Se, Pa, Sha",
      time: "16:00 - 18:00",
    },
    {
      name: "Nosirxon",
      role: "TEACHER",
      days: "Se, Pa, Sha",
      time: "16:00 - 18:00",
    },
    {
      name: "Raxmonbergan",
      role: "TEACHER",
      days: "Se, Pa, Sha",
      time: "16:00 - 18:00",
    },
  ];

  const homeworkData = [
    {
      id: 1,
      topic: "NextJs",
      videos: [],
      status: "Qaytarilgan",
      deadline: "2026 M06 11 20:00",
      date: "2026 M06 11",
      taskDescription: "Nextjsda loyihani tugatib kelish",
      mySubmission: "loyihani tugatolmadim",
      teacherComment: "Vazifa chala bajarilgan, qayta ko'rib chiqing.",
      ball: 58,
    },
    {
      id: 2,
      topic: "crm loyihasi",
      videos: [
        {
          id: 101,
          title: "1-video: 2026-04-08 15.25.39.mp4",
          url: "https://www.w3schools.com/html/mov_bbb.mp4",
        },
        {
          id: 102,
          title: "2-video: Bitiruv.mp4",
          url: "https://www.w3schools.com/html/movie.mp4",
        },
      ],
      status: "Qabul qilingan",
      deadline: "2026 M06 09 20:00",
      date: "2026 M06 09",
      taskDescription:
        "CRM tizimining dashboard qismini yakunlash va API integratsiya qilish.",
      mySubmission: "Hamma so'rovlar muvaffaqiyatli ulandi.",
      teacherComment: "Barakalla, juda toza kod yozilibdi!",
      ball: 81,
    },
    {
      id: 3,
      topic: "Imtihon",
      videos: [],
      status: "Qabul qilingan",
      deadline: "2026 M06 02 20:00",
      date: "2026 M06 02",
      taskDescription: "O'tilgan mavzular bo'yicha amaliy imtihon.",
      ball: 85,
    },
    {
      id: 4,
      topic: "State and Props",
      videos: [{ id: 103, title: "1-video: Props dynamic.mp4", url: "" }],
      status: "Berilmagan",
      deadline: "-",
      date: "2026 M05 21",
      taskDescription: "Komponentlararo ma'lumot uzatish mashqlari.",
    },
    {
      id: 5,
      topic: "takrorlash",
      videos: [{ id: 104, title: "1-video: Revision.mp4", url: "" }],
      status: "Bajarilmagan",
      deadline: "2026 M05 19 20:00",
      date: "2026 M05 19",
      taskDescription: "O'tilgan barcha mavzularni amaliy takrorlash.",
    },
    {
      id: 6,
      topic: "Nodejs",
      videos: [{ id: 105, title: "1-video: ExpressJS.mp4", url: "" }],
      status: "Qabul qilingan",
      deadline: "2026 M05 14 20:00",
      date: "2026 M05 14",
      taskDescription: "Express server sozlamalari.",
    },
    {
      id: 7,
      topic: "Html asoslari",
      videos: [{ id: 106, title: "1-video: Semantic Tags.mp4", url: "" }],
      status: "Qaytarilgan",
      deadline: "2026 M05 12 20:00",
      date: "2026 M05 12",
      taskDescription: "Semantik teglardan to'g'ri foydalanish.",
    },
  ];

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          "http://localhost:3000/api/v1/students/my/groups",
        );
        if (response.ok) {
          const data = await response.json();
          setGroups(data);
        } else {
          setGroups([
            {
              id: 1,
              name: "n105",
              direction: "Backend",
              teacherId: 4,
              startDate: "2026 M05 1",
              status: "faol",
            },
            {
              id: 2,
              name: "n101",
              direction: "Frontend",
              teacherId: 3,
              startDate: "2026 M04 15",
              status: "faol",
            },
          ]);
        }
      } catch {
        setGroups([
          {
            id: 1,
            name: "n105",
            direction: "Backend",
            teacherId: 4,
            startDate: "2026 M05 1",
            status: "faol",
          },
          {
            id: 2,
            name: "n101",
            direction: "Frontend",
            teacherId: 3,
            startDate: "2026 M04 15",
            status: "faol",
          },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchGroups();
  }, []);

  const filteredGroups = groups.filter((group) => {
    const matchesTab = group.status === activeTab;
    return (
      matchesTab &&
      (group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        group.direction.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  const filteredHomework = homeworkData.filter((item) => {
    const matchesStatus =
      homeworkFilter === "Barchasi" || item.status === homeworkFilter;
    return (
      matchesStatus &&
      item.topic.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const handleTeacherClick = (e, group) => {
    e.stopPropagation();
    setSelectedGroup(group);
    setIsModalOpen(true);
  };

  const handleGroupClick = (group) => {
    setSelectedGroup(group);
    setSearchQuery("");
    setCurrentView("homework");
  };

  const handleHomeworkClick = (item) => {
    setSelectedHomework(item);
    if (item.videos && item.videos.length > 0) {
      setActiveVideo(item.videos[0]);
    } else {
      setActiveVideo(null);
    }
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
      default:
        return "bg-gray-200 text-gray-800";
    }
  };

  return (
    <div className="w-full flex-1 min-h-screen bg-[#fcfcfd] text-gray-800 relative select-none font-sans">
      {/* 1. TOP NAVBAR */}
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

          <div>
            <button className="bg-[#7c3aed] hover:bg-[#6d28d9] text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-medium transition-all shadow-sm">
              <Plus size={16} strokeWidth={3} />
              <span>Qo'shish</span>
              <ChevronDown size={14} className="opacity-80" />
            </button>
          </div>

          <div className="relative w-64 ml-2">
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
              className="w-full pl-9 pr-4 py-2 rounded-xl text-sm border outline-none transition-all bg-white border-gray-200 text-gray-700 focus:border-[#7c3aed] placeholder-gray-300"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <button
              onClick={() => setIsLangOpen(!isLangOpen)}
              className="flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-gray-50"
            >
              <span>{currentLang}</span>
              <ChevronDown size={14} className="text-gray-500" />
            </button>
            {isLangOpen && (
              <div className="absolute right-0 mt-1 w-32 rounded-xl shadow-lg border bg-white border-gray-100 z-40 overflow-hidden">
                {["O'zbekcha", "English", "Русский"].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => {
                      setCurrentLang(lang);
                      setIsLangOpen(false);
                    }}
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
            <span className="absolute top-1.5 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          <button className="p-2 rounded-xl text-gray-600 hover:bg-gray-100">
            <Moon size={20} />
          </button>
          <div className="w-9 h-9 rounded-full bg-[#7c3aed] text-white flex items-center justify-center font-bold text-sm shadow-sm">
            S
          </div>
        </div>
      </header>

      {/* 2. MAIN CONTENT AREA */}
      <main className="p-6 max-w-[1600px] mx-auto">
        {/* VIEW 1: GURUHLAR RO'YXATI */}
        {currentView === "groups" && (
          <div>
            <div className="flex items-center border-b border-gray-200 mb-6 w-full">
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
                      <td
                        colSpan={5}
                        className="py-10 text-center text-gray-400"
                      >
                        Yuklanmoqda...
                      </td>
                    </tr>
                  ) : filteredGroups.length > 0 ? (
                    filteredGroups.map((group, index) => (
                      <tr
                        key={group.id}
                        className="text-sm font-medium hover:bg-gray-50/80 text-gray-700 transition-colors"
                      >
                        <td className="py-5 px-6 text-center text-gray-400">
                          {index + 1}
                        </td>
                        <td
                          onClick={() => handleGroupClick(group)}
                          className="py-5 px-6 font-semibold text-[#111e36] cursor-pointer hover:text-[#7c3aed]"
                        >
                          {group.name}
                        </td>
                        <td className="py-5 px-6 text-gray-500">
                          {group.direction}
                        </td>
                        <td className="py-5 px-6">
                          <div className="flex justify-center">
                            <span
                              onClick={(e) => handleTeacherClick(e, group)}
                              className="w-6 h-6 rounded-full bg-[#dfbca0]/30 text-[#bf7e3a] font-bold text-xs flex items-center justify-center cursor-pointer hover:bg-[#dfbca0]/50 transition-all"
                            >
                              {group.teacherId}
                            </span>
                          </div>
                        </td>
                        <td className="py-5 px-6 text-gray-600 font-mono text-[13px]">
                          {group.startDate}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-10 text-center text-gray-400"
                      >
                        Ma'lumot topilmadi
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 2: UY VAZIFALARI JADBAlI */}
        {currentView === "homework" && (
          <div>
            <div className="mb-4 flex items-center gap-2">
              <span className="text-xs font-semibold uppercase bg-purple-50 text-purple-600 px-2.5 py-1 rounded-md">
                Guruh: {selectedGroup?.name}
              </span>
            </div>

            <div className="mb-4">
              <label className="text-[13px] font-semibold text-gray-500 block mb-2">
                Uy vazifa statusi
              </label>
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
                  ].map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 overflow-hidden shadow-sm bg-white mt-4">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b text-[14px] font-bold text-gray-900 bg-white">
                    <th className="py-4 px-6 w-[30%]">Mavzular</th>
                    <th className="py-4 px-6 text-center w-[12%]">Video</th>
                    <th className="py-4 px-6 text-center w-[20%]">
                      Uy vazifa Holati
                    </th>
                    <th className="py-4 px-6 w-[20%]">
                      Uy vazifa tugash vaqti
                    </th>
                    <th className="py-4 px-6 w-[18%]">Dars sanasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-[14px] font-medium text-gray-700">
                  {filteredHomework.map((item) => (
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
                          <span className="w-5 h-5 rounded-full border border-sky-400 text-sky-500 flex items-center justify-center text-[12px] font-semibold">
                            {item.videos ? item.videos.length : 0}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex justify-center">
                          <span
                            className={`px-4 py-1.5 rounded-md text-[13px] font-semibold min-w-[120px] text-center shadow-sm ${getStatusStyle(item.status)}`}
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
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 3: MAKET BILAN BIRGA-BIR DIZAYN (DETAL SAHIFA) 📸 */}
        {currentView === "homework-detail" && selectedHomework && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* CHAP QISM: VIDEO PLETER VA VAZIFALAR */}
            <div className="lg:col-span-8 space-y-5">
              {/* Dinamik Video Player */}
              {activeVideo && activeVideo.url ? (
                <div className="bg-black rounded-2xl overflow-hidden shadow-sm border border-gray-200 relative">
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
                <div className="bg-white rounded-2xl border border-gray-200 p-12 flex flex-col items-center justify-center shadow-sm relative min-h-[380px]">
                  <div className="flex flex-col items-center gap-3 mt-4">
                    <div className="w-16 h-16 bg-[#e0efff] text-[#2f80ed] rounded-2xl flex items-center justify-center font-black text-2xl">
                      N
                    </div>
                    <span className="text-[11px] font-bold text-gray-400 tracking-wider uppercase">
                      NajotEdu CRM
                    </span>
                    <p className="text-sm font-bold text-gray-500 mt-5">
                      {activeVideo
                        ? activeVideo.title
                        : "Video dars yuklanmagan"}
                    </p>
                  </div>
                </div>
              )}

              {/* Vazifalarim qismi */}
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="text-base font-bold text-[#111e36]">
                    Vazifalarim
                  </h3>
                  {selectedHomework.ball && (
                    <span className="text-sm font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-lg">
                      Ball: {selectedHomework.ball}
                    </span>
                  )}
                </div>

                <div className="p-6 space-y-5 divide-y divide-gray-100">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <h4 className="text-sm font-bold text-gray-900">
                        Uyga vazifa
                      </h4>
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-red-500 bg-red-50 px-2.5 py-1 rounded-md">
                        <AlertTriangle size={12} />
                        <span>Muddati: {selectedHomework.deadline}</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 font-medium">
                      {selectedHomework.taskDescription ||
                        "Vazifa sharti yuklanmagan"}
                    </p>
                    <span className="text-[11px] font-mono text-gray-400 block pt-1">
                      {selectedHomework.date}
                    </span>
                  </div>

                  <div className="space-y-2 pt-4">
                    <div className="flex justify-between items-center">
                      <h4 className="text-sm font-bold text-gray-900">
                        Mening jo'natmalarim
                      </h4>
                      <span className="text-xs font-semibold text-gray-400">
                        Fayllar: 0
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 font-medium bg-gray-50 p-3 rounded-xl border border-dashed border-gray-200">
                      {selectedHomework.mySubmission ||
                        "Siz hali javob yubormagansiz."}
                    </p>
                    <span className="text-[11px] font-mono text-gray-400 block">
                      {selectedHomework.date}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* O'NG QISM: MAKETDAGI BIRGA-BIR SIDEBAR DROPDOWN DIZAYNI */}
            <div className="lg:col-span-4 space-y-3">
              {homeworkData.map((item) => {
                const isSelected = item.id === selectedHomework.id;
                const hasVideos = item.videos && item.videos.length > 0;

                return (
                  <div key={item.id} className="w-full space-y-2">
                    {/* Mavzu sarlavhasi (Dars bloki) */}
                    <div
                      onClick={() => {
                        setSelectedHomework(item);
                        if (hasVideos) {
                          setActiveVideo(item.videos[0]);
                        } else {
                          setActiveVideo(null);
                        }
                      }}
                      className={`p-4 rounded-[14px] flex justify-between items-center cursor-pointer transition-all ${
                        isSelected
                          ? "bg-[#e9ba8c] text-[#3c2415]" // Aktiv dars rangi
                          : "bg-[#fdf6f0] text-gray-800 hover:bg-[#f9eee3]" // Oddiy dars rangi
                      }`}
                    >
                      <div className="space-y-1">
                        <h4 className="text-[15px] font-bold tracking-tight">
                          {item.topic}
                        </h4>
                        <div
                          className={`text-xs font-medium ${
                            isSelected ? "text-[#5c3e29]" : "text-gray-400"
                          }`}
                        >
                          <span>Dars sanasi: </span>
                          <span className="font-mono">{item.date}</span>
                        </div>
                      </div>
                      <div>
                        {hasVideos ? (
                          <ChevronDown
                            size={16}
                            className={`transition-transform ${
                              isSelected
                                ? "rotate-180 text-[#3c2415]"
                                : "text-gray-400"
                            }`}
                          />
                        ) : (
                          <ChevronDown
                            size={16}
                            className="text-gray-400 opacity-40"
                          />
                        )}
                      </div>
                    </div>

                    {/* VIDEOLAR RO'YXATI (Dars ichidagi elementlar) */}
                    {hasVideos && isSelected && (
                      <div className="space-y-2 pl-0 transition-all">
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
                                  ? "bg-[#d3a579] text-[#3c2415] shadow-sm" // Aktiv ijro etilayotgan video
                                  : "bg-[#f3cb9e] text-[#5c3e29] hover:bg-[#ebd0b2]" // Ro'yxatdagi boshqa video
                              }`}
                            >
                              {/* Chap tomondagi doiracha yoki Play icon rasmdagidek */}
                              <div className="flex-shrink-0 flex items-center justify-center">
                                {isVidActive ? (
                                  // Ijro etilayotgan bo'lsa ichida play belgisi bor yumaloq
                                  <div className="w-[18px] h-[18px] rounded-full border-2 border-[#3c2415] flex items-center justify-center">
                                    <div className="w-0 h-0 border-y-[4px] border-y-transparent border-l-[7px] border-l-[#3c2415] ml-[2px]" />
                                  </div>
                                ) : (
                                  // Shunchaki oq/och doiracha
                                  <div className="w-[18px] h-[18px] rounded-full border-2 border-[#5c3e29]/70" />
                                )}
                              </div>

                              {/* Video Nomi */}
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

      {/* 3. MODAL OYNASI */}
      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center z-50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[840px] bg-white rounded-2xl shadow-xl p-7 border border-gray-100"
          >
            <h2 className="text-[22px] font-bold text-[#111e36] mb-1">
              {selectedGroup?.name || "n105"}
            </h2>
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
                  {modalTableData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/50">
                      <td className="py-4 px-6 font-semibold">{row.name}</td>
                      <td className="py-4 px-6 text-[#4b5563] text-[13px]">
                        {row.role}
                      </td>
                      <td className="py-4 px-6 text-[#4b5563]">{row.days}</td>
                      <td className="py-4 px-6">{row.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupsDashboard;
