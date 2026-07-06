import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import { mockApi } from "../services/mockApi";

export default function ExamReview() {
  const { id: examId, studentId } = useParams(); // Router orqali imtihon va talaba id-lari olinadi
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [score, setScore] = useState(0);
  const [comments, setComments] = useState("");

  // Imtihon ma'lumotlarini yuklash
  const { data: exam, isLoading } = useQuery({
    queryKey: ["exam", examId],
    queryFn: () => mockApi.getExamById(examId),
  });

  // Talaba ma'lumotini topish
  const submission = exam?.submissions?.find(
    (sub) => sub.studentId === parseInt(studentId),
  );

  // Agar ma'lumot oldin tekshirilgan bo'lsa, formani to'ldirib qo'yamiz
  useEffect(() => {
    if (submission) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setScore(submission.score || 0);
      setComments(submission.comments || "");
    }
  }, [submission]);

  // Baholash mutatsiyasi
  const reviewMutation = useMutation({
    mutationFn: (data) =>
      mockApi.updateExamSubmission(examId, submission?.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exam", examId] });
      alert("Vazifa muvaffaqiyatli baholandi!");
      navigate(-1); // Orqaga ro'yxat sahifasiga qaytish
    },
    onError: (error) => {
      alert("Xatolik yuz berdi: " + error.message);
    },
  });

  if (isLoading) {
    return (
      <div className="p-6 text-center text-sm text-gray-500">
        Yuklanmoqda...
      </div>
    );
  }

  if (!exam || !submission) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center bg-white p-6 rounded-lg shadow-sm border">
          <p className="text-gray-500 text-sm font-medium">
            Topshiriq yoki o'quvchi topilmadi
          </p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 text-xs text-[#00b96b] font-semibold hover:underline"
          >
            Orqaga qaytish
          </button>
        </div>
      </div>
    );
  }

  const handlePublishReview = () => {
    reviewMutation.mutate({
      score: parseInt(score),
      comments: comments,
    });
  };

  return (
    <div className="p-6 bg-gray-50/50 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Orqaga qaytish havolasi (3-rasm) */}
        <div
          onClick={() => navigate(-1)}
          className="text-xs text-gray-400 font-medium cursor-pointer hover:underline flex items-center gap-1 select-none"
        >
          <span>&lt;</span> Kutayotganlar &gt; Imtihon
        </div>

        {/* Imtihon Vazifasi Izohi (3-rasm yuqori qism) */}
        <div className="bg-white p-5 rounded-lg border border-gray-100 shadow-sm">
          <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-3">
            Imtihon vazifasi
          </h4>
          <div className="text-sm">
            <p className="text-xs text-gray-400 mb-1 font-medium">
              Imtihon izohi:
            </p>
            <p className="font-bold text-gray-900 mb-2">crm loyihasi</p>
            <ol className="list-decimal pl-4 space-y-1 text-gray-600 text-xs font-medium">
              <li>backend github link</li>
              <li>frontend github link</li>
            </ol>
          </div>
        </div>

        {/* Talaba Ma'lumotlari va Topshirgan Havolalari (3-rasm o'rta qism) */}
        <div className="bg-white p-5 rounded-lg border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-900 text-sm mb-4">
            {submission.studentName}
          </h3>

          <div className="flex gap-10 text-xs border-b border-gray-100 pb-4 mb-4 text-gray-400 font-medium select-none">
            <div>
              Vaqti:{" "}
              <p className="text-xs font-bold text-gray-800 mt-0.5">
                {submission.submittedAt
                  ? new Date(submission.submittedAt).toLocaleString("uz-UZ")
                  : "-"}
              </p>
            </div>
            <div>
              Fayllar soni:{" "}
              <p className="text-xs font-bold text-gray-800 mt-0.5">
                {submission.links ? submission.links.length : 0}
              </p>
            </div>
            <div>
              Status:{" "}
              <span className="bg-yellow-50 text-yellow-600 px-2 py-0.5 rounded text-[11px] font-bold mt-0.5 inline-block">
                Kutayabti
              </span>
            </div>
          </div>

          <div>
            <p className="text-gray-400 text-xs font-medium mb-1.5">
              Uyga vazifa izohi:
            </p>
            <div className="bg-slate-50 p-4 rounded border border-l-4 border-l-blue-500 font-mono text-xs text-blue-600 space-y-1.5 break-all">
              {submission.links && submission.links.length > 0 ? (
                submission.links.map((link, idx) => (
                  <p key={idx}>
                    {idx + 1}.{" "}
                    <a
                      href={link}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline font-medium"
                    >
                      {link}
                    </a>
                  </p>
                ))
              ) : (
                <>
                  <p>
                    1.{" "}
                    <a
                      href="https://github.com/uzbboos34-blip/CRM-Backend"
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline font-medium"
                    >
                      https://github.com/uzbboos34-blip/CRM-Backend
                    </a>
                  </p>
                  <p>
                    2.{" "}
                    <a
                      href="https://github.com/uzbboos34-blip/CRM-Frontent"
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline font-medium"
                    >
                      https://github.com/uzbboos34-blip/CRM-Frontent
                    </a>
                  </p>
                  <p>
                    3.{" "}
                    <a
                      href="https://7-oy-xuep.vercel.app/login"
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline font-medium"
                    >
                      https://7-oy-xuep.vercel.app/login
                    </a>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Ball Qo'yish, Slider va Izoh qoldirish paneli (4-rasm) */}
        <div className="bg-white p-5 rounded-lg border border-gray-100 shadow-sm space-y-5">
          {/* Informatsion ko'k oyna */}
          <div className="bg-[#e6f4ff] border border-[#91caff] text-xs text-gray-700 p-3 rounded flex items-center gap-2 font-medium">
            <span>ℹ️</span> 60-100 oralig'ida ball qo'yilgan vazifa 'Qabul
            qilingan', 0-59 oralig'ida ball qo'yilgan vazifa 'Qaytarilgan'
            hisoblanadi.
          </div>

          {/* Ball va Range Slider */}
          <div>
            <div className="flex justify-between items-center mb-1 select-none">
              <label className="text-xs font-bold text-gray-800">Ball</label>
              <input
                type="number"
                min="0"
                max="100"
                value={score}
                onChange={(e) =>
                  setScore(
                    Math.min(100, Math.max(0, parseInt(e.target.value) || 0)),
                  )
                }
                className="w-12 border border-gray-200 rounded text-center p-1 text-xs font-bold focus:outline-none focus:border-[#00b96b]"
              />
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={score}
              onChange={(e) => setScore(parseInt(e.target.value))}
              className="w-full accent-[#00b96b] h-1.5 bg-gray-100 rounded-lg cursor-pointer"
            />
            <p className="text-center text-[10px] text-gray-400 font-medium mt-1 select-none">
              O'tish bali: 60
            </p>
          </div>

          {/* O'qituvchi izohi */}
          <div>
            <textarea
              placeholder="Izohingiz"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="w-full border border-gray-200 rounded-md p-3 text-xs focus:outline-none focus:border-gray-400 placeholder-gray-300 font-medium"
              rows="3"
            />
          </div>

          {/* Amal tugmalari */}
          <div className="flex justify-end gap-2.5 pt-2 border-t border-gray-50 select-none">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-4 py-1.5 border border-gray-200 rounded text-xs font-medium text-gray-500 bg-white hover:bg-gray-50 transition"
            >
              Bekor qilish
            </button>
            <button
              type="button"
              onClick={handlePublishReview}
              disabled={reviewMutation.isPending}
              className="px-4 py-1.5 bg-[#00b96b] text-white rounded text-xs font-semibold hover:bg-[#009656] disabled:bg-[#80dcaf] transition"
            >
              {reviewMutation.isPending ? "Yuborilmoqda..." : "Yuborish"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
