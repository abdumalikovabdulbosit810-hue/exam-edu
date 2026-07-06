import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// Haqiqiy Swagger backend (https://najot-edu.softwareengineer.uz/swagger#/) bilan
// ishlaydigan servis: token qo'shish va 401'da logout qilishni apiClient o'zi bajaradi.
import { fetchMyGroups, pickField } from "../../services/teacherApi";

// Backenddan kelgan xom obyektni UI kutayotgan Group shakliga o'giradi.
// Maydon nomlari swagger hujjatida turlicha bo'lishi mumkinligi uchun
// bir nechta variant tekshiriladi (teacherApi.js dagi pickField orqali).
function normalizeGroup(raw) {
  const groupName = pickField(raw, ["name", "group_name"], "Nomsiz Guruh");

  // Backend "status" degan string maydon emas, "is_active" (boolean) qaytaradi
  // (Classes.jsx / GroupDetail.jsx da haqiqiy javob shu ko'rinishda tasdiqlangan).
  const isActive = raw?.is_active !== false;

  // course obyekt ({ name }) yoki string bo'liab kelishi mumkin
  const rawCourse = raw?.course;
  const course =
    (rawCourse && typeof rawCourse === "object" ? rawCourse.name : rawCourse) ||
    pickField(raw, ["course_name"]) ||
    "Frontend Development";

  // room ham xuddi shunday obyekt yoki string bo'lishi mumkin
  const rawRoom = raw?.room;
  const room =
    (rawRoom && typeof rawRoom === "object" ? rawRoom.name : rawRoom) ||
    pickField(raw, ["room_name"]) ||
    "Room 1";

  // teacher(s) — backend buni MASSIV ko'rinishida qaytaradi: teachers: [{ full_name }]
  const teachers = raw?.teachers;
  const teacher =
    (Array.isArray(teachers) && teachers.length > 0
      ? teachers[0]?.full_name || teachers[0]?.name
      : undefined) ||
    pickField(raw, ["teacher.full_name", "teacher_name"]) ||
    "Salima";

  return {
    // ID raqam yoki string bo'lishidan qat'iy nazar qat'iy string ko'rinishiga o'tkazamiz
    id: String(pickField(raw, ["id", "_id", "group_id"])),

    status: isActive ? "ACTIVE" : "ARCHIVED",

    name: String(groupName || "Nomsiz Guruh"),

    course: String(course),

    duration: pickField(
      raw,
      ["duration_month", "course.duration_month", "duration"],
      "3",
    ),

    time: pickField(raw, ["start_time", "time"], "18:30"),

    // Backendda maydon ko'plikda: "week_days" (birlik "week_day" emas)
    days: pickField(raw, ["week_days", "days"], "Toq kunlar"),

    room: String(room),

    teacher: String(teacher),

    students: pickField(
      raw,
      ["students_count", "student_count", "students.length", "max_student"],
      "15",
    ),
    raw,
  };
}

// GET /api/v1/teachers/my/groups — real Swagger backend
export const fetchGroups = createAsyncThunk(
  "groups/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const data = await fetchMyGroups();
      console.log("Groups API response (teacherPanel):", data);
      return data.map(normalizeGroup);
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message ||
          err?.message ||
          "Guruhlarni yuklab bo'lmadi",
      );
    }
  },
);

const groupsSlice = createSlice({
  name: "groups",
  initialState: {
    groups: [],
    searchQuery: "",
    loading: false,
    error: null,
  },
  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    toggleGroupStatus: (state, action) => {
      const group = state.groups.find((g) => g.id === action.payload);
      if (group) {
        group.status = group.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE";
      }
    },
    addGroup: (state, action) => {
      state.groups.push({
        ...action.payload,
        id: String(Date.now()),
      });
    },
    setGroups: (state, action) => {
      state.groups = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGroups.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchGroups.fulfilled, (state, action) => {
        state.groups = action.payload;
        state.loading = false;
      })
      .addCase(fetchGroups.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Xatolik yuz berdi";
      });
  },
});

export const { setSearchQuery, toggleGroupStatus, addGroup, setGroups } =
  groupsSlice.actions;
export default groupsSlice.reducer;
