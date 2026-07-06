"use client";

import { useState, useEffect } from "react";
import {
  Search,
  Bell,
  Moon,
  ChevronDown,
  Play,
  Clock,
  Calendar,
  BookOpen,
  Loader,
  AlertCircle,
} from "lucide-react";

const ExtraLessons = () => {
  const [lessons, setLessons] = useState([]);
  const [lessonsFromAll, setLessonsFromAll] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(2);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentLang, setCurrentLang] = useState("O'zbekcha");

  // Fetch lessons from /api/v1/groups/{id}/lessons
  useEffect(() => {
    const fetchLessons = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `http://localhost:3000/api/v1/groups/${selectedGroupId}/lessons`,
        );
        if (response.ok) {
          const data = await response.json();
          setLessons(Array.isArray(data) ? data : []);
        } else {
          setLessons([]);
        }
      } catch (err) {
        console.error("Error fetching lessons:", err);
        setError("Darslarni yuklashda xatolik");
        setLessons([]);
      } finally {
        setLoading(false);
      }
    };

    fetchLessons();
  }, [selectedGroupId]);

  // Fetch lessons from /api/v1/groups/{id}/lessons/all
  useEffect(() => {
    const fetchAllLessons = async () => {
      try {
        const response = await fetch(
          `http://localhost:3000/api/v1/groups/${selectedGroupId}/lessons/all`,
        );
        if (response.ok) {
          const data = await response.json();
          setLessonsFromAll(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Error fetching all lessons:", err);
      }
    };

    fetchAllLessons();
  }, [selectedGroupId]);

  // Fetch groups
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const response = await fetch(
          "http://localhost:3000/api/v1/students/my/groups",
        );
        if (response.ok) {
          const data = await response.json();
          setGroups(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Error fetching groups:", err);
      }
    };

    fetchGroups();
  }, []);

  const filteredLessons = lessons.filter((lesson) =>
    lesson.title?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredAllLessons = lessonsFromAll.filter((lesson) =>
    lesson.title?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const allLessons = [
    ...filteredLessons,
    ...filteredAllLessons.filter(
      (al) => !filteredLessons.find((l) => l.id === al.id),
    ),
  ];

  return (
    <div className="ml-[280px] bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="fixed right-0 top-0 left-[280px] h-16 bg-white border-b border-gray-100 flex items-center justify-between px-8 z-30">
        <div className="flex items-center gap-3 flex-1">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Qidirish..."
            className="bg-transparent outline-none text-sm flex-1 text-gray-700 placeholder-gray-400"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-gray-100 rounded-lg transition">
            <Bell className="w-5 h-5 text-gray-600" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-lg transition">
            <Moon className="w-5 h-5 text-gray-600" />
          </button>
          <div className="relative">
            <button
              onClick={() => setCurrentLang("En")}
              className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 rounded-lg transition text-sm text-gray-700 font-medium"
            >
              {currentLang}
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="pt-24 px-8 pb-8">
        {/* Title and Group Selector */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#111e36] mb-2">
              Qo'shimcha Darslar
            </h1>
            <p className="text-gray-600">
              Barchasi{" "}
              <span className="font-semibold text-[#bf7e3a]">
                {allLessons.length}
              </span>{" "}
              ta dars
            </p>
          </div>

          {/* Group Filter */}
          <select
            value={selectedGroupId}
            onChange={(e) => setSelectedGroupId(Number(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:border-[#bf7e3a] focus:outline-none focus:border-[#bf7e3a] transition"
          >
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </select>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-700">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader className="w-10 h-10 text-[#bf7e3a] animate-spin mb-4" />
            <p className="text-gray-600">Darslar yuklanyapti...</p>
          </div>
        )}

        {/* Lessons Grid */}
        {!loading && allLessons.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allLessons.map((lesson) => (
              <div
                key={lesson.id}
                className="bg-white rounded-lg border border-gray-100 hover:border-[#bf7e3a] hover:shadow-lg transition-all duration-200 overflow-hidden group cursor-pointer"
              >
                {/* Lesson Header */}
                <div className="bg-gradient-to-r from-[#fdf7f2] to-[#fff5ed] p-4 border-b border-gray-100">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-bold text-[#111e36] text-base mb-1">
                        {lesson.title}
                      </h3>
                      {lesson.topic && (
                        <p className="text-sm text-gray-600">{lesson.topic}</p>
                      )}
                    </div>
                    <div className="flex-shrink-0 ml-2">
                      <Play className="w-5 h-5 text-[#bf7e3a] group-hover:scale-110 transition-transform" />
                    </div>
                  </div>
                </div>

                {/* Lesson Details */}
                <div className="p-4 space-y-3">
                  {lesson.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {lesson.description}
                    </p>
                  )}

                  <div className="space-y-2 text-sm text-gray-600">
                    {lesson.duration && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#bf7e3a]" />
                        <span>{lesson.duration} minut</span>
                      </div>
                    )}
                    {lesson.date && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[#bf7e3a]" />
                        <span>{lesson.date}</span>
                      </div>
                    )}
                    {lesson.instructor && (
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-[#bf7e3a]" />
                        <span>{lesson.instructor}</span>
                      </div>
                    )}
                  </div>

                  {lesson.status && (
                    <div className="pt-2 mt-2 border-t border-gray-100">
                      <span
                        className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                          lesson.status === "faol"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {lesson.status}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && allLessons.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 bg-white rounded-lg border border-gray-100">
            <BookOpen className="w-12 h-12 text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">
              Darslar topilmadi
            </h3>
            <p className="text-gray-500">
              Tanlangan guruhda qo'shimcha darslar mavjud emas
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExtraLessons;
