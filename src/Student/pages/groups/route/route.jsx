import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  // Bu yerda o'sha guruhga tegishli vazifalar qaytadi
  const homeworkData = [
    {
      id: 1,
      topic: "NextJs asoslari (Guruh: " + params.id + ")",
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
      topic: "CRM Loyihasi",
      videos: [
        {
          id: 101,
          title: "1-video: Dashboard integratsiyasi.mp4",
          url: "https://www.w3schools.com/html/mov_bbb.mp4",
        },
      ],
      status: "Qabul qilingan",
      deadline: "2026 M06 09 20:00",
      date: "2026 M06 09",
      taskDescription: "CRM tizimining dashboard qismini yakunlash.",
      ball: 81,
    },
  ];

  return NextResponse.json(homeworkData);
}
