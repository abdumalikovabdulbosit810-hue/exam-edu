import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { mockApi } from '../services/mockApi';

export default function ExamDetail() {
  const { id: examId } = useParams();
  const navigate = useNavigate();

  // Najot Ta'lim ERP tizimidagi tablar: 'pending', 'returned', 'accepted', 'not-completed'
  const [activeTab, setActiveTab] = useState('accepted');

  const { data: exam, isLoading } = useQuery({
    queryKey: ['exam', examId],
    queryFn: () => mockApi.getExamById(examId)
  });

  if (isLoading) {
    return <div className="p-6 text-center text-sm text-gray-500">Yuklanmoqda...</div>;
  }

  if (!exam) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 text-lg">Imtihon topilmadi</p>
        </div>
      </div>
    );
  }

  // Submissions (topshiriqlar) massivi mavjudligini tekshirish
  const submissions = exam.submissions || [];

  // Har bir tab uchun o'quvchilar sonini hisoblash
  const counts = {
    pending: submissions.filter(s => s.status === 'pending').length,
    returned: submissions.filter(s => s.status === 'returned').length,
    accepted: submissions.filter(s => s.status === 'accepted').length,
    not_completed: submissions.filter(s => s.status === 'not-completed').length,
  };

  // Tanlangan tabga qarab o'quvchilarni saralash
  const filteredSubmissions = submissions.filter(s => s.status === activeTab);

  // Vaqtni formatlash funksiyasi
  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${day} ${month}, ${year} ${hours}:${minutes}`;
  };

  return (
    <div className="p-6 bg-white rounded-lg border border-gray-100 max-w-6xl mx-auto my-4">
      {/* Orqaga qaytish va Imtihon Ma'lumotlari */}
      <div className="border-b border-gray-100 pb-4 mb-4">
        <div 
          onClick={() => navigate(-1)} 
          className="text-xs text-gray-400 mb-2 cursor-pointer hover:underline flex items-center gap-1 select-none"
        >
          <span>&lt;</span> {exam.mavzu || 'Examination'}
        </div>
        
        <div className="flex justify-between items-center">
          <div className="flex gap-12">
            <div>
              <span className="text-xs text-gray-400 block font-medium mb-0.5">Mavzu</span>
              <span className="font-bold text-gray-800 text-sm">{exam.mavzu || 'Examination'}</span>
            </div>
            <div>
              <span className="text-xs text-gray-400 block font-medium mb-0.5">Imtihon vaqti</span>
              <span className="font-medium text-gray-700 text-sm">
                {formatDateTime(exam.startTime)} - {formatDateTime(exam.endTime)}
              </span>
            </div>
          </div>
          
          <button className="bg-gray-100 text-gray-400 text-xs px-4 py-1.5 rounded cursor-not-allowed font-medium select-none">
            E'lon qilish
          </button>
        </div>
      </div>

      {/* Dinamik Tab Navigatsiyasi (5, 6 va 7-rasmlardagi ko'rinish) */}
      <div className="flex border-b border-gray-200 text-sm mb-4 gap-6 select-none">
        <button 
          onClick={() => setActiveTab('pending')}
          className={`pb-2 font-medium transition flex items-center gap-1.5 ${
            activeTab === 'pending' ? 'border-b-2 border-[#00b96b] text-[#00b96b]' : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          Kutayotganlar 
          <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded text-xs font-semibold">
            {counts.pending}
          </span>
        </button>

        <button 
          onClick={() => setActiveTab('returned')}
          className={`pb-2 font-medium transition flex items-center gap-1.5 ${
            activeTab === 'returned' ? 'border-b-2 border-[#00b96b] text-[#00b96b]' : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          Qaytarilganlar 
          <span className="bg-orange-50 text-orange-600 px-1.5 py-0.5 rounded text-xs font-semibold">
            {counts.returned}
          </span>
        </button>

        <button 
          onClick={() => setActiveTab('accepted')}
          className={`pb-2 font-medium transition flex items-center gap-1.5 ${
            activeTab === 'accepted' ? 'border-b-2 border-[#00b96b] text-[#00b96b]' : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          Qabul qilinganlar 
          <span className="bg-[#00b96b] text-white px-1.5 py-0.5 rounded text-xs font-semibold">
            {counts.accepted}
          </span>
        </button>

        <button 
          onClick={() => setActiveTab('not-completed')}
          className={`pb-2 font-medium transition flex items-center gap-1.5 ${
            activeTab === 'not-completed' ? 'border-b-2 border-[#00b96b] text-[#00b96b]' : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          Bajarilmagan 
          <span className="bg-yellow-50 text-yellow-600 px-1.5 py-0.5 rounded text-xs font-semibold">
            {counts.not_completed}
          </span>
        </button>
      </div>

      {/* Jadval qismi (Pixel-Perfect Dizayn) */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="text-gray-400 border-b border-gray-100 text-xs">
              <th className="py-3 font-semibold">O'quvchi ismi</th>
              <th className="py-3 font-semibold">Topshirilgan vaqti</th>
              {activeTab !== 'not-completed' && <th className="py-3 font-semibold">Tekshirilgan vaqti</th>}
              {activeTab === 'returned' && <th className="py-3 font-semibold">Tugash vaqti</th>}
              {activeTab === 'accepted' && <th className="py-3 font-semibold">Ball</th>}
              <th className="py-3 text-right font-semibold pr-2">Harakatlar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 text-gray-700">
            {filteredSubmissions.map((row) => (
              <tr 
                key={row.id} 
                onClick={() => navigate(`/exams/${examId}/review/${row.studentId}`)}
                className="hover:bg-gray-50/80 transition-colors cursor-pointer"
              >
                <td className="py-3.5 font-medium text-gray-900">{row.studentName}</td>
                <td className="py-3.5 text-gray-500">{formatDateTime(row.submittedAt)}</td>
                {activeTab !== 'not-completed' && (
                  <td className="py-3.5 text-gray-500">{formatDateTime(row.reviewedAt)}</td>
                )}
                {activeTab === 'returned' && (
                  <td className="py-3.5 text-gray-500">{formatDateTime(row.endTime || exam.endTime)}</td>
                )}
                {activeTab === 'accepted' && (
                  <td className="py-3.5 font-bold text-orange-500 flex items-center gap-0.5">
                    ⚡ {row.score}
                  </td>
                )}
                <td className="py-3.5 text-right text-gray-400 text-lg font-bold pr-2" onClick={(e) => e.stopPropagation()}>
                  ⋮
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredSubmissions.length === 0 && (
          <div className="text-center py-12 text-gray-400 text-xs font-medium">
            Ma'lumotlar mavjud emas
          </div>
        )}
      </div>
    </div>
  );
}