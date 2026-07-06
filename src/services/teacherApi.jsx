import apiClient from "./apiClient";

// GET /api/v1/teachers/my/groups — TEACHER
export const fetchMyGroups = async () => {
  const { data } = await apiClient.get("/teachers/my/groups");
  return unwrapList(data);
};

// GET /api/v1/teachers/my/profile — TEACHER
export const fetchMyProfile = async () => {
  const { data } = await apiClient.get("/teachers/my/profile");
  return unwrapObject(data);
};

// GET /api/v1/groups/{groupId} — SUPERADMIN, ADMIN, TEACHER
export const fetchGroupById = async (groupId) => {
  const { data } = await apiClient.get(`/groups/${groupId}`);
  return unwrapObject(data);
};

// GET /api/v1/groups/{groupId}/schedules
export const fetchGroupSchedules = async (groupId) => {
  const { data } = await apiClient.get(`/groups/${groupId}/schedules`);
  return unwrapList(data);
};

// GET /api/v1/groups/{groupId}/lesson?date=YYYY-MM-DD — SUPERADMIN, ADMIN, TEACHER
export const fetchGroupLessonByDate = async (groupId, date) => {
  const { data } = await apiClient.get(`/groups/${groupId}/lesson`, {
    params: { date },
  });
  return unwrapObject(data);
};

// POST /api/v1/groups/{groupId}/lesson — SUPERADMIN, ADMIN, TEACHER
export const createGroupLesson = async (groupId, payload) => {
  const { data } = await apiClient.post(`/groups/${groupId}/lesson`, {
    group_id: groupId,
    ...payload,
  });
  return data;
};

// Backend javob shakli har xil kelishi mumkin (array yoki { data: [...] } / { items: [...] })
// shuning uchun buni moslashuvchan qilib olamiz.
function unwrapList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.result)) return data.result;
  return [];
}

function unwrapObject(data) {
  if (data && typeof data === "object" && !Array.isArray(data)) {
    if (data.data && typeof data.data === "object") return data.data;
    return data;
  }
  return {};
}

// Backend maydon nomlari hujjatda ko'rsatilmagan, shuning uchun bir nechta
// ehtimoliy variantlardan birinchi mavjudini olamiz.
export function pickField(obj, keys, fallback = "—") {
  for (const key of keys) {
    const value = key.split(".").reduce((acc, k) => acc?.[k], obj);
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return fallback;
}
