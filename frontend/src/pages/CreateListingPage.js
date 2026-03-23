import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listingAPI } from '../services/api';

const CATEGORIES = [
  { value: 'okey', label: '🀱 Okey' },
  { value: 'halisaha', label: '⚽ Halısaha' },
  { value: 'cay', label: '🍵 Çay Buluşması' },
  { value: 'sohbet', label: '💬 Sohbet' },
  { value: 'muhabbet', label: '😄 Muhabbet' },
  { value: 'diger', label: '🎯 Diğer' },
];

const CreateListingPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    category: 'okey',
    title: '',
    description: '',
    gender_preference: '',
    age_min: 18,
    age_max: 65,
    smoking_allowed: false,
    city: '',
    address: '',
    event_date: '',
    max_participants: 4,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await listingAPI.createListing(formData);
      navigate(`/listings/${res.data.listing.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'İlan oluşturulamadı');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">İlan Oluştur</h1>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card p-6 space-y-5">
        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Kategori *</label>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((cat) => (
              <label key={cat.value} className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border-2 cursor-pointer transition-all text-sm font-medium ${
                formData.category === cat.value
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                  : 'border-gray-200 dark:border-gray-600 hover:border-primary-300'
              }`}>
                <input type="radio" name="category" value={cat.value} checked={formData.category === cat.value} onChange={handleChange} className="sr-only" />
                {cat.label}
              </label>
            ))}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Başlık *</label>
          <input type="text" name="title" value={formData.title} onChange={handleChange} className="input" placeholder="4. Okey oyuncusu aranıyor!" required minLength={5} maxLength={200} />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Açıklama</label>
          <textarea name="description" value={formData.description} onChange={handleChange} className="input min-h-[100px] resize-none" placeholder="Aktivite hakkında detay verin..." rows={3} />
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tarih ve Saat *</label>
          <input type="datetime-local" name="event_date" value={formData.event_date} onChange={handleChange} className="input" required />
        </div>

        {/* Location */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Şehir</label>
            <input type="text" name="city" value={formData.city} onChange={handleChange} className="input" placeholder="İstanbul" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Adres / Konum</label>
            <input type="text" name="address" value={formData.address} onChange={handleChange} className="input" placeholder="Kadıköy Çarşı" />
          </div>
        </div>

        {/* Participants */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Max Katılımcı Sayısı</label>
          <input type="number" name="max_participants" value={formData.max_participants} onChange={handleChange} className="input" min={2} max={100} />
        </div>

        {/* Preferences */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cinsiyet Tercihi</label>
            <select name="gender_preference" value={formData.gender_preference} onChange={handleChange} className="input">
              <option value="">Farketmez</option>
              <option value="male">Erkek</option>
              <option value="female">Kadın</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Yaş Aralığı</label>
            <div className="flex gap-2">
              <input type="number" name="age_min" value={formData.age_min} onChange={handleChange} className="input" min={13} max={120} placeholder="Min" />
              <input type="number" name="age_max" value={formData.age_max} onChange={handleChange} className="input" min={13} max={120} placeholder="Max" />
            </div>
          </div>
        </div>

        {/* Smoking */}
        <label className="flex items-center gap-3 cursor-pointer">
          <div className="relative">
            <input type="checkbox" name="smoking_allowed" checked={formData.smoking_allowed} onChange={handleChange} className="sr-only" />
            <div className={`w-10 h-6 rounded-full transition-colors ${formData.smoking_allowed ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow transform transition-transform mt-1 ${formData.smoking_allowed ? 'translate-x-5' : 'translate-x-1'}`}></div>
            </div>
          </div>
          <span className="text-sm text-gray-700 dark:text-gray-300">🚬 Sigara içilebilir</span>
        </label>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">İptal</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? 'Oluşturuluyor...' : 'İlan Oluştur'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateListingPage;
