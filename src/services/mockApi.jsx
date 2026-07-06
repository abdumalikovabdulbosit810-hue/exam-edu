// Mock API Service with simulated database
// Statuslar: 
// 'pending' -> Kutayotganlar (3-rasmda "Kutayabti" bo'lib turgan holat)
// 'returned' -> Qaytarilganlar (0-59 ball oralig'ida)
// 'accepted' -> Qabul qilinganlar (60-100 ball oralig'ida)
// 'not-completed' -> Bajarilmagan

const getInitialExams = () => {
  return [
    {
      id: 1,
      mavzu: 'JavaScript Asoslari',
      startTime: '2026-04-24T09:25:00',
      endTime: '2026-04-24T13:00:00',
      totalStudents: 30,
      completedCount: 20, // Bajarilganlar jami
      acceptedCount: 5,   // Qabul qilinganlar
      returnedCount: 3,   // Qaytarilganlar
      notCompletedCount: 2, // Bajarilmaganlar
      groupId: 1,
      submissions: [
        {
          id: 101,
          studentId: 1,
          studentName: "Dilshodbek O'ktamjon o'g'li Tokhirov",
          status: 'accepted',
          submittedAt: '2026-04-24T12:56:00',
          reviewedAt: '2026-04-27T10:30:00',
          score: 65,
          comments: ''
        },
        {
          id: 102,
          studentId: 2,
          studentName: "Rahmonbergan Otabek o'g'li Mahmudov",
          status: 'pending', // 3-rasmdagi holat: tekshirish kutilmoqda
          submittedAt: '2026-05-22T09:32:00',
          reviewedAt: null,
          score: null,
          comments: null,
          links: [
            "https://github.com/uzbboos34-blip/CRM-Backend",
            "https://github.com/uzbboos34-blip/CRM-Frontent",
            "https://7-oy-xuep.vercel.app/login"
          ]
        },
        {
          id: 103,
          studentId: 3,
          studentName: 'Mirsaid Abduqulov',
          status: 'accepted',
          submittedAt: '2026-04-24T11:59:00',
          reviewedAt: '2026-04-24T14:50:00',
          score: 70,
          comments: ''
        },
        {
          id: 104,
          studentId: 4,
          studentName: 'Oydin Kamolovna Qalandarova',
          status: 'accepted',
          submittedAt: '2026-04-24T09:27:00',
          reviewedAt: '2026-04-29T12:17:00',
          score: 100,
          comments: ''
        },
        {
          id: 105,
          studentId: 5,
          studentName: 'Guliza Ayitqulova',
          status: 'accepted',
          submittedAt: '2026-04-24T12:41:00',
          reviewedAt: '2026-04-24T14:40:00',
          score: 70,
          comments: ''
        },
        {
          id: 106,
          studentId: 6,
          studentName: 'Nozima Abdugapparova',
          status: 'accepted',
          submittedAt: '2026-04-24T09:27:00',
          reviewedAt: '2026-04-24T09:47:00',
          score: 85,
          comments: ''
        }
      ]
    },
    {
      id: 2,
      mavzu: 'React.js Kursi',
      startTime: '2026-03-15T12:21:00',
      endTime: '2026-03-15T23:59:00',
      totalStudents: 25,
      completedCount: 15,
      acceptedCount: 7,
      returnedCount: 2,
      notCompletedCount: 1,
      groupId: 1,
      submissions: [
        {
          id: 201,
          studentId: 7,
          studentName: "Hojiakabar Nosir o'g'li Yarashov",
          status: 'returned',
          submittedAt: '2026-02-02T22:38:00',
          reviewedAt: '2026-02-04T09:13:00',
          endTime: '2026-02-11T12:00:00',
          score: 45,
          comments: 'Kamchiliklar bor'
        },
        {
          id: 202,
          studentId: 8,
          studentName: 'Farrux Nishonaliyev',
          status: 'returned',
          submittedAt: '2026-02-02T17:46:00',
          reviewedAt: '2026-02-04T09:11:00',
          endTime: '2026-02-02T23:30:00',
          score: 50,
          comments: 'Tugallanmagan'
        },
        {
          id: 203,
          studentId: 9,
          studentName: 'Muxammadaziz Rafiqjonov',
          status: 'not-completed',
          submittedAt: null,
          reviewedAt: null,
          score: null,
          comments: null
        }
      ]
    }
  ];
};

let exams = getInitialExams();

const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

export const mockApi = {
  // GET endpoints
  getExams: async (groupId) => {
    await delay();
    if (groupId) {
      return exams.filter(exam => exam.groupId === parseInt(groupId));
    }
    return exams;
  },

  getExamById: async (examId) => {
    await delay();
    return exams.find(exam => exam.id === parseInt(examId));
  },

  getExamSubmissions: async (examId) => {
    await delay();
    const exam = exams.find(exam => exam.id === parseInt(examId));
    return exam ? exam.submissions : [];
  },

  // POST endpoint — Imtihon yaratish oynasi uchun
  createExam: async (examData) => {
    await delay();
    const examsCounter = Math.max(...exams.map(e => e.id), 0) + 1;
    const newExam = {
      id: examsCounter,
      mavzu: examData.mavzu || 'Yangi Imtihon',
      startTime: examData.startTime || new Date().toISOString(),
      endTime: examData.endTime || new Date().toISOString(),
      totalStudents: examData.totalStudents || 25,
      completedCount: 0,
      acceptedCount: 0,
      returnedCount: 0,
      notCompletedCount: 0,
      groupId: parseInt(examData.groupId) || 1,
      submissions: examData.submissions || []
    };
    exams.push(newExam);
    return newExam;
  },

  // PUT endpoint — Talabani baholash va statusini ballga qarab o'zgartirish
  updateExamSubmission: async (examId, submissionId, data) => {
    await delay();
    const exam = exams.find(exam => exam.id === parseInt(examId));
    if (!exam) throw new Error('Exam not found');

    const submission = exam.submissions.find(sub => sub.id === parseInt(submissionId));
    if (!submission) throw new Error('Submission not found');

    const oldStatus = submission.status;
    
    // Agar ball yuborilsa, ballga qarab yangi statusni aniqlaymiz:
    // 60-100 -> accepted (Qabul qilingan), 0-59 -> returned (Qaytarilgan)
    let newStatus = data.status || oldStatus;
    if (data.score !== undefined && data.score !== null) {
      newStatus = parseInt(data.score) >= 60 ? 'accepted' : 'returned';
    }

    // Ma'lumotlarni o'zgartirish
    submission.score = data.score !== undefined ? parseInt(data.score) : submission.score;
    submission.comments = data.comments !== undefined ? data.comments : submission.comments;
    submission.status = newStatus;
    submission.reviewedAt = new Date().toISOString();

    // Hisoblagichlarni (tab sonlarini) dinamik yangilash
    if (oldStatus !== newStatus) {
      if (oldStatus === 'pending') exam.completedCount--; // "Kutayotganlar" aslida bajarilgan tekshirilmaganlar edi
      if (oldStatus === 'accepted') exam.acceptedCount--;
      if (oldStatus === 'returned') exam.returnedCount--;
      if (oldStatus === 'not-completed') exam.notCompletedCount--;

      if (newStatus === 'pending') exam.completedCount++;
      if (newStatus === 'accepted') exam.acceptedCount++;
      if (newStatus === 'returned') exam.returnedCount++;
      if (newStatus === 'not-completed') exam.notCompletedCount++;
    }

    return submission;
  },

  // DELETE endpoint
  deleteExam: async (examId) => {
    await delay();
    const index = exams.findIndex(exam => exam.id === parseInt(examId));
    if (index === -1) throw new Error('Exam not found');
    exams.splice(index, 1);
    return { success: true };
  }
};

export default mockApi;