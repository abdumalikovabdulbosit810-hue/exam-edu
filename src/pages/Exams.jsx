import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, Link } from 'react-router-dom';
import { mockApi } from '../services/mockApi';

export default function Exams() {
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState('all');

  const { data: exams = [] } = useQuery({
    queryKey: ['exams'],
    queryFn: () => mockApi.getExams()
  });

  const handleCreateExam = () => {
    navigate('/exams/create');
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('uz-UZ', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      'completed': 'bg-green-100 text-green-800',
      'accepted': 'bg-blue-100 text-blue-800',
      'returned': 'bg-red-100 text-red-800',
      'not-completed': 'bg-gray-100 text-gray-800'
    };
    return colors[status] || colors['not-completed'];
  };

  const getStatusLabel = (status) => {
    const labels = {
      'completed': 'Fail',
      'accepted': 'Tugaagan',
      'returned': 'Qaytarildi',
      'not-completed': 'Tugalmadi'
    };
    return labels[status] || status;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Imtiho&nbsp;lar</h1>
            <button
              onClick={handleCreateExam}
              className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition"
            >
              + Yangi Imtihon
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-6 border-b border-gray-200">
            <button
              onClick={() => setSelectedTab('all')}
              className={`px-4 py-3 font-medium transition border-b-2 ${
                selectedTab === 'all'
                  ? 'text-blue-600 border-blue-600'
                  : 'text-gray-600 border-transparent hover:text-gray-900'
              }`}
            >
              Barcha Imtiho&nbsp;lar
            </button>
            <button
              onClick={() => setSelectedTab('active')}
              className={`px-4 py-3 font-medium transition border-b-2 ${
                selectedTab === 'active'
                  ? 'text-blue-600 border-blue-600'
                  : 'text-gray-600 border-transparent hover:text-gray-900'
              }`}
            >
              Faol
            </button>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {exams.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">Hozirda imtihonlar mavjud emas</p>
          </div>
        ) : (
          <div className="space-y-6">
            {exams.map((exam) => (
              <div key={exam.id} className="bg-white rounded-lg shadow hover:shadow-lg transition">
                <Link to={`/exams/${exam.id}`} className="block p-6 hover:bg-gray-50 transition">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{exam.mavzu}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {new Date(exam.startTime).toLocaleDateString('uz-UZ', {
                          weekday: 'long',
                          day: '2-digit',
                          month: 'long'
                        })}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(exam.status || 'completed')}`}>
                      {getStatusLabel(exam.status || 'completed')}
                    </span>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-4 gap-4">
                    <div>
                      <p className="text-gray-600 text-sm">Jami o&apos;quvchilar</p>
                      <p className="text-2xl font-bold text-gray-900">{exam.totalStudents}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Bajarilgan</p>
                      <p className="text-2xl font-bold text-green-600">{exam.completedCount}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Qabul qilingan</p>
                      <p className="text-2xl font-bold text-blue-600">{exam.acceptedCount}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Qaytarilgan</p>
                      <p className="text-2xl font-bold text-red-600">{exam.returnedCount}</p>
                    </div>
                  </div>

                  <div className="mt-4 text-sm text-gray-500">
                    Vaqt: {formatDate(exam.startTime)} - {formatDate(exam.endTime)}
                  </div>
                </Link>

                <Link
                  to={`/exams/${exam.id}/review`}
                  className="block px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 font-medium transition text-center"
                >
                  Imtihonlarni ko&apos;rish va baholash
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
