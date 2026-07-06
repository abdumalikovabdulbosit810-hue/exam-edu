import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { mockApi } from '../services/mockApi';

export default function CreateExam() {
  const navigate = useNavigate();
  const { id: groupId = '1' } = useParams();
  const queryClient = useQueryClient();

  // 2-rasm dizayniga mos holat
  const [formData, setFormData] = useState({
    mavzu: '',
    description: '',
    endDate: '',
    endTime: '',
    groupId: parseInt(groupId)
  });

  const [errors, setErrors] = useState({});

  // React Query orqali ma'lumotni mockApi'ga yuborish
  const createMutation = useMutation({
    mutationFn: (data) => mockApi.createExam(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams', groupId] });
      navigate(-1); // Guruh sahifasiga qaytish
    },
    onError: (error) => {
      alert('Imtihon yaratishda xatolik: ' + error.message);
    }
  });

  const validateForm = () => {
    const newErrors = {};

    if (!formData.mavzu) {
      newErrors.mavzu = 'Mavzu talab qilinadi';
    }
    if (!formData.endDate) {
      newErrors.endDate = 'Tugash sanasi talab qilinadi';
    }
    if (!formData.endTime) {
      newErrors.endTime = 'Tugash vaqti talab qilinadi';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Albatta mockApi qabul qiladigan formatga keltiramiz
    const combinedEndTime = `${formData.endDate}T${formData.endTime}:00`;

    createMutation.mutate({
      mavzu: formData.mavzu,
      description: formData.description,
      startTime: new Date().toISOString(), // Imtihon hozirdan boshlanadi
      endTime: combinedEndTime,
      groupId: formData.groupId,
      totalStudents: 25 // Standart guruhdagi bolalar soni
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg max-w-4xl border border-gray-100 mx-auto my-6">
      {/* Orqaga qaytish va Sarlavha */}
      <div className="flex items-center gap-2 text-gray-500 mb-6 text-sm cursor-pointer select-none" onClick={() => navigate(-1)}>
        <span>&lt;</span> <span className="hover:underline">Imtihon yaratish</span>
      </div>
      
      {/* Informatsion banner (2-rasmdagi ko'k fonli qism) */}
      <div className="bg-[#e6f4ff] border border-[#91caff] text-xs text-gray-700 p-3 rounded-lg flex items-center gap-2 mb-6">
        <span className="text-[#1890ff]">ℹ️</span> Oxirgi 7 kundagi uyga vazifa berilmagan mavzularni tanlay olasiz!
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Mavzu */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            <span className="text-red-500">*</span> Mavzu
          </label>
          <select
            name="mavzu"
            value={formData.mavzu}
            onChange={handleChange}
            className={`w-full border rounded-md p-2 text-sm bg-white focus:outline-none focus:border-[#00b96b] ${
              errors.mavzu ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Mavzulardan birini tanlang</option>
            <option value="JavaScript Asoslari">JavaScript Asoslari</option>
            <option value="React.js Kursi">React.js Kursi</option>
          </select>
          {errors.mavzu && <p className="text-red-500 text-xs mt-1">{errors.mavzu}</p>}
        </div>

        {/* Izoh va Text Editor paneli */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            <span className="text-red-500">*</span> Izoh
          </label>
          <div className="border border-gray-300 rounded-md overflow-hidden">
            <div className="bg-gray-50 p-2 border-b border-gray-300 flex gap-4 text-gray-500 text-xs font-mono select-none">
              <span className="font-bold cursor-pointer hover:text-black">H1</span>
              <span className="font-bold cursor-pointer hover:text-black">H2</span>
              <span className="font-sans cursor-pointer hover:text-black">Sans Serif ▾</span>
              <span className="font-sans cursor-pointer hover:text-black">Normal ▾</span>
              <span className="font-bold cursor-pointer hover:text-black">B</span>
              <span className="italic cursor-pointer hover:text-black">I</span>
              <span className="underline cursor-pointer hover:text-black">U</span>
              <span className="line-through cursor-pointer hover:text-black">S</span>
              <span className="cursor-pointer hover:text-black">”</span>
              <span className="cursor-pointer hover:text-black">&lt;/&gt;</span>
            </div>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="5"
              className="w-full p-3 text-sm focus:outline-none resize-none"
              placeholder="Izoh qoldiring..."
            />
          </div>
        </div>

        {/* Fayl yuklash qismi */}
        <div className="border border-dashed border-gray-300 rounded-md p-4 text-center cursor-pointer hover:bg-gray-55 flex flex-col items-center justify-center gap-1 bg-gray-50/50">
          <span className="text-sm text-gray-600">📥 Yuklash</span>
        </div>

        {/* Tugash sanasi va vaqti (Yonma-yon joylashgan) */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              <span className="text-red-500">*</span> Tugash sanasi
            </label>
            <input
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              className={`w-full border rounded-md p-2 text-sm focus:outline-none focus:border-[#00b96b] ${
                errors.endDate ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.endDate && <p className="text-red-500 text-xs mt-1">{errors.endDate}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              <span className="text-red-500">*</span> Tugash vaqti
            </label>
            <input
              type="time"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
              className={`w-full border rounded-md p-2 text-sm focus:outline-none focus:border-[#00b96b] ${
                errors.endTime ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.endTime && <p className="text-red-500 text-xs mt-1">{errors.endTime}</p>}
          </div>
        </div>

        {/* Pastki tugmalar paneli */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-5 py-2 border border-gray-300 rounded-md text-sm text-gray-600 bg-white hover:bg-gray-50 transition"
          >
            Bekor qilish
          </button>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="px-5 py-2 bg-[#00b96b] text-white rounded-md text-sm font-medium hover:bg-[#009656] disabled:bg-[#80dcaf] transition"
          >
            {createMutation.isPending ? 'E\'lon qilinmoqda...' : 'E\'lon qilish'}
          </button>
        </div>
      </form>
    </div>
  );
}