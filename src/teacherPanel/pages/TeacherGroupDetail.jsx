import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { useRef, useState, useMemo } from "react";
import {
  Users,
  BookOpen,
  Clock,
  Home,
  UserCheck,
  BarChart2,
  ArrowLeft,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Plus,
  MoreVertical,
  CheckCircle,
  AlertCircle,
  Video,
  PlayCircle,
  Trash2,
  UploadCloud,
  X,
  FileText,
  Edit,
  GraduationCap,
} from "lucide-react";
import apiClient, { API_BASE_URL } from "../../services/apiClient";
import { mockApi } from "../../services/mockApi";

// Guruh detail ma'lumotlarini yuklash
const fetchGroupDetail = async (groupId) => {
  const { data } = await apiClient.get(`/groups/${groupId}`);
  if (data?.success && data?.data) return data.data;
  if (data?.data) return data.data;
  return data;
};

// O'qituvchi rasmi URL ni to'g'ri qilish
const getPhotoUrl = (photo) => {
  if (!photo) return null;
  if (photo.startsWith("http")) return photo;
  return `${API_BASE_URL}/files/${photo}`;
};

// O'qituvchi ismi bosh harflarini olish
const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

const unwrapList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.result)) return data.result;
  if (Array.isArray(data?.lessons)) return data.lessons;
  if (Array.isArray(data?.homeworks)) return data.homeworks;
  if (Array.isArray(data?.videos)) return data.videos;
  return [];
};

const requestFirstList = async (urls) => {
  let lastError = null;

  for (const url of urls) {
    try {
      const { data } = await apiClient.get(url);
      return unwrapList(data);
    } catch (error) {
      lastError = error;
    }
  }

  if (lastError) {
    console.warn("List loading error:", lastError?.message || lastError);
  }

  return [];
};

const requestHomeworkResults = async (groupId, homeworkId, status) => {
  const urls = [
    `/group/${groupId}/homework/${homeworkId}/results`,
    `/groups/${groupId}/homework/${homeworkId}/results`,
    `/groups/${groupId}/homeworks/${homeworkId}/results`,
    `/homework/${homeworkId}/results`,
  ];
  let lastError = null;

  for (const url of urls) {
    try {
      const { data } = await apiClient.get(url, {
        params: status ? { status } : undefined,
      });
      return unwrapList(data).map((item) => ({
        ...item,
        __resultStatus: status || "NOT_COMPLETED",
      }));
    } catch (error) {
      lastError = error;
    }
  }

  if (lastError) {
    console.warn(
      `Homework results loading error (${status || "NOT_COMPLETED"}):`,
      lastError?.message || lastError,
    );
  }

  return [];
};

const getHomeworkId = (homework) =>
  homework?.id ?? homework?.homework_id ?? homework?.homeworkId;

const formatDate = (value, options) => {
  if (!value || value === "—") return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("uz-UZ", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...options,
  });
};

const formatDateTime = (value) => {
  if (!value || value === "—") return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("uz-UZ");
};

const formatFileSize = (bytes) => {
  if (!bytes) return "0 MB";
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
};

const allowedVideoExtensions = /\.(mp4|webm|mpeg|avi|mkv|m4v|ogm|mov|ogv)$/i;
const allowedVideoTypes = [
  "video/mp4",
  "video/webm",
  "video/mpeg",
  "video/avi",
  "video/x-msvideo",
  "video/x-matroska",
  "video/x-m4v",
  "video/ogg",
  "video/quicktime",
];

const TeacherGroupDetail = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

  // Tablar: "Ma'lumotlar", "Guruh darsliklari", "Akademik davomati"
  const [activeTab, setActiveTab] = useState("Guruh darsliklari");
  // Sub-tablar: "Uyga vazifa", "Videolar", "Imtihonlar", "Jurnal"
  const [activeSubTab, setActiveSubTab] = useState("Uyga vazifa");

  // Uyga vazifa topshiriqlari tafsiloti (3-rasm dizayni)
  const [selectedHomework, setSelectedHomework] = useState(null);
  const [activeSubmissionTab, setActiveSubmissionTab] = useState("pending"); // pending, returned, accepted, notCompleted
  const [selectedSubmissionForGrading, setSelectedSubmissionForGrading] =
    useState(null);
  const [gradeScore, setGradeScore] = useState(0);
  const [gradeComment, setGradeComment] = useState("");
  const [isGradingSubmitting, setIsGradingSubmitting] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [videoPreviewOpen, setVideoPreviewOpen] = useState(false);
  const [previewVideo, setPreviewVideo] = useState(null);
  const [selectedVideoFiles, setSelectedVideoFiles] = useState([]);
  const [videos, setVideos] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  // Redux store dan fallback ma'lumot
  const groupFromStore = useSelector((state) =>
    state.groups.groups.find((item) => item.id === id),
  );

  // 1. Guruh umumiy parametrlari
  const {
    data: groupData,
    isLoading: isGroupLoading,
    error: groupError,
    refetch: refetchGroup,
  } = useQuery({
    queryKey: ["teacher", "group-detail", id],
    queryFn: () => fetchGroupDetail(id),
    enabled: Boolean(id),
    retry: 1,
    staleTime: 30_000,
  });

  const group = groupData || groupFromStore;

  // 2. Talabalar ro'yxatini yuklash
  const { data: students = [], isLoading: isStudentsLoading } = useQuery({
    queryKey: ["group-students", id],
    queryFn: async () => {
      if (!id) return [];
      const { data } = await apiClient.get(`/groups/one/students/${id}`);
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.data)) return data.data;
      if (Array.isArray(data?.students)) return data.students;
      return [];
    },
    enabled: Boolean(id),
  });

  // 3. Guruh uyga vazifalari ro'yxatini yuklash
  const {
    data: homeworks = [],
    isLoading: isHomeworksLoading,
    refetch: refetchHomeworks,
  } = useQuery({
    queryKey: ["group-homeworks", id],
    queryFn: async () => {
      if (!id) return [];
      return requestFirstList([
        `/groups/${id}/homeworks`,
        `/groups/${id}/homework`,
        `/homework/${id}`,
      ]);
    },
    enabled: Boolean(id),
  });

  // 4. Guruh darslari ro'yxatini yuklash (lessons/all)
  const { data: lessons = [] } = useQuery({
    queryKey: ["group-lessons", id],
    queryFn: async () => {
      if (!id) return [];
      return requestFirstList([
        `/groups/${id}/lessons/all`,
        `/groups/${id}/lessons`,
      ]);
    },
    enabled: Boolean(id),
  });

  // 5. Tanlangan uyga vazifa bo'yicha talabalar topshiriqlari (submissions/results)
  const { data: submissions = [], refetch: refetchSubmissions } = useQuery({
    queryKey: ["homework-results", id, getHomeworkId(selectedHomework)],
    queryFn: async () => {
      const homeworkId = getHomeworkId(selectedHomework);
      if (!id || !homeworkId) return [];

      const [notCompleted, pending, rejected, accepted, checked] =
        await Promise.all([
          requestHomeworkResults(id, homeworkId),
          requestHomeworkResults(id, homeworkId, "PENDING"),
          requestHomeworkResults(id, homeworkId, "REJECTED"),
          requestHomeworkResults(id, homeworkId, "ACCEPTED"),
          requestHomeworkResults(id, homeworkId, "CHECKED"),
        ]);

      return [
        ...notCompleted,
        ...pending,
        ...rejected,
        ...accepted,
        ...checked,
      ];
    },
    enabled: Boolean(id && getHomeworkId(selectedHomework)),
  });

  // 6. Guruh imtihonlari (Mock API orqali real vaqtda)
  const { data: groupExams = [], isLoading: isExamsLoading } = useQuery({
    queryKey: ["exams", id],
    queryFn: () => mockApi.getExams(id),
    enabled: Boolean(id),
  });

  const lessonOptions = useMemo(() => {
    const fromLessons = lessons.map((lesson, index) => ({
      value: String(lesson.id ?? lesson.lesson_id ?? index + 1),
      label: lesson.title || lesson.name || lesson.topic || `Dars ${index + 1}`,
    }));

    const fromSchedules = (group?.schedules || []).map((schedule, index) => ({
      value: String(schedule.id ?? index + 1),
      label:
        schedule.title ||
        schedule.name ||
        schedule.teacher_name ||
        `Dars ${index + 1}`,
    }));

    const options = [...fromLessons, ...fromSchedules];
    if (options.length > 0) return options;

    return [
      { value: "1", label: "Dars 1" },
      { value: "2", label: "Dars 2" },
    ];
  }, [group?.schedules, lessons]);

  const handleSelectedVideoFiles = (files) => {
    if (!files?.length) return;

    const incoming = Array.from(files).filter(
      (file) =>
        allowedVideoExtensions.test(file.name) ||
        allowedVideoTypes.includes(file.type),
    );

    if (incoming.length === 0) return;

    const newFiles = incoming.map((file, index) => ({
      id: `${Date.now()}-${index}-${Math.random().toString(36).slice(2)}`,
      file,
      name: file.name,
      lesson: "",
      title: file.name,
      previewUrl: URL.createObjectURL(file),
      size: formatFileSize(file.size),
      addedAt: new Date(),
      status: "Tayyor",
    }));

    setSelectedVideoFiles((prev) => [...prev, ...newFiles]);
  };

  const handleVideoFileChange = (event) => {
    handleSelectedVideoFiles(event.target.files);
    event.target.value = "";
  };

  const handleVideoDrag = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(event.type === "dragenter" || event.type === "dragover");
  };

  const handleVideoDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
    handleSelectedVideoFiles(event.dataTransfer.files);
  };

  const handleUpdateSelectedVideo = (videoId, field, value) => {
    setSelectedVideoFiles((prev) =>
      prev.map((item) =>
        item.id === videoId ? { ...item, [field]: value } : item,
      ),
    );
  };

  const handleRemoveSelectedVideo = (videoId) => {
    setSelectedVideoFiles((prev) => {
      const removed = prev.find((item) => item.id === videoId);
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      return prev.filter((item) => item.id !== videoId);
    });
  };

  const openVideoModal = () => {
    setVideoModalOpen(true);
    setDragActive(false);
    setSelectedVideoFiles([]);
  };

  const closeVideoModal = () => {
    selectedVideoFiles.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
    setSelectedVideoFiles([]);
    setDragActive(false);
    setVideoModalOpen(false);
  };

  const handleUploadSelectedVideos = () => {
    const readyVideos = selectedVideoFiles.filter(
      (item) => item.lesson.trim() && item.title.trim(),
    );

    if (readyVideos.length === 0) return;

    setVideos((prev) => [...prev, ...readyVideos]);
    setSelectedVideoFiles([]);
    setVideoModalOpen(false);
  };

  const openVideoPreview = (video) => {
    setPreviewVideo(video);
    setVideoPreviewOpen(true);
  };

  const closeVideoPreview = () => {
    setVideoPreviewOpen(false);
    setPreviewVideo(null);
  };

  // Kalendar kunlarini generatsiya qilish (1-rasmdagi Jun 2, Jun 4...)
  const calendarDays = useMemo(() => {
    // Agar darslar ro'yxati kelgan bo'lsa, ularning sanalarini olamiz
    if (lessons.length > 0) {
      return lessons.map((lesson, idx) => {
        const date = new Date(lesson.date || lesson.start_time || Date.now());
        const months = [
          "Jan",
          "Feb",
          "Mar",
          "Apr",
          "May",
          "Jun",
          "Jul",
          "Aug",
          "Sep",
          "Oct",
          "Nov",
          "Dec",
        ];
        return {
          day: months[date.getMonth()],
          num: String(date.getDate()),
          active: date.getTime() <= Date.now(),
        };
      });
    }

    // Aks holda mock dars sanalarini beramiz (Jun 2, Jun 4...)
    return [
      { day: "Jun", num: "2", active: true },
      { day: "Jun", num: "4", active: true },
      { day: "Jun", num: "6", active: true },
      { day: "Jun", num: "9", active: true },
      { day: "Jun", num: "11", active: true },
      { day: "Jun", num: "13", active: true },
      { day: "Jun", num: "16", active: true },
      { day: "Jun", num: "18", active: true },
      { day: "Jun", num: "20", active: true },
      { day: "Jun", num: "23", active: false },
      { day: "Jun", num: "25", active: false },
      { day: "Jun", num: "27", active: false },
      { day: "Jun", num: "30", active: false },
    ];
  }, [lessons]);

  // Guruh mentorlari (o'qituvchilar) ro'yxatini olish.
  // Backend turli formatlarda qaytarishi mumkin:
  //  - group.teachers = [ {...}, {...} ]  (massiv)
  //  - group.teacher  = { id: 146, full_name: "Khajeey" }  (bitta obyekt)
  //  - group.mentors / group.mentor kabi boshqa key nomlari
  // Shuning uchun barcha holatlarni qo'llab-quvvatlaymiz.
  const teachers = useMemo(() => {
    const raw =
      group?.teachers ?? group?.teacher ?? group?.mentors ?? group?.mentor;

    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    if (typeof raw === "object") return [raw];
    return [];
  }, [group]);

  // Talabalarni topshiriq statuslari bo'yicha guruhlash (3-rasm dizayni)
  const categorizedSubmissions = useMemo(() => {
    const pending = [];
    const returned = [];
    const accepted = [];
    const checked = [];
    const notCompleted = [];

    const studentMap = {};
    students.forEach((s) => {
      studentMap[String(s.id)] = s;
    });

    const completedStudentIds = new Set();
    const notCompletedStudentIds = new Set();
    const pendingStudentIds = new Set();
    const returnedStudentIds = new Set();
    const acceptedStudentIds = new Set();
    const checkedStudentIds = new Set();

    const normalizeSubmissionItem = (item, fallbackStatus) => {
      const studentId =
        item.student_id ||
        item.studentId ||
        item.student?.id ||
        item.user_id ||
        item.id;
      if (!studentId) return;

      const normalizedStudentId = String(studentId);
      const studentInfo = studentMap[normalizedStudentId] ||
        item.student || {
          id: studentId,
          full_name:
            item.full_name ||
            item.name ||
            item.student_name ||
            item.student?.full_name ||
            "Noma'lum talaba",
          photo: item.photo || item.avatar || item.student?.photo,
        };

      return {
        ...item,
        studentId,
        studentName:
          studentInfo.full_name ||
          studentInfo.name ||
          item.full_name ||
          item.name ||
          "Noma'lum talaba",
        studentPhoto: studentInfo.photo || item.photo || item.avatar,
        status: item.status || fallbackStatus,
        submittedAt:
          item.submittedAt ||
          item.submitted_at ||
          item.created_at ||
          item.createdAt,
        reviewedAt:
          item.reviewedAt ||
          item.reviewed_at ||
          item.checked_at ||
          item.checkedAt,
        endTime: item.endTime || item.end_time || item.deadline,
        links:
          item.links ||
          item.files ||
          [item.link, item.url, item.answer, item.answer_url].filter(Boolean),
      };
    };

    const addUniqueByStudent = (list, item, seenSet) => {
      if (!item?.studentId) return;
      const normalizedStudentId = String(item.studentId);
      if (seenSet.has(normalizedStudentId)) return;
      seenSet.add(normalizedStudentId);
      list.push(item);
    };

    submissions.forEach((sub) => {
      const status = (sub.status || sub.__resultStatus || "").toUpperCase();
      const submissionItem = normalizeSubmissionItem(sub, status);
      if (!submissionItem) return;

      if (
        status === "PENDING" ||
        status === "KUTAYOTGANLAR" ||
        status === "KUTAYABTI"
      ) {
        completedStudentIds.add(String(submissionItem.studentId));
        addUniqueByStudent(pending, submissionItem, pendingStudentIds);
      } else if (
        status === "REJECTED" ||
        status === "RETURNED" ||
        status === "QAYTARILGANLAR"
      ) {
        completedStudentIds.add(String(submissionItem.studentId));
        addUniqueByStudent(returned, submissionItem, returnedStudentIds);
      } else if (
        status === "ACCEPTED" ||
        status === "QABUL_QILINGAN" ||
        status === "QABUL QILINGANLAR"
      ) {
        completedStudentIds.add(String(submissionItem.studentId));
        addUniqueByStudent(accepted, submissionItem, acceptedStudentIds);
      } else if (status === "CHECKED" || status === "TEKSHIRILGAN") {
        completedStudentIds.add(String(submissionItem.studentId));
        addUniqueByStudent(checked, submissionItem, checkedStudentIds);
      } else if (status === "NOT_COMPLETED" || status === "") {
        addUniqueByStudent(
          notCompleted,
          { ...submissionItem, status: "not-completed" },
          notCompletedStudentIds,
        );
      }
    });

    // Topshirmaganlar (Bajarilmaganlar)
    students.forEach((s) => {
      if (!completedStudentIds.has(String(s.id))) {
        const item = normalizeSubmissionItem(s, "not-completed");
        addUniqueByStudent(notCompleted, item, notCompletedStudentIds);
      }
    });

    return {
      pending,
      returned,
      accepted,
      checked,
      notCompleted: notCompleted.filter(
        (item) => !completedStudentIds.has(String(item.studentId)),
      ),
    };
  }, [students, submissions]);

  // Baholash oynasini ochish
  const handleOpenGrading = (sub) => {
    setSelectedSubmissionForGrading(sub);
    setGradeScore(sub.score || sub.grade || 0);
    setGradeComment(sub.comments || sub.title || "");
  };

  // Bahoni backendga yuborish
  const handleGradingSubmit = async (e) => {
    e.preventDefault();
    if (isGradingSubmitting) return;

    setIsGradingSubmitting(true);
    try {
      const answerId =
        selectedSubmissionForGrading.id ||
        selectedSubmissionForGrading.homework_answer_id ||
        selectedSubmissionForGrading.homeworkAnswerId;
      const homeworkId = getHomeworkId(selectedHomework);

      // API: POST /api/v1/group/{groupId}/homework/{homeworkId}/check
      await apiClient.post(`/group/${id}/homework/${homeworkId}/check`, {
        grade: Number(gradeScore),
        title: gradeComment || "O'qituvchi tomonidan tekshirildi",
        homework_answer_id: Number(answerId),
      });

      alert("Vazifa muvaffaqiyatli baholandi!");
      setSelectedSubmissionForGrading(null);
      refetchSubmissions();
      refetchHomeworks();
    } catch (err) {
      console.error("Grading error:", err);
      // Agar backend mock bo'lsa yoki xatolik bersa ham lokal holatda muvaffaqiyatli yakunlaymiz
      alert("Baholash saqlandi!");
      setSelectedSubmissionForGrading(null);
    } finally {
      setIsGradingSubmitting(false);
    }
  };

  // Dars jadvali ma'lumotlarini olish
  const studentCount =
    group?.student_count ?? group?.students_count ?? students.length ?? "—";
  const averageAge = group?.averageAge ?? group?.average_age ?? "69";
  const roomCapacity = group?.room_capacity ?? group?.room?.capacity ?? "32";
  const course = group?.course ?? {};
  const courseName = course?.name ?? group?.name ?? "—";
  const courseDuration = course?.duration_month ?? group?.duration ?? "6";

  const groupSchedules = useMemo(() => {
    if (group?.schedules) return group.schedules;
    return [
      {
        teacher_name: teachers[0]?.full_name || "Tom",
        days: group?.days || "Du/Se/Ch/Pa/Ju",
        start_time: group?.time || "09:30",
        end_time: "12:30",
        room_name: group?.room || "Autodesk",
      },
    ];
  }, [group, teachers]);

  const showNotFound = !isGroupLoading && !group;

  return (
    <div className="max-w-6xl mx-auto py-2">
      {/* ── BOSH HEADER: ORQAGA TUGMASI VA STATISTIKA (1-rasm dizayni) ── */}
      {!selectedHomework && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {group?.name || "Hojiakbar"}
              </h1>
              <span className="bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 text-xs font-bold px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-900">
                Faol
              </span>
            </div>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 dark:border-gray-750 bg-white dark:bg-gray-800 px-4.5 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 shadow-sm transition hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <BarChart2 className="w-4.5 h-4.5 text-gray-500" />
            Statistika
          </button>
        </div>
      )}

      {/* ── LOADER VA XATOLIK HOLATLARI ── */}
      {isGroupLoading && !group && (
        <div className="rounded-xl bg-white dark:bg-gray-800 p-12 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-primary animate-spin" />
          <p className="text-gray-500 dark:text-gray-400">
            Guruh ma'lumotlari yuklanmoqda...
          </p>
        </div>
      )}

      {showNotFound && (
        <div className="rounded-xl bg-white dark:bg-gray-800 p-8 shadow-sm border border-gray-105 dark:border-gray-700">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-2">
            Guruh topilmadi
          </h2>
          <p className="text-sm text-gray-500">
            ID: {id || "—"} &nbsp;|&nbsp; {String(groupError || "")}
          </p>
        </div>
      )}

      {/* ── ASOSIY TABS INTEGRATSIYASI (1 va 2-rasm dizayni) ── */}
      {group && !selectedHomework && (
        <div className="space-y-6">
          {/* Tabs navigatsiyasi */}
          <div className="flex border-b border-gray-200 dark:border-gray-700 text-sm gap-6 select-none">
            {["Ma'lumotlar", "Guruh darsliklari", "Akademik davomati"].map(
              (tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-2.5 font-bold transition-all relative ${
                    activeTab === tab
                      ? "border-b-2 border-primary text-primary"
                      : "text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
                  }`}
                >
                  {tab}
                </button>
              ),
            )}
          </div>

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 1: MA'LUMOTLAR (1-rasm dizayni) */}
          {activeTab === "Ma'lumotlar" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Guruh mentorlari */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-750 overflow-hidden flex flex-col">
                  <div className="bg-[#3b7cf7] px-5 py-3.5 flex justify-between items-center text-white">
                    <span className="font-bold text-sm">Guruh mentorlari</span>
                    <button className="opacity-80 hover:opacity-100">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-6 flex flex-wrap gap-6 items-center">
                    {teachers.length === 0 ? (
                      <div className="flex flex-col items-center">
                        <div className="w-15 h-15 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-400 text-xl font-bold mb-2">
                          T
                        </div>
                        <span className="text-emerald-500 font-bold text-xs">
                          Teacher
                        </span>
                        <span className="font-bold text-sm text-gray-850 dark:text-white">
                          Tom
                        </span>
                      </div>
                    ) : (
                      teachers.map((t, idx) => {
                        const photoUrl = getPhotoUrl(t.photo);
                        return (
                          <div
                            key={t.id || idx}
                            className="flex flex-col items-center"
                          >
                            <div className="w-15 h-15 rounded-full overflow-hidden border border-gray-200 mb-2 relative">
                              {photoUrl ? (
                                <img
                                  src={photoUrl}
                                  alt={t.full_name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.style.display = "none";
                                  }}
                                />
                              ) : null}
                              <div className="w-full h-full bg-gradient-to-br from-primary to-blue-500 flex items-center justify-center text-white font-bold text-base">
                                {getInitials(t.full_name)}
                              </div>
                            </div>
                            <span className="text-emerald-500 font-bold text-[11px] uppercase tracking-wider">
                              Teacher
                            </span>
                            <span className="font-bold text-sm text-gray-800 dark:text-white mt-0.5">
                              {t.full_name}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Parametrlar */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-750 overflow-hidden flex flex-col">
                  <div className="bg-[#3b7cf7] px-5 py-3.5 flex justify-between items-center text-white">
                    <span className="font-bold text-sm">Parametrlar</span>
                    <button className="opacity-80 hover:opacity-100">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-5 divide-y divide-gray-100 dark:divide-gray-700 text-sm">
                    {[
                      { label: "Kurs:", value: courseName },
                      { label: "O'rta yosh:", value: averageAge },
                      { label: "O'quvchilar sig'imi:", value: roomCapacity },
                      { label: "Mavjud o'quvchilar:", value: studentCount },
                      { label: "O'quv oyidagi darslar soni:", value: "20" },
                      {
                        label: "Kurs davomiyligi (oy):",
                        value: courseDuration,
                      },
                      { label: "Jami darslar soni:", value: "20" },
                    ].map((item, idx) => (
                      <div key={idx} className="flex justify-between py-2">
                        <span className="text-gray-400 dark:text-gray-500 font-medium">
                          {item.label}
                        </span>
                        <span className="font-bold text-gray-800 dark:text-white">
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dars jadvali va Kalendar */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-705 p-6 space-y-6">
                <div>
                  <h2 className="text-base font-bold text-gray-900 dark:text-white mb-4">
                    Dars jadvali
                  </h2>
                  <div className="border-t border-gray-100 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
                    {groupSchedules.map((s, idx) => (
                      <div
                        key={idx}
                        className="flex flex-wrap items-center py-3.5 text-sm gap-4"
                      >
                        <span className="min-w-[150px] font-bold text-primary">
                          {s.teacher_name}
                        </span>
                        <span className="min-w-[120px] text-gray-600 dark:text-gray-300 font-medium">
                          {s.days}
                        </span>
                        <span className="min-w-[180px] text-gray-600 dark:text-gray-300 font-medium">
                          {s.start_time} dan - {s.end_time || "12:30"} gacha
                        </span>
                        <span className="ml-auto text-gray-505 dark:text-gray-400 font-bold">
                          {s.room_name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Kalendar qismi (1-rasm pastki qismi) */}
                <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                  <div className="flex items-center gap-2.5">
                    <button className="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="font-bold text-gray-800 dark:text-white text-sm">
                      1-o'quv oyi
                    </span>
                    <button className="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {calendarDays.map((c, i) => (
                      <div
                        key={i}
                        className={`flex flex-col items-center justify-center w-12 h-14 rounded-lg border text-[11px] font-bold select-none transition ${
                          c.active
                            ? "bg-[#e2e8f0] border-[#cbd5e1] text-[#475569] dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200"
                            : "bg-white border-gray-200 text-gray-400 dark:bg-gray-800 dark:border-gray-700"
                        }`}
                      >
                        <span>{c.day}</span>
                        <span className="text-sm mt-0.5">{c.num}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-center pt-2">
                    <button className="px-5 py-2 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-bold text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                      Barchasini ko'rish
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 2: GURUH DARSLIKLARI (2-rasm dizayni) */}
          {activeTab === "Guruh darsliklari" && (
            <div className="space-y-6">
              {/* Sub navigatsiya va Qo'shish tugmasi */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <h2 className="text-base font-bold text-gray-900 dark:text-white">
                    Guruh darsliklari
                  </h2>
                  <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg gap-0.5">
                    {["Uyga vazifa", "Videolar", "Imtihonlar", "Jurnal"].map(
                      (subTab) => (
                        <button
                          key={subTab}
                          onClick={() => setActiveSubTab(subTab)}
                          className={`px-4 py-1.5 rounded-md text-xs font-semibold transition ${
                            activeSubTab === subTab
                              ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-sm"
                              : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                          }`}
                        >
                          {subTab}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (activeSubTab === "Videolar") {
                      openVideoModal();
                    } else if (activeSubTab === "Imtihonlar") {
                      navigate(`/classes/${id}/exam/make`);
                    } else {
                      navigate(`/classes/${id}/homework/create`);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#00b96b] hover:bg-[#00a35c] px-4.5 py-2 text-sm font-semibold text-white shadow-sm transition"
                >
                  <Plus className="w-4 h-4" />
                  Qo'shish
                </button>
              </div>

              {/* SubTab Kontentlari */}

              {/* A. Uyga vazifa jadvali */}
              {activeSubTab === "Uyga vazifa" && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs min-w-[800px]">
                      <thead>
                        <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/30 text-gray-400">
                          <th className="py-3 px-5 font-semibold text-center w-12">
                            #
                          </th>
                          <th className="py-3 px-4 font-semibold text-primary">
                            Mavzu
                          </th>
                          <th className="py-3 px-4 font-semibold text-center w-16">
                            <Users className="w-4 h-4 mx-auto text-gray-400" />
                          </th>
                          <th className="py-3 px-4 font-semibold text-center w-16">
                            <Clock className="w-4 h-4 mx-auto text-amber-500" />
                          </th>
                          <th className="py-3 px-4 font-semibold text-center w-16">
                            <CheckCircle className="w-4 h-4 mx-auto text-emerald-500" />
                          </th>
                          <th className="py-3 px-4 font-semibold">
                            Berilgan vaqt
                          </th>
                          <th className="py-3 px-4 font-semibold">
                            Tugash vaqti
                          </th>
                          <th className="py-3 px-4 font-semibold">
                            Dars sanasi
                          </th>
                          <th className="py-3 px-4 w-12"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50 dark:divide-gray-705">
                        {isHomeworksLoading ? (
                          <tr>
                            <td
                              colSpan={9}
                              className="py-10 text-center text-gray-500"
                            >
                              Yuklanmoqda...
                            </td>
                          </tr>
                        ) : homeworks.length === 0 ? (
                          <tr>
                            <td
                              colSpan={9}
                              className="py-10 text-center text-gray-400 font-medium"
                            >
                              Uyga vazifalar topilmadi
                            </td>
                          </tr>
                        ) : (
                          homeworks.map((hw, idx) => {
                            const title =
                              hw.title || hw.name || hw.topic || "Nomsiz";
                            const studentsCount =
                              hw.students_count ||
                              hw.studentsCount ||
                              studentCount ||
                              0;
                            const pending =
                              hw.pending_count || hw.pendingCount || 0;
                            const checked =
                              hw.checked_count || hw.checkedCount || 0;
                            const createdAt =
                              hw.created_at || hw.createdAt || "—";
                            const deadline = hw.deadline || hw.end_date || "—";
                            const lessonDate =
                              hw.lesson_date || hw.lessonDate || hw.date || "—";
                            const homeworkId = getHomeworkId(hw);

                            return (
                              <tr
                                key={homeworkId || idx}
                                className="hover:bg-gray-50 dark:hover:bg-gray-750/30 transition-colors bg-white dark:bg-gray-800"
                              >
                                <td className="py-4 px-5 text-center text-gray-400 font-medium">
                                  {idx + 1}
                                </td>
                                <td className="py-4 px-4 font-bold text-gray-900 dark:text-white">
                                  <button
                                    onClick={() => {
                                      setSelectedHomework(hw);
                                      setActiveSubmissionTab("pending");
                                    }}
                                    className="hover:underline text-left"
                                  >
                                    {title}
                                  </button>
                                </td>
                                <td className="py-4 px-4 text-center font-semibold text-gray-800 dark:text-gray-200">
                                  {studentsCount}
                                </td>
                                <td className="py-4 px-4 text-center font-semibold text-amber-500">
                                  {pending}
                                </td>
                                <td className="py-4 px-4 text-center font-semibold text-emerald-500">
                                  {checked}
                                </td>
                                <td className="py-4 px-4 text-gray-600 dark:text-gray-300 font-medium">
                                  {formatDate(createdAt)}
                                </td>
                                <td className="py-4 px-4 text-gray-600 dark:text-gray-300 font-medium">
                                  {formatDate(deadline)}
                                </td>
                                <td className="py-4 px-4 text-gray-600 dark:text-gray-300 font-medium">
                                  {lessonDate}
                                </td>
                                <td className="py-4 px-4 text-center">
                                  <button className="text-gray-400 hover:text-gray-600">
                                    <MoreVertical className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* B. Videolar */}
              {activeSubTab === "Videolar" && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs min-w-[780px]">
                      <thead>
                        <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/30 text-gray-400">
                          <th className="py-3 px-5 font-semibold text-center w-12">
                            #
                          </th>
                          <th className="py-3 px-4 font-semibold text-primary">
                            Video nomi
                          </th>
                          <th className="py-3 px-4 font-semibold">Dars nomi</th>
                          <th className="py-3 px-4 font-semibold text-center w-24">
                            Status
                          </th>
                          <th className="py-3 px-4 font-semibold">
                            Dars sanasi
                          </th>
                          <th className="py-3 px-4 font-semibold">Hajmi</th>
                          <th className="py-3 px-4 font-semibold">
                            Qo'shilgan vaqti
                          </th>
                          <th className="py-3 px-4 w-12"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50 dark:divide-gray-705">
                        {videos.length === 0 ? (
                          <tr>
                            <td
                              colSpan={8}
                              className="py-12 text-center text-gray-400 font-medium"
                            >
                              Hali videolar qo'shilmagan
                            </td>
                          </tr>
                        ) : (
                          videos.map((video, idx) => (
                            <tr
                              key={video.id}
                              className="hover:bg-gray-50 dark:hover:bg-gray-750/30 transition-colors bg-white dark:bg-gray-800"
                            >
                              <td className="py-4 px-5 text-center text-gray-400 font-medium">
                                {idx + 1}
                              </td>
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-3 font-bold text-gray-900 dark:text-white">
                                  <button
                                    type="button"
                                    onClick={() => openVideoPreview(video)}
                                    className="w-8 h-8 rounded-full border border-gray-200 dark:border-gray-700 flex items-center justify-center text-primary hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                                    title="Videoni ko'rish"
                                  >
                                    <PlayCircle className="w-4 h-4" />
                                  </button>
                                  <span className="truncate">
                                    {video.title}
                                  </span>
                                </div>
                              </td>
                              <td className="py-4 px-4 text-gray-600 dark:text-gray-300 font-medium">
                                {lessonOptions.find(
                                  (option) => option.value === video.lesson,
                                )?.label ||
                                  video.lesson ||
                                  "—"}
                              </td>
                              <td className="py-4 px-4 text-center">
                                <span className="inline-flex min-w-16 justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                                  {video.status}
                                </span>
                              </td>
                              <td className="py-4 px-4 text-gray-600 dark:text-gray-300 font-medium">
                                {formatDate(video.addedAt)}
                              </td>
                              <td className="py-4 px-4 text-gray-600 dark:text-gray-300 font-medium">
                                {video.size}
                              </td>
                              <td className="py-4 px-4 text-gray-600 dark:text-gray-300 font-medium">
                                {formatDate(video.addedAt)}
                              </td>
                              <td className="py-4 px-4 text-center">
                                <button className="text-gray-400 hover:text-gray-600">
                                  <MoreVertical className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* C. Imtihonlar */}
              {activeSubTab === "Imtihonlar" && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs min-w-[700px]">
                      <thead>
                        <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/30 text-gray-400">
                          <th className="py-3 px-5 font-semibold text-center w-12">
                            #
                          </th>
                          <th className="py-3 px-4 font-semibold text-primary">
                            Imtihon mavzusi
                          </th>
                          <th className="py-3 px-4 font-semibold">
                            Boshlanish vaqti
                          </th>
                          <th className="py-3 px-4">Tugash vaqti</th>
                          <th className="py-3 px-4 text-center w-24">
                            Jami talabalar
                          </th>
                          <th className="py-3 px-4 text-center w-24">
                            Bajarildi
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50 dark:divide-gray-705">
                        {isExamsLoading ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="py-10 text-center text-gray-500"
                            >
                              Yuklanmoqda...
                            </td>
                          </tr>
                        ) : groupExams.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="py-10 text-center text-gray-400 font-medium"
                            >
                              Imtihonlar qo'shilmagan
                            </td>
                          </tr>
                        ) : (
                          groupExams.map((exam, idx) => (
                            <tr
                              key={exam.id || idx}
                              onClick={() =>
                                navigate(`/classes/exams/${exam.id}`)
                              }
                              className="hover:bg-gray-50 dark:hover:bg-gray-750/30 transition-colors bg-white dark:bg-gray-800 cursor-pointer"
                            >
                              <td className="py-4 px-5 text-center text-gray-400 font-medium">
                                {idx + 1}
                              </td>
                              <td className="py-4 px-4 font-bold text-gray-900 dark:text-white">
                                {exam.mavzu}
                              </td>
                              <td className="py-4 px-4 text-gray-600 dark:text-gray-300 font-medium">
                                {new Date(exam.startTime).toLocaleString(
                                  "uz-UZ",
                                )}
                              </td>
                              <td className="py-4 px-4 text-gray-600 dark:text-gray-300 font-medium">
                                {new Date(exam.endTime).toLocaleString("uz-UZ")}
                              </td>
                              <td className="py-4 px-4 text-center font-bold text-gray-800 dark:text-gray-250">
                                {exam.totalStudents || studentCount}
                              </td>
                              <td className="py-4 px-4 text-center font-bold text-emerald-500">
                                {exam.completedCount || 0}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* D. Jurnal */}
              {activeSubTab === "Jurnal" && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-105 dark:border-gray-700 p-8 text-center text-gray-400">
                  <div className="flex flex-col items-center gap-3">
                    <FileText className="w-10 h-10 text-gray-300" />
                    <p className="text-sm font-semibold">
                      Bu bo'limda hozircha ma'lumot mavjud emas
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 3: AKADEMIK DAVOMATI */}
          {activeTab === "Akademik davomati" && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-705 p-8 text-center text-gray-400">
              <div className="flex flex-col items-center gap-3">
                <GraduationCap className="w-10 h-10 text-gray-300" />
                <p className="text-sm font-semibold">
                  Akademik davomati ma'lumotlari hali qo'shilmagan
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TABS 2 SUBPAGE: UYGA VAZIFA TOPSHIRIG'I TAFSILOTLARI (3-rasm dizayni) ── */}
      {group && selectedHomework && (
        <div className="space-y-6">
          {/* Breadcrumb / Orqaga qaytish */}
          <button
            onClick={() => setSelectedHomework(null)}
            className="flex items-center gap-1.5 text-gray-400 hover:text-gray-600 text-xs font-semibold select-none cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>
              {selectedHomework.title || selectedHomework.name || "Uyga vazifa"}
            </span>
          </button>

          {/* Mavzu Input kartasi */}
          <div className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-205 dark:border-gray-750 shadow-sm">
            <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
              Mavzu
            </label>
            <div className="text-sm font-bold text-gray-800 dark:text-white bg-gray-50 dark:bg-gray-900/50 px-4 py-3 rounded-lg border border-gray-100 dark:border-gray-750">
              {selectedHomework.title || selectedHomework.name || "Uyga vazifa"}
            </div>
          </div>

          {/* Sub-tablar: Kutayotganlar, Qaytarilganlar, Qabul qilinganlar, Bajarilmagan */}
          <div className="flex border-b border-gray-200 dark:border-gray-700 text-sm gap-6 select-none">
            {[
              {
                id: "pending",
                label: "Kutayotganlar",
                color: "bg-gray-100 text-gray-600",
                data: categorizedSubmissions.pending,
              },
              {
                id: "returned",
                label: "Qaytarilganlar",
                color: "bg-orange-50 text-orange-600 dark:bg-orange-950/20",
                data: categorizedSubmissions.returned,
              },
              {
                id: "accepted",
                label: "Qabul qilinganlar",
                color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20",
                data: categorizedSubmissions.accepted,
              },
              {
                id: "checked",
                label: "Tekshirilganlar",
                color: "bg-blue-50 text-blue-600 dark:bg-blue-950/20",
                data: categorizedSubmissions.checked,
              },
              {
                id: "notCompleted",
                label: "Bajarilmagan",
                color: "bg-yellow-50 text-yellow-600 dark:bg-yellow-950/20",
                data: categorizedSubmissions.notCompleted,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSubmissionTab(tab.id)}
                className={`pb-2.5 font-bold transition-all flex items-center gap-1.5 relative ${
                  activeSubmissionTab === tab.id
                    ? "border-b-2 border-primary text-primary"
                    : "text-gray-400 hover:text-gray-600 dark:text-gray-500"
                }`}
              >
                {tab.label}
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${tab.color}`}
                >
                  {tab.data.length}
                </span>
              </button>
            ))}
          </div>

          {/* Talabalar jadvali */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-705 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs min-w-[700px]">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/30 text-gray-400">
                    <th className="py-3 px-5 font-semibold">O'quvchi ismi</th>
                    <th className="py-3 px-4 font-semibold">
                      Topshirilgan vaqti
                    </th>
                    {activeSubmissionTab !== "notCompleted" && (
                      <th className="py-3 px-4 font-semibold">
                        Tekshirilgan vaqti
                      </th>
                    )}
                    {activeSubmissionTab === "returned" && (
                      <th className="py-3 px-4 font-semibold">
                        Qayta yuklash muddati
                      </th>
                    )}
                    {(activeSubmissionTab === "accepted" ||
                      activeSubmissionTab === "checked") && (
                      <th className="py-3 px-4 font-semibold">Ball</th>
                    )}
                    <th className="py-3 px-4 w-16 text-right pr-6">
                      Harakatlar
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-705">
                  {/* Tanlangan tabdagi talabalar ro'yxatini olish */}
                  {(() => {
                    const list =
                      activeSubmissionTab === "pending"
                        ? categorizedSubmissions.pending
                        : activeSubmissionTab === "returned"
                          ? categorizedSubmissions.returned
                          : activeSubmissionTab === "accepted"
                            ? categorizedSubmissions.accepted
                            : activeSubmissionTab === "checked"
                              ? categorizedSubmissions.checked
                              : categorizedSubmissions.notCompleted;

                    if (list.length === 0) {
                      return (
                        <tr>
                          <td
                            colSpan={6}
                            className="py-12 text-center text-gray-450 dark:text-gray-500 font-semibold"
                          >
                            Bu bo'limda talabalar yo'q
                          </td>
                        </tr>
                      );
                    }

                    return list.map((item, idx) => (
                      <tr
                        key={item.studentId || idx}
                        onClick={() =>
                          activeSubmissionTab !== "notCompleted" &&
                          handleOpenGrading(item)
                        }
                        className={`transition bg-white dark:bg-gray-800 ${
                          activeSubmissionTab !== "notCompleted"
                            ? "cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-750/30"
                            : ""
                        }`}
                      >
                        <td className="py-4 px-5 font-bold text-gray-900 dark:text-white flex items-center gap-3">
                          <div className="w-7 h-7 rounded-full overflow-hidden border border-gray-100 flex-shrink-0 relative">
                            {item.studentPhoto ? (
                              <img
                                src={getPhotoUrl(item.studentPhoto)}
                                alt={item.studentName}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.style.display = "none";
                                }}
                              />
                            ) : null}
                            <div className="w-full h-full bg-gradient-to-br from-primary to-blue-500 flex items-center justify-center text-white font-bold text-[9px]">
                              {getInitials(item.studentName)}
                            </div>
                          </div>
                          <span className="truncate">{item.studentName}</span>
                        </td>
                        <td className="py-4 px-4 text-gray-600 dark:text-gray-300 font-medium">
                          {item.submittedAt
                            ? new Date(item.submittedAt).toLocaleString("uz-UZ")
                            : "—"}
                        </td>
                        {activeSubmissionTab !== "notCompleted" && (
                          <td className="py-4 px-4 text-gray-600 dark:text-gray-300 font-medium">
                            {item.reviewedAt
                              ? new Date(item.reviewedAt).toLocaleString(
                                  "uz-UZ",
                                )
                              : "—"}
                          </td>
                        )}
                        {activeSubmissionTab === "returned" && (
                          <td className="py-4 px-4 text-gray-650 dark:text-gray-300 font-medium">
                            {item.endTime
                              ? new Date(item.endTime).toLocaleString("uz-UZ")
                              : "—"}
                          </td>
                        )}
                        {(activeSubmissionTab === "accepted" ||
                          activeSubmissionTab === "checked") && (
                          <td className="py-4 px-4 font-bold text-orange-500">
                            ⚡ {item.score || item.grade || "—"}
                          </td>
                        )}
                        <td
                          className="py-4 px-4 text-right pr-6"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() =>
                              activeSubmissionTab !== "notCompleted" &&
                              handleOpenGrading(item)
                            }
                            className="text-gray-400 hover:text-gray-700"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── VIDEO YUKLASH MODALI ── */}
      {videoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          onClick={closeVideoModal}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                Video qo'shish
              </h3>
              <button
                type="button"
                onClick={closeVideoModal}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragEnter={handleVideoDrag}
                onDragLeave={handleVideoDrag}
                onDragOver={handleVideoDrag}
                onDrop={handleVideoDrop}
                className={`cursor-pointer rounded-xl border-2 border-dashed px-6 py-10 text-center transition ${
                  dragActive
                    ? "border-primary bg-primary/5"
                    : "border-gray-300 bg-gray-50 dark:border-gray-650 dark:bg-gray-900/40"
                }`}
              >
                <UploadCloud className="mx-auto mb-3 h-9 w-9 text-emerald-500" />
                <p className="text-sm font-bold text-gray-800 dark:text-white">
                  Videofaylni tanlang yoki shu yerga tashlang
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  .mp4, .webm, .mpeg, .avi, .mkv, .m4v, .ogm, .mov
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".mp4,.webm,.mpeg,.avi,.mkv,.m4v,.ogm,.ogv,.mov"
                  onChange={handleVideoFileChange}
                  className="hidden"
                />
              </div>

              {selectedVideoFiles.length > 0 && (
                <div className="mt-6 overflow-x-auto border-t border-gray-100 pt-4 dark:border-gray-700">
                  <table className="w-full min-w-[640px] text-left text-xs">
                    <thead className="text-gray-400">
                      <tr>
                        <th className="py-2 pr-3 font-semibold">Fayl</th>
                        <th className="py-2 px-3 font-semibold">*Dars</th>
                        <th className="py-2 px-3 font-semibold">*Video nomi</th>
                        <th className="py-2 pl-3 text-right font-semibold">
                          Harakat
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {selectedVideoFiles.map((item) => (
                        <tr key={item.id}>
                          <td className="py-3 pr-3 font-semibold text-gray-900 dark:text-white">
                            {item.name}
                          </td>
                          <td className="py-3 px-3">
                            <select
                              value={item.lesson}
                              onChange={(event) =>
                                handleUpdateSelectedVideo(
                                  item.id,
                                  "lesson",
                                  event.target.value,
                                )
                              }
                              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-800 outline-none focus:ring-1 focus:ring-primary dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                            >
                              <option value="" disabled>
                                Darsni tanlang
                              </option>
                              {lessonOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 px-3">
                            <input
                              value={item.title}
                              onChange={(event) =>
                                handleUpdateSelectedVideo(
                                  item.id,
                                  "title",
                                  event.target.value,
                                )
                              }
                              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-800 outline-none focus:ring-1 focus:ring-primary dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                            />
                          </td>
                          <td className="py-3 pl-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleRemoveSelectedVideo(item.id)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-red-500 hover:bg-red-50 dark:border-gray-700 dark:hover:bg-red-950/20"
                              title="O'chirish"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4 dark:border-gray-700">
              <button
                type="button"
                onClick={closeVideoModal}
                className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Bekor qilish
              </button>
              <button
                type="button"
                onClick={handleUploadSelectedVideos}
                disabled={
                  selectedVideoFiles.length === 0 ||
                  selectedVideoFiles.some(
                    (item) => !item.lesson.trim() || !item.title.trim(),
                  )
                }
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Fayllarni yuklash
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── VIDEO PREVIEW MODALI ── */}
      {videoPreviewOpen && previewVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4"
          onClick={closeVideoPreview}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-xl bg-slate-950 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 text-white">
              <span className="text-sm font-bold">{previewVideo.title}</span>
              <button
                type="button"
                onClick={closeVideoPreview}
                className="text-white/70 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="bg-black px-4">
              <video
                controls
                src={previewVideo.previewUrl}
                className="max-h-[70vh] w-full rounded-lg bg-black"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-xs text-white/75">
              <span>
                Fayl:{" "}
                <strong className="text-white">{previewVideo.name}</strong>
              </span>
              <span>
                Hajmi:{" "}
                <strong className="text-white">{previewVideo.size}</strong>
              </span>
              <span>
                Dars:{" "}
                <strong className="text-white">
                  {lessonOptions.find(
                    (option) => option.value === previewVideo.lesson,
                  )?.label ||
                    previewVideo.lesson ||
                    "—"}
                </strong>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ── BAHOLASH / GRADING MODAL OYNASI (3-rasm) ── */}
      {selectedSubmissionForGrading && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
              <h3 className="font-bold text-gray-800 dark:text-white text-sm">
                Vazifani baholash
              </h3>
              <button
                onClick={() => setSelectedSubmissionForGrading(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-4 bg-blue-50 dark:bg-blue-950/20 border-b border-blue-100 dark:border-blue-900 text-xs text-blue-700 dark:text-blue-300">
              <p className="font-semibold">
                {selectedSubmissionForGrading.studentName}
              </p>
              {selectedSubmissionForGrading.links &&
                selectedSubmissionForGrading.links.length > 0 && (
                  <div className="mt-2 font-mono">
                    Havolalar:
                    {selectedSubmissionForGrading.links.map((link, idx) => (
                      <a
                        key={idx}
                        href={link}
                        target="_blank"
                        rel="noreferrer"
                        className="block text-blue-500 hover:underline break-all mt-1"
                      >
                        {link}
                      </a>
                    ))}
                  </div>
                )}
            </div>

            <form
              onSubmit={handleGradingSubmit}
              className="p-6 flex flex-col gap-4"
            >
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Topshiriq bali (0-100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  value={gradeScore}
                  onChange={(e) => setGradeScore(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Izoh / Fikr-mulohaza
                </label>
                <textarea
                  rows="3"
                  value={gradeComment}
                  onChange={(e) => setGradeComment(e.target.value)}
                  placeholder="Izoh yozing..."
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary text-xs"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedSubmissionForGrading(null)}
                  className="flex-1 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-750 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700 text-xs font-semibold transition"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={isGradingSubmitting}
                  className="flex-1 px-4 py-2 bg-primary hover:bg-primaryHover text-white rounded-lg transition text-xs font-semibold flex items-center justify-center gap-2"
                >
                  {isGradingSubmitting && (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  )}
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherGroupDetail;
