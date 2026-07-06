import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query"; // React Query qo'shildi
import { mockApi } from "../services/mockApi"; // MockApi import qilindi
import {
  KeyboardArrowLeftOutlined,
  BarChartOutlined,
  CloseOutlined,
  ChevronLeftOutlined,
  ChevronRightOutlined,
  MoreVertOutlined,
  PersonOutlined,
  AccessTimeOutlined,
  CheckCircleOutlined,
  AddOutlined,
  AddCircleOutlineOutlined,
  PlayCircleOutlineOutlined,
  DeleteOutlined,
} from "@mui/icons-material";

var TABS = ["Ma'lumotlar", "Guruh darsliklari", "Akademik davomati"];

var calendarDays = [
  { day: "May", num: "2", active: true },
  { day: "May", num: "5", active: true },
  { day: "May", num: "7", active: true },
  { day: "May", num: "9", active: true },
  { day: "May", num: "12", active: true },
  { day: "May", num: "14", active: true },
  { day: "May", num: "16", active: true },
  { day: "May", num: "19", active: false },
  { day: "May", num: "21", active: false },
  { day: "May", num: "23", active: false },
  { day: "May", num: "26", active: false },
  { day: "May", num: "28", active: false },
  { day: "May", num: "30", active: false },
];

var BASE = "https://najot-edu.softwareengineer.uz/api/v1";

function GroupDetail() {
  var navigate = useNavigate();
  var params = useParams();
  var id = params.id;
  var [activeTab, setActiveTab] = useState("Guruh darsliklari"); // Standart holda Guruh darsliklari ochilishi uchun
  var [activeSubTab, setActiveSubTab] = useState("Imtihonlar"); // 1-rasmga mos holda Imtihonlar tanlangan turadi
  var [group, setGroup] = useState(null);
  var [students, setStudents] = useState([]);
  var [homeworks, setHomeworks] = useState([]);
  var [homeworksLoading, setHomeworksLoading] = useState(false);
  var [loading, setLoading] = useState(true);
  var [error, setError] = useState(null);
  var [videoModalOpen, setVideoModalOpen] = useState(false);
  var [videoPreviewOpen, setVideoPreviewOpen] = useState(false);
  var [previewVideo, setPreviewVideo] = useState(null);
  var [selectedVideoFiles, setSelectedVideoFiles] = useState([]);
  var [videos, setVideos] = useState([]);
  var [dragActive, setDragActive] = useState(false);
  var fileInputRef = useRef(null);

  // GURUHGA TEGISHLI IMTIHONLARNI MOCK API'DAN REAL VAQTDA YUKLASH (React Query)
  const { data: groupExams = [], isLoading: examsLoading } = useQuery({
    queryKey: ["exams", id],
    queryFn: () => mockApi.getExams(id),
  });

  var allowedVideoExtensions = /\.(mp4|webm|mpeg|avi|mkv|m4v|ogm|mov|ogv)$/i;
  var allowedVideoTypes = [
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

  var formatSize = function (bytes) {
    if (!bytes) return "0 MB";
    var mb = bytes / 1024 / 1024;
    return mb.toFixed(2) + " MB";
  };

  var formatDate = function (date) {
    if (!date) return "-";
    var d = new Date(date);
    if (Number.isNaN(d.getTime())) return date;
    var monthNames = [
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
    return (
      d.getDate().toString().padStart(2, "0") +
      " " +
      monthNames[d.getMonth()] +
      ", " +
      d.getFullYear()
    );
  };

  var handleSelectedFiles = function (files) {
    if (!files || !files.length) return;
    var incoming = Array.from(files).filter(function (file) {
      return (
        allowedVideoExtensions.test(file.name) ||
        allowedVideoTypes.includes(file.type)
      );
    });
    if (!incoming.length) return;

    var newFiles = incoming.map(function (file, index) {
      var id =
        String(Date.now()) +
        "-" +
        index +
        "-" +
        Math.random().toString(36).slice(2);
      return {
        id: id,
        file: file,
        name: file.name,
        lesson: "",
        title: file.name,
        previewUrl: URL.createObjectURL(file),
        size: formatSize(file.size),
        addedAt: new Date(),
        status: "Tayyor",
      };
    });

    setSelectedVideoFiles(function (prev) {
      return prev.concat(newFiles);
    });
  };

  var handleFileChange = function (e) {
    if (e.target.files && e.target.files.length) {
      handleSelectedFiles(e.target.files);
      e.target.value = "";
    }
  };

  var handleDrag = function (e) {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  var handleDrop = function (e) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length) {
      handleSelectedFiles(e.dataTransfer.files);
    }
  };

  var handleRemoveSelectedFile = function (id) {
    setSelectedVideoFiles(function (prev) {
      return prev.filter(function (item) {
        return item.id !== id;
      });
    });
  };

  var handleUpdateSelectedFile = function (id, field, value) {
    setSelectedVideoFiles(function (prev) {
      return prev.map(function (item) {
        if (item.id !== id) return item;
        return { ...item, [field]: value };
      });
    });
  };

  var handleUploadSelectedFiles = function () {
    if (!selectedVideoFiles.length) return;
    var ready = selectedVideoFiles.filter(function (item) {
      return item.lesson.trim() && item.title.trim();
    });
    if (!ready.length) return;

    setVideos(function (prev) {
      return prev.concat(ready);
    });
    setSelectedVideoFiles([]);
    setVideoModalOpen(false);
  };

  var openVideoPreview = function (video) {
    setPreviewVideo(video);
    setVideoPreviewOpen(true);
  };

  var closeVideoPreview = function () {
    setVideoPreviewOpen(false);
    setPreviewVideo(null);
  };

  var openVideoModal = function () {
    setVideoModalOpen(true);
    setDragActive(false);
    setSelectedVideoFiles([]);
  };

  var closeVideoModal = function () {
    setVideoModalOpen(false);
    setDragActive(false);
    setSelectedVideoFiles([]);
  };

  var lessonOptions = (
    group && group.schedules
      ? group.schedules.map(function (schedule, index) {
          return {
            value: String(index + 1),
            label:
              schedule.title ||
              schedule.name ||
              schedule.teacher_name ||
              "Dars " + (index + 1),
          };
        })
      : []
  ).concat([
    { value: "1", label: "Dars 1" },
    { value: "2", label: "Dars 2" },
  ]);

  useEffect(
    function () {
      var token = localStorage.getItem("accessToken");
      if (!token) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setError("Token topilmadi");
        setLoading(false);
        return;
      }

      var headers = { Authorization: "Bearer " + token };

      Promise.allSettled([
        fetch(BASE + "/groups/" + id, { headers: headers }),
        fetch(BASE + "/groups/one/" + id, { headers: headers }),
      ])
        .then(function (results) {
          var successResult = null;
          var promises = [];

          results.forEach(function (result) {
            if (result.status === "fulfilled" && result.value.ok) {
              promises.push(
                result.value.json().then(function (data) {
                  if (!successResult && data) {
                    successResult = data;
                  }
                }),
              );
            }
          });

          return Promise.all(promises).then(function () {
            return successResult;
          });
        })
        .then(function (data) {
          if (data) {
            setGroup(data);
          } else {
            setError("Guruh topilmadi");
          }
          setLoading(false);
        })
        .catch(function (err) {
          setError("Xatolik: " + err.message);
          setLoading(false);
        });

      fetch(BASE + "/groups/one/students/" + id, { headers: headers })
        .then(function (r) {
          return r.ok ? r.json() : [];
        })
        .then(function (data) {
          if (Array.isArray(data)) setStudents(data);
          else if (data && data.students) setStudents(data.students);
        })
        .catch(function () {});

      setHomeworksLoading(true);
      fetch(BASE + "/homework/" + id, { headers: headers })
        .then(function (r) {
          return r.ok ? r.json() : [];
        })
        .then(function (data) {
          var list = Array.isArray(data)
            ? data
            : data.data || data.homeworks || [];
          setHomeworks(list);
          setHomeworksLoading(false);
        })
        .catch(function () {
          setHomeworksLoading(false);
        });
    },
    [id],
  );

  if (loading) {
    return React.createElement(
      "div",
      {
        style: {
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "300px",
        },
      },
      React.createElement(
        "p",
        { style: { color: "#6b7280", fontSize: "14px" } },
        "Yuklanmoqda...",
      ),
    );
  }

  if (error || !group) {
    return React.createElement(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "300px",
          gap: "12px",
        },
      },
      React.createElement(
        "p",
        { style: { color: "#ef4444", fontSize: "14px" } },
        error || "Guruh topilmadi",
      ),
      React.createElement(
        "button",
        {
          onClick: function () {
            navigate("/classes");
          },
          style: {
            padding: "8px 16px",
            background: "#7c4dff",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "13px",
          },
        },
        "Orqaga qaytish",
      ),
    );
  }

  var groupName = group.name || group.group_name || "Guruh";
  var isActive = group.is_active !== false;
  var teacherName = "Noma'lum";
  if (group.teachers && group.teachers.length > 0) {
    teacherName =
      group.teachers[0].full_name || group.teachers[0].name || "Noma'lum";
  }
  var courseName = "-";
  if (group.course && typeof group.course === "object") {
    courseName = group.course.name || "-";
  } else if (group.course_name) {
    courseName = group.course_name;
  } else if (typeof group.course === "string") {
    courseName = group.course;
  }
  var maxStudents = group.max_student || group.max_students || 20;
  var currentStudents =
    students.length || (group.students ? group.students.length : 0);
  var totalLessons = group.total_lessons || 20;
  var duration = group.duration || group.duration_month || 6;

  var paramsList = [
    { label: "Kurs:", value: String(courseName) },
    { label: "O'rta yosh:", value: String(group.average_age || 21) },
    { label: "O'quvchilar sig'imi:", value: String(maxStudents) },
    { label: "Mavjud o'quvchilar:", value: String(currentStudents) },
    { label: "O'quv oyidagi darslar soni:", value: String(totalLessons) },
    { label: "Kurs davomiyligi (oy):", value: String(duration) },
    { label: "Jami darslar soni:", value: String(totalLessons) },
  ];

  var schedules = group.schedules || [];

  return (
    <div style={{ minHeight: "100%", background: "#f1f5f9", padding: "16px" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "24px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button
            onClick={function () {
              navigate("/classes");
            }}
            style={{
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "8px",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              color: "#1a1a2e",
            }}
          >
            <KeyboardArrowLeftOutlined style={{ fontSize: 22 }} />
          </button>
          <h1
            style={{
              margin: 0,
              fontSize: "22px",
              fontWeight: 700,
              color: "#1a1a2e",
            }}
          >
            {groupName}
          </h1>
          <span
            style={{
              padding: "3px 10px",
              borderRadius: "6px",
              background: isActive ? "#dcfce7" : "#fee2e2",
              color: isActive ? "#16a34a" : "#ef4444",
              fontSize: "12px",
              fontWeight: 700,
            }}
          >
            {isActive ? "Aktiv" : "Arxiv"}
          </span>
        </div>
        <button
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "9px 16px",
            background: "white",
            border: "1px solid #e5e7eb",
            borderRadius: "10px",
            fontSize: "13px",
            fontWeight: 600,
            color: "#374151",
            cursor: "pointer",
            boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
          }}
        >
          <BarChartOutlined style={{ fontSize: 18, color: "#6b7280" }} />
          Statistika
        </button>
      </div>

      {/* Tabs */}
      <div
        style={{
          display: "flex",
          borderBottom: "1px solid #e5e7eb",
          marginBottom: "24px",
        }}
      >
        {TABS.map(function (tab) {
          var active = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={function () {
                setActiveTab(tab);
              }}
              style={{
                marginRight: "32px",
                paddingBottom: "14px",
                background: "transparent",
                border: "none",
                borderBottom: active
                  ? "2.5px solid #7c4dff"
                  : "2.5px solid transparent",
                fontSize: "14.5px",
                fontWeight: 600,
                cursor: "pointer",
                color: active ? "#7c4dff" : "#6b7280",
                outline: "none",
              }}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Ma'lumotlar Tab */}
      {activeTab === "Ma'lumotlar" && (
        <div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "20px",
              marginBottom: "20px",
            }}
          >
            <div
              style={{
                background: "white",
                borderRadius: "12px",
                boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  background: "#3b7cf7",
                  padding: "13px 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span
                  style={{ color: "white", fontWeight: 700, fontSize: "14px" }}
                >
                  Guruh mentorlari
                </span>
                <CloseOutlined
                  style={{
                    fontSize: 17,
                    color: "rgba(255,255,255,0.75)",
                    cursor: "pointer",
                  }}
                />
              </div>
              <div style={{ padding: "24px" }}>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    width: "fit-content",
                  }}
                >
                  <div
                    style={{
                      width: "62px",
                      height: "62px",
                      borderRadius: "50%",
                      overflow: "hidden",
                      border: "2px solid #e5e7eb",
                      marginBottom: "8px",
                    }}
                  >
                    <img
                      src={
                        "https://ui-avatars.com/api/?name=" +
                        encodeURIComponent(teacherName) +
                        "&background=1a1a2e&color=fff&size=128"
                      }
                      alt={teacherName}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  </div>
                  <span
                    style={{
                      color: "#10b981",
                      fontWeight: 700,
                      fontSize: "12px",
                      marginBottom: "2px",
                    }}
                  >
                    Teacher
                  </span>
                  <span
                    style={{
                      color: "#1a1a2e",
                      fontWeight: 700,
                      fontSize: "13.5px",
                    }}
                  >
                    {teacherName}
                  </span>
                </div>
              </div>
            </div>

            <div
              style={{
                background: "white",
                borderRadius: "12px",
                boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  background: "#3b7cf7",
                  padding: "13px 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span
                  style={{ color: "white", fontWeight: 700, fontSize: "14px" }}
                >
                  Parametrlar
                </span>
                <CloseOutlined
                  style={{
                    fontSize: 17,
                    color: "rgba(255,255,255,0.75)",
                    cursor: "pointer",
                  }}
                />
              </div>
              <div style={{ padding: "20px" }}>
                {paramsList.map(function (p, i) {
                  return (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "9px 0",
                        fontSize: "13.5px",
                        borderBottom:
                          i < paramsList.length - 1
                            ? "1px solid #f3f4f6"
                            : "none",
                      }}
                    >
                      <span style={{ color: "#6b7280", fontWeight: 500 }}>
                        {p.label}
                      </span>
                      <span style={{ color: "#1a1a2e", fontWeight: 700 }}>
                        {p.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div
            style={{
              background: "white",
              borderRadius: "12px",
              boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
              padding: "24px",
            }}
          >
            <h2
              style={{
                fontSize: "16.5px",
                fontWeight: 700,
                color: "#1a1a2e",
                marginBottom: "20px",
                marginTop: 0,
              }}
            >
              Dars jadvali
            </h2>
            <div
              style={{ borderTop: "1px solid #f1f1f5", marginBottom: "24px" }}
            >
              {schedules.length > 0 ? (
                schedules.map(function (s, i) {
                  return (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        padding: "14px 0",
                        borderBottom: "1px solid #f1f1f5",
                        fontSize: "13px",
                        gap: "16px",
                      }}
                    >
                      <span
                        style={{
                          minWidth: "160px",
                          fontWeight: 700,
                          color: "#3b7cf7",
                          cursor: "pointer",
                        }}
                      >
                        {s.teacher_name || s.teacher || teacherName}
                      </span>
                      <span
                        style={{
                          minWidth: "110px",
                          color: "#4b5563",
                          fontWeight: 500,
                        }}
                      >
                        {s.days || s.week_days || "Du/Se/Ch/Pa/Ju"}
                      </span>
                      <span
                        style={{
                          minWidth: "160px",
                          color: "#4b5563",
                          fontWeight: 500,
                        }}
                      >
                        {(s.start_time || "09:30") +
                          " dan - " +
                          (s.end_time || "12:30") +
                          " gacha"}
                      </span>
                      <span
                        style={{
                          minWidth: "180px",
                          color: "#4b5563",
                          fontWeight: 500,
                        }}
                      >
                        {(s.start_date || "") + " - " + (s.end_date || "")}
                      </span>
                      <span
                        style={{
                          color: "#4b5563",
                          fontWeight: 500,
                          marginLeft: "auto",
                        }}
                      >
                        {s.room_name || s.room || ""}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div
                  style={{
                    padding: "14px 0",
                    color: "#9ca3af",
                    fontSize: "13px",
                  }}
                >
                  Dars jadvali hali qo'shilmagan
                </div>
              )}
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginBottom: "32px",
              }}
            >
              <button
                style={{
                  padding: "8px 20px",
                  background: "white",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "#4b5563",
                  cursor: "pointer",
                }}
              >
                Yana ko'rsatish (9)
              </button>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "20px",
              }}
            >
              <button
                style={{
                  width: "32px",
                  height: "32px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "50%",
                  border: "1px solid #e5e7eb",
                  background: "white",
                  cursor: "pointer",
                  color: "#6b7280",
                }}
              >
                <ChevronLeftOutlined style={{ fontSize: 18 }} />
              </button>
              <span
                style={{ fontSize: "14px", fontWeight: 700, color: "#1a1a2e" }}
              >
                1-o'quv oyi
              </span>
              <button
                style={{
                  width: "32px",
                  height: "32px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "50%",
                  border: "1px solid #e5e7eb",
                  background: "white",
                  cursor: "pointer",
                  color: "#6b7280",
                }}
              >
                <ChevronRightOutlined style={{ fontSize: 18 }} />
              </button>
            </div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                marginBottom: "28px",
              }}
            >
              {calendarDays.map(function (c, i) {
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "44px",
                      height: "50px",
                      borderRadius: "8px",
                      fontSize: "11.5px",
                      fontWeight: 700,
                      border: "1px solid " + (c.active ? "#cbd5e1" : "#e5e7eb"),
                      background: c.active ? "#e2e8f0" : "white",
                      color: c.active ? "#475569" : "#9ca3af",
                      userSelect: "none",
                    }}
                  >
                    <span>{c.day}</span>
                    <span>{c.num}</span>
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <button
                style={{
                  padding: "9px 24px",
                  background: "white",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "#4b5563",
                  cursor: "pointer",
                }}
              >
                Barchasini ko'rish
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "Guruh darsliklari" && (
        <div>
          {/* Sub header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "24px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: "17px",
                  fontWeight: 700,
                  color: "#1a1a2e",
                }}
              >
                Guruh darsliklari
              </h2>
              <div
                style={{
                  display: "flex",
                  gap: "0",
                  background: "#f3f4f6",
                  borderRadius: "8px",
                  padding: "3px",
                }}
              >
                {["Uyga vazifa", "Videolar", "Imtihonlar", "Jurnal"].map(
                  function (st) {
                    var isAct = activeSubTab === st;
                    return (
                      <button
                        key={st}
                        onClick={function () {
                          setActiveSubTab(st);
                        }}
                        style={{
                          padding: "7px 16px",
                          borderRadius: "6px",
                          border: "none",
                          fontSize: "13px",
                          fontWeight: 600,
                          cursor: "pointer",
                          background: isAct ? "#1a1a2e" : "transparent",
                          color: isAct ? "white" : "#6b7280",
                          transition: "all 0.2s",
                        }}
                      >
                        {st}
                      </button>
                    );
                  },
                )}
              </div>
            </div>

            <button
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "9px 20px",
                background: "#00b96b",
                border: "none",
                borderRadius: "10px",
                fontSize: "13px",
                fontWeight: 600,
                color: "white",
                cursor: "pointer",
              }}
              onClick={function () {
                if (activeSubTab === "Videolar") {
                  openVideoModal();
                } else if (activeSubTab === "Imtihonlar") {
                  navigate(`/classes/${id}/exam/make`);
                } else {
                  navigate(`/classes/${id}/homework/create`);
                }
              }}
            >
              <AddOutlined style={{ fontSize: 18 }} />
              Qo'shish
            </button>
          </div>

          {activeSubTab === "Uyga vazifa" && (
            <div
              style={{
                background: "white",
                borderRadius: "12px",
                boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
                overflow: "hidden",
              }}
            >
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "13px",
                }}
              >
                <thead>
                  <tr style={{ borderBottom: "1px solid #f1f1f5" }}>
                    <th
                      style={{
                        padding: "14px 20px",
                        textAlign: "left",
                        fontWeight: 600,
                        color: "#9ca3af",
                        fontSize: "12.5px",
                        width: "50px",
                      }}
                    >
                      #
                    </th>
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "left",
                        fontWeight: 600,
                        color: "#7c4dff",
                        fontSize: "12.5px",
                      }}
                    >
                      Mavzu
                    </th>
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "center",
                        fontWeight: 600,
                        color: "#9ca3af",
                        fontSize: "12.5px",
                        width: "60px",
                      }}
                    >
                      <PersonOutlined
                        style={{ fontSize: 17, color: "#9ca3af" }}
                      />
                    </th>
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "center",
                        fontWeight: 600,
                        color: "#9ca3af",
                        fontSize: "12.5px",
                        width: "60px",
                      }}
                    >
                      <AccessTimeOutlined
                        style={{ fontSize: 17, color: "#f59e0b" }}
                      />
                    </th>
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "center",
                        fontWeight: 600,
                        color: "#9ca3af",
                        fontSize: "12.5px",
                        width: "60px",
                      }}
                    >
                      <CheckCircleOutlined
                        style={{ fontSize: 17, color: "#16a34a" }}
                      />
                    </th>
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "left",
                        fontWeight: 600,
                        color: "#6b7280",
                        fontSize: "12.5px",
                      }}
                    >
                      Berilgan vaqt
                    </th>
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "left",
                        fontWeight: 600,
                        color: "#6b7280",
                        fontSize: "12.5px",
                      }}
                    >
                      Tugash vaqti
                    </th>
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "left",
                        fontWeight: 600,
                        color: "#6b7280",
                        fontSize: "12.5px",
                      }}
                    >
                      Dars sanasi
                    </th>
                    <th style={{ padding: "14px 16px", width: "40px" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {homeworksLoading ? (
                    <tr>
                      <td
                        colSpan={9}
                        style={{
                          padding: "40px",
                          textAlign: "center",
                          color: "#9ca3af",
                        }}
                      >
                        Yuklanmoqda...
                      </td>
                    </tr>
                  ) : homeworks.length > 0 ? (
                    homeworks.map(function (hw, idx) {
                      var title = hw.title || hw.name || hw.topic || "Nomsiz";
                      var studentsCount =
                        hw.students_count || hw.studentsCount || 5;
                      var pending = hw.pending_count || hw.pendingCount || 0;
                      var checked = hw.checked_count || hw.checkedCount || 0;
                      var createdAt = hw.created_at || hw.createdAt || "";
                      var deadline = hw.deadline || hw.end_date || "";
                      var lessonDate =
                        hw.lesson_date || hw.lessonDate || hw.date || "";

                      return (
                        <tr
                          key={hw.id || idx}
                          style={{
                            borderBottom: "1px solid #f5f5f7",
                            transition: "background 0.15s",
                          }}
                          onMouseEnter={function (e) {
                            e.currentTarget.style.background = "#fafafa";
                          }}
                          onMouseLeave={function (e) {
                            e.currentTarget.style.background = "white";
                          }}
                        >
                          <td
                            style={{
                              padding: "16px 20px",
                              color: "#6b7280",
                              fontWeight: 500,
                            }}
                          >
                            {idx + 1}
                          </td>
                          <td
                            style={{
                              padding: "16px 16px",
                              color: "#1a1a2e",
                              fontWeight: 600,
                            }}
                          >
                            {title}
                          </td>
                          <td
                            style={{
                              padding: "16px 16px",
                              textAlign: "center",
                              color: "#374151",
                              fontWeight: 600,
                            }}
                          >
                            {studentsCount}
                          </td>
                          <td
                            style={{
                              padding: "16px 16px",
                              textAlign: "center",
                              color: "#374151",
                              fontWeight: 600,
                            }}
                          >
                            {pending}
                          </td>
                          <td
                            style={{
                              padding: "16px 16px",
                              textAlign: "center",
                              color: "#16a34a",
                              fontWeight: 600,
                            }}
                          >
                            {checked}
                          </td>
                          <td
                            style={{
                              padding: "16px 16px",
                              color: "#4b5563",
                              fontWeight: 500,
                            }}
                          >
                            {createdAt}
                          </td>
                          <td
                            style={{
                              padding: "16px 16px",
                              color: "#4b5563",
                              fontWeight: 500,
                            }}
                          >
                            {deadline}
                          </td>
                          <td
                            style={{
                              padding: "16px 16px",
                              color: "#4b5563",
                              fontWeight: 500,
                            }}
                          >
                            {lessonDate}
                          </td>
                          <td
                            style={{
                              padding: "16px 16px",
                              textAlign: "center",
                            }}
                          >
                            <MoreVertOutlined
                              style={{
                                fontSize: 18,
                                color: "#9ca3af",
                                cursor: "pointer",
                              }}
                            />
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={9}
                        style={{
                          padding: "40px",
                          textAlign: "center",
                          color: "#9ca3af",
                          fontSize: "13px",
                        }}
                      >
                        Hali darsliklar qo'shilmagan
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeSubTab === "Videolar" && (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "20px" }}
            >
              <div
                style={{
                  background: "white",
                  borderRadius: "12px",
                  boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
                  overflow: "hidden",
                }}
              >
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: "13px",
                  }}
                >
                  <thead>
                    <tr style={{ borderBottom: "1px solid #f1f1f5" }}>
                      <th
                        style={{
                          padding: "14px 20px",
                          textAlign: "left",
                          fontWeight: 600,
                          color: "#9ca3af",
                          fontSize: "12.5px",
                          width: "50px",
                        }}
                      >
                        #
                      </th>
                      <th
                        style={{
                          padding: "14px 16px",
                          textAlign: "left",
                          fontWeight: 600,
                          color: "#7c4dff",
                          fontSize: "12.5px",
                        }}
                      >
                        Video nomi
                      </th>
                      <th
                        style={{
                          padding: "14px 16px",
                          textAlign: "left",
                          fontWeight: 600,
                          color: "#9ca3af",
                          fontSize: "12.5px",
                        }}
                      >
                        Dars nomi
                      </th>
                      <th
                        style={{
                          padding: "14px 16px",
                          textAlign: "center",
                          fontWeight: 600,
                          color: "#9ca3af",
                          fontSize: "12.5px",
                          width: "100px",
                        }}
                      >
                        Status
                      </th>
                      <th
                        style={{
                          padding: "14px 16px",
                          textAlign: "left",
                          fontWeight: 600,
                          color: "#6b7280",
                          fontSize: "12.5px",
                        }}
                      >
                        Dars sanasi
                      </th>
                      <th
                        style={{
                          padding: "14px 16px",
                          textAlign: "left",
                          fontWeight: 600,
                          color: "#6b7280",
                          fontSize: "12.5px",
                        }}
                      >
                        Hajmi
                      </th>
                      <th
                        style={{
                          padding: "14px 16px",
                          textAlign: "left",
                          fontWeight: 600,
                          color: "#6b7280",
                          fontSize: "12.5px",
                        }}
                      >
                        Qo'shilgan vaqti
                      </th>
                      <th style={{ padding: "14px 16px", width: "40px" }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {videos.length > 0 ? (
                      videos.map(function (video, idx) {
                        return (
                          <tr
                            key={video.id}
                            style={{
                              borderBottom: "1px solid #f5f5f7",
                              transition: "background 0.15s",
                            }}
                            onMouseEnter={function (e) {
                              e.currentTarget.style.background = "#fafafa";
                            }}
                            onMouseLeave={function (e) {
                              e.currentTarget.style.background = "white";
                            }}
                          >
                            <td
                              style={{
                                padding: "16px 20px",
                                color: "#6b7280",
                                fontWeight: 500,
                              }}
                            >
                              {idx + 1}
                            </td>
                            <td
                              style={{
                                padding: "16px 16px",
                                color: "#1a1a2e",
                                fontWeight: 600,
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                              }}
                            >
                              <button
                                type="button"
                                onClick={function () {
                                  openVideoPreview(video);
                                }}
                                style={{
                                  width: "32px",
                                  height: "32px",
                                  borderRadius: "50%",
                                  border: "1px solid #e5e7eb",
                                  background: "white",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  cursor: "pointer",
                                }}
                              >
                                <PlayCircleOutlineOutlined
                                  style={{ fontSize: 18, color: "#7c4dff" }}
                                />
                              </button>
                              <span>{video.title}</span>
                            </td>
                            <td
                              style={{
                                padding: "16px 16px",
                                color: "#374151",
                                fontWeight: 500,
                              }}
                            >
                              {video.lesson || "-"}
                            </td>
                            <td
                              style={{
                                padding: "16px 16px",
                                textAlign: "center",
                              }}
                            >
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  padding: "6px 10px",
                                  borderRadius: "999px",
                                  background: "#dcfce7",
                                  color: "#16a34a",
                                  fontSize: "12px",
                                  fontWeight: 700,
                                  minWidth: "70px",
                                }}
                              >
                                {video.status}
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "16px 16px",
                                color: "#4b5563",
                                fontWeight: 500,
                              }}
                            >
                              {formatDate(video.addedAt)}
                            </td>
                            <td
                              style={{
                                padding: "16px 16px",
                                color: "#4b5563",
                                fontWeight: 500,
                              }}
                            >
                              {video.size}
                            </td>
                            <td
                              style={{
                                padding: "16px 16px",
                                color: "#4b5563",
                                fontWeight: 500,
                              }}
                            >
                              {formatDate(video.addedAt)}
                            </td>
                            <td
                              style={{
                                padding: "16px 16px",
                                textAlign: "center",
                              }}
                            >
                              <MoreVertOutlined
                                style={{
                                  fontSize: 18,
                                  color: "#9ca3af",
                                  cursor: "pointer",
                                }}
                              />
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan={8}
                          style={{
                            padding: "40px",
                            textAlign: "center",
                            color: "#9ca3af",
                            fontSize: "13px",
                          }}
                        >
                          Hali videolar qo'shilmagan
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 1-RASMGA JADVAL USTUNLARI MUKAMMAL MOSLASHTIRILDI (PIXEL-PERFECT) */}
          {activeSubTab === "Imtihonlar" && (
            <div
              style={{
                background: "white",
                borderRadius: "12px",
                boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: "24px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div></div>
                <button
                  onClick={() => navigate(`/classes/${id}/exam/make`)}
                  style={{
                    padding: "9px 20px",
                    background: "#00b96b", // 1-rasmdagi asl yashil rang
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: 600,
                    transition: "background 0.2s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#009656")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "#00b96b")
                  }
                >
                  Yangi imtihon
                </button>
              </div>

              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "13px",
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: "1px solid #e5e7eb",
                      background: "transparent",
                    }}
                  >
                    <th
                      style={{
                        padding: "14px 20px",
                        textAlign: "left",
                        fontWeight: 600,
                        color: "#9ca3af",
                        width: "50px",
                      }}
                    >
                      #
                    </th>
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "left",
                        fontWeight: 600,
                        color: "#6b7280",
                      }}
                    >
                      Mavzu
                    </th>
                    {/* O'quvchi ikonkasi (Jami talabalar) */}
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "center",
                        width: "60px",
                      }}
                    >
                      <PersonOutlined
                        style={{ fontSize: 18, color: "#9ca3af" }}
                      />
                    </th>
                    {/* X ikonkasi (Bajarilmaganlar) */}
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "center",
                        width: "60px",
                      }}
                    >
                      <CloseOutlined
                        style={{ fontSize: 18, color: "#ef4444" }}
                      />
                    </th>
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "left",
                        fontWeight: 600,
                        color: "#6b7280",
                        width: "100px",
                      }}
                    >
                      Status
                    </th>
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "left",
                        fontWeight: 600,
                        color: "#6b7280",
                      }}
                    >
                      Dars vaqti
                    </th>
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "left",
                        fontWeight: 600,
                        color: "#6b7280",
                      }}
                    >
                      Berilgan vaqt
                    </th>
                    <th
                      style={{
                        padding: "14px 16px",
                        textAlign: "left",
                        fontWeight: 600,
                        color: "#6b7280",
                      }}
                    >
                      E'lon qilingan vaqt
                    </th>
                    <th style={{ padding: "14px 16px", width: "40px" }}></th>
                  </tr>
                </thead>
                <tbody style={{ color: "#1f2937" }}>
                  {examsLoading ? (
                    <tr>
                      <td
                        colSpan={9}
                        style={{
                          padding: "40px",
                          textAlign: "center",
                          color: "#9ca3af",
                        }}
                      >
                        Imtihonlar yuklanmoqda...
                      </td>
                    </tr>
                  ) : groupExams.length > 0 ? (
                    groupExams.map(function (exam, idx) {
                      // O'zbekcha oylar formatlash funksiyasi
                      var formatExamTime = (dateString) => {
                        if (!dateString) return "-";
                        var d = new Date(dateString);
                        var months = [
                          "Jan",
                          "Fev",
                          "Mart",
                          "Apr",
                          "May",
                          "Iyun",
                          "Iyul",
                          "Avg",
                          "Sen",
                          "Okt",
                          "Noy",
                          "Dek",
                        ];
                        return `${d.getDate()} ${months[d.getMonth()]}, ${d.getFullYear()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
                      };

                      // Tugash muddatiga qarab statusni aniqlash
                      var isFinished = new Date(exam.endTime) < new Date();
                      var statusLabel = isFinished ? "Tugagan" : "Faol";
                      var statusBg = isFinished ? "#f3f4f6" : "#dcfce7";
                      var statusColor = isFinished ? "#6b7280" : "#16a34a";

                      return (
                        <tr
                          key={exam.id}
                          style={{
                            borderBottom: "1px solid #f1f5f9",
                            transition: "background 0.15s",
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.background = "#fafafa")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.background = "white")
                          }
                        >
                          {/* Tartib raqamini teskari chiqarish (#7, #6, #5...) */}
                          <td
                            style={{
                              padding: "16px 20px",
                              color: "#6b7280",
                              fontWeight: 500,
                            }}
                          >
                            {groupExams.length - idx}
                          </td>
                          <td style={{ padding: "16px 16px" }}>
                            <button
                              onClick={() =>
                                navigate(`/classes/exams/${exam.id}`)
                              }
                              style={{
                                background: "none",
                                border: "none",
                                color: "#3b82f6",
                                cursor: "pointer",
                                fontWeight: 500,
                                padding: 0,
                                fontSize: "13px",
                                textAlign: "left",
                              }}
                            >
                              {exam.mavzu || "Examination"}
                            </button>
                          </td>
                          {/* O'quvchilar sig'imi / Jami */}
                          <td
                            style={{
                              padding: "16px 16px",
                              textAlign: "center",
                              fontWeight: 500,
                            }}
                          >
                            {exam.totalStudents || 12}
                          </td>
                          {/* Bajarilmaganlar */}
                          <td
                            style={{
                              padding: "16px 16px",
                              textAlign: "center",
                              fontWeight: 500,
                            }}
                          >
                            {exam.notCompletedCount || 0}
                          </td>
                          {/* Faol/Tugagan statusi */}
                          <td style={{ padding: "16px 16px" }}>
                            <span
                              style={{
                                padding: "4px 12px",
                                borderRadius: "12px",
                                background: statusBg,
                                color: statusColor,
                                fontSize: "11px",
                                fontWeight: 600,
                                display: "inline-block",
                              }}
                            >
                              {statusLabel}
                            </span>
                          </td>
                          <td
                            style={{ padding: "16px 16px", color: "#4b5563" }}
                          >
                            {formatExamTime(exam.startTime)}
                          </td>
                          <td
                            style={{ padding: "16px 16px", color: "#4b5563" }}
                          >
                            {formatExamTime(exam.startTime)}
                          </td>
                          <td
                            style={{ padding: "16px 16px", color: "#4b5563" }}
                          >
                            {isFinished ? formatExamTime(exam.endTime) : "-"}
                          </td>
                          <td
                            style={{
                              padding: "16px 16px",
                              textAlign: "center",
                            }}
                          >
                            <MoreVertOutlined
                              style={{
                                fontSize: 18,
                                color: "#9ca3af",
                                cursor: "pointer",
                              }}
                            />
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={9}
                        style={{
                          padding: "50px",
                          textAlign: "center",
                          color: "#9ca3af",
                          fontWeight: 500,
                        }}
                      >
                        Hali imtihonlar qo'shilmagan
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeSubTab === "Jurnal" && (
            <div
              style={{
                background: "white",
                borderRadius: "12px",
                boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
                padding: "32px",
                textAlign: "center",
                color: "#9ca3af",
                fontSize: "14px",
              }}
            >
              Bu bo'limda hozircha ma'lumot mavjud emas
            </div>
          )}
        </div>
      )}

      {/* Video Yuklash Modali */}
      {videoModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1300,
            background: "rgba(15, 23, 42, 0.72)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
          onClick={closeVideoModal}
        >
          <div
            style={{
              width: "min(830px, 100%)",
              background: "white",
              borderRadius: "18px",
              boxShadow: "0 18px 50px rgba(15,23,42,0.18)",
              overflow: "hidden",
            }}
            onClick={function (e) {
              e.stopPropagation();
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "22px 24px",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              <h3
                style={{
                  margin: 0,
                  fontSize: "18px",
                  fontWeight: 700,
                  color: "#1a1a2e",
                }}
              >
                Qo'shish
              </h3>
              <button
                onClick={closeVideoModal}
                style={{
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  color: "#6b7280",
                }}
              >
                <CloseOutlined style={{ fontSize: 22 }} />
              </button>
            </div>
            <div style={{ padding: "24px" }}>
              <div
                onClick={function () {
                  fileInputRef.current?.click();
                }}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                style={{
                  border: dragActive
                    ? "2px dashed #7c4dff"
                    : "2px dashed #d1d5db",
                  borderRadius: "16px",
                  padding: "42px 24px",
                  textAlign: "center",
                  background: dragActive ? "#f8f5ff" : "transparent",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  marginBottom: selectedVideoFiles.length ? "24px" : "0",
                }}
              >
                <AddCircleOutlineOutlined
                  style={{
                    fontSize: 36,
                    color: "#16a34a",
                    marginBottom: "16px",
                  }}
                />
                <p
                  style={{
                    margin: "0 0 8px 0",
                    fontSize: "14px",
                    fontWeight: 700,
                    color: "#1f2937",
                  }}
                >
                  Videofaylni yuklash uchun ushbu hudud ustiga bosing yoki
                  faylni shu yerga olib keling
                </p>
                <p style={{ margin: 0, fontSize: "13px", color: "#9ca3af" }}>
                  Videofayl: .mp4, .webm, .mpeg, .avi, .mkv, .m4v, .ogm, .mov
                  formatlaridan birida bo'lishi kerak
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".mp4,.webm,.mpeg,.avi,.mkv,.m4v,.ogm,.ogv,.mov"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                />
              </div>
              {selectedVideoFiles.length > 0 && (
                <div
                  style={{ borderTop: "1px solid #f3f4f6", paddingTop: "20px" }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "2.5fr 2fr 2fr 1fr",
                      gap: "16px",
                      padding: "14px 0",
                      borderBottom: "1px solid #f3f4f6",
                      color: "#6b7280",
                      fontSize: "13px",
                      fontWeight: 600,
                    }}
                  >
                    <span>File name</span>
                    <span>*Dars</span>
                    <span>*Video nomi</span>
                    <span style={{ textAlign: "right" }}>Actions</span>
                  </div>
                  {selectedVideoFiles.map(function (item) {
                    return (
                      <div
                        key={item.id}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "2.5fr 2fr 2fr 1fr",
                          gap: "16px",
                          alignItems: "center",
                          padding: "18px 0",
                          borderBottom: "1px solid #f8fafc",
                        }}
                      >
                        <span style={{ color: "#1a1a2e", fontWeight: 600 }}>
                          {item.name}
                        </span>
                        <select
                          value={item.lesson}
                          onChange={function (e) {
                            handleUpdateSelectedFile(
                              item.id,
                              "lesson",
                              e.target.value,
                            );
                          }}
                          style={{
                            width: "100%",
                            padding: "10px 12px",
                            borderRadius: "10px",
                            border: "1px solid #d1d5db",
                            fontSize: "13px",
                            color: item.lesson ? "#111827" : "#6b7280",
                            background: "white",
                            outline: "none",
                          }}
                        >
                          <option value="" disabled>
                            Darsni tanlang
                          </option>
                          {lessonOptions.map(function (option) {
                            return (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            );
                          })}
                        </select>
                        <input
                          value={item.title}
                          onChange={function (e) {
                            handleUpdateSelectedFile(
                              item.id,
                              "title",
                              e.target.value,
                            );
                          }}
                          style={{
                            width: "100%",
                            padding: "10px 12px",
                            borderRadius: "10px",
                            border: "1px solid #d1d5db",
                            fontSize: "13px",
                            color: "#1a1a2e",
                            outline: "none",
                          }}
                        />
                        <button
                          type="button"
                          onClick={function () {
                            handleRemoveSelectedFile(item.id);
                          }}
                          style={{
                            width: "38px",
                            height: "38px",
                            borderRadius: "12px",
                            border: "1px solid #e5e7eb",
                            background: "white",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                          }}
                        >
                          <DeleteOutlined
                            style={{ fontSize: 18, color: "#ef4444" }}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "18px 24px",
                borderTop: "1px solid #e5e7eb",
                background: "#fff",
              }}
            >
              <button
                type="button"
                onClick={closeVideoModal}
                style={{
                  padding: "10px 24px",
                  borderRadius: "10px",
                  border: "1px solid #d1d5db",
                  background: "white",
                  color: "#1a1a2e",
                  fontWeight: 600,
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                Bekor qilish
              </button>
              <button
                type="button"
                onClick={handleUploadSelectedFiles}
                disabled={
                  !selectedVideoFiles.length ||
                  selectedVideoFiles.some(function (item) {
                    return !item.lesson.trim() || !item.title.trim();
                  })
                }
                style={{
                  padding: "10px 24px",
                  borderRadius: "10px",
                  border: "none",
                  background: "#16a34a",
                  color: "white",
                  fontWeight: 600,
                  fontSize: "13px",
                  cursor:
                    selectedVideoFiles.length &&
                    !selectedVideoFiles.some(function (item) {
                      return !item.lesson.trim() || !item.title.trim();
                    })
                      ? "pointer"
                      : "not-allowed",
                  opacity:
                    selectedVideoFiles.length &&
                    !selectedVideoFiles.some(function (item) {
                      return !item.lesson.trim() || !item.title.trim();
                    })
                      ? 1
                      : 0.65,
                }}
              >
                Fayllarni yuklash
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Video Preview Modali */}
      {videoPreviewOpen && previewVideo && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1350,
            background: "rgba(15, 23, 42, 0.85)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "22px",
          }}
          onClick={closeVideoPreview}
        >
          <div
            style={{
              width: "min(940px, 100%)",
              maxHeight: "calc(100vh - 40px)",
              background: "white",
              borderRadius: "18px",
              overflow: "hidden",
              boxShadow: "0 24px 60px rgba(15,23,42,0.2)",
            }}
            onClick={function (e) {
              e.stopPropagation();
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "18px 22px",
                background: "#0f172a",
                color: "white",
              }}
            >
              <span style={{ fontSize: "16px", fontWeight: 700 }}>
                {previewVideo.title}
              </span>
              <button
                onClick={closeVideoPreview}
                style={{
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  color: "white",
                }}
              >
                <CloseOutlined style={{ fontSize: 22 }} />
              </button>
            </div>
            <div style={{ background: "#000", padding: "18px" }}>
              <video
                controls
                src={previewVideo.previewUrl}
                style={{
                  width: "100%",
                  borderRadius: "12px",
                  maxHeight: "620px",
                  background: "#000",
                }}
              />
            </div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "18px",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "16px 22px",
                background: "#0f172a",
                color: "rgba(255,255,255,0.88)",
                fontSize: "13px",
              }}
            >
              <span>
                Fayl:{" "}
                <strong style={{ color: "white" }}>{previewVideo.name}</strong>
              </span>
              <span>
                Hajmi:{" "}
                <strong style={{ color: "white" }}>{previewVideo.size}</strong>
              </span>
              <span>
                Dars:{" "}
                <strong style={{ color: "white" }}>
                  {previewVideo.lesson || "-"}
                </strong>
              </span>
              <span>
                Sana:{" "}
                <strong style={{ color: "white" }}>
                  {formatDate(previewVideo.addedAt)}
                </strong>
              </span>
            </div>
          </div>
        </div>
      )}

      {activeTab === "Akademik davomati" && (
        <div
          style={{
            background: "white",
            borderRadius: "12px",
            boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
            padding: "32px",
            textAlign: "center",
            color: "#9ca3af",
            fontSize: "14px",
          }}
        >
          Akademik davomati ma'lumotlari hali qo'shilmagan
        </div>
      )}
    </div>
  );
}

export default GroupDetail;
