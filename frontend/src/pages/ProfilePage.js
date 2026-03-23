import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { profileAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

const API_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';

const ProfilePage = () => {
  const { userId } = useParams();
  const { user: currentUser, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const isOwnProfile = currentUser?.id === userId;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, listingsRes] = await Promise.all([
          profileAPI.getProfile(userId),
          profileAPI.getUserListings(userId),
        ]);
        setProfile(profileRes.data.profile);
        setListings(listingsRes.data.listings);
        if (isOwnProfile) {
          setEditData({
            username: profileRes.data.profile.username || '',
            age: profileRes.data.profile.age || '',
            gender: profileRes.data.profile.gender || '',
            city: profileRes.data.profile.city || '',
            about: profileRes.data.profile.about || '',
            interests: (profileRes.data.profile.interests || []).join(', '),
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId, isOwnProfile]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const data = {
        ...editData,
        age: editData.age ? parseInt(editData.age) : undefined,
        interests: editData.interests ? editData.interests.split(',').map((i) => i.trim()).filter(Boolean) : [],
      };
      const res = await profileAPI.updateProfile(data);
      setProfile((prev) => ({ ...prev, ...res.data.profile }));
      updateUser({ username: res.data.profile.username });
      setEditing(false);
      setMessage('Profil güncellendi!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err.response?.data?.error || 'Güncelleme başarısız');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    try {
      const res = await profileAPI.uploadAvatar(formData);
      setProfile((prev) => ({ ...prev, avatar: res.data.avatar }));
      setMessage('Fotoğraf güncellendi!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Fotoğraf yüklenemedi');
    }
  };

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="card p-6 animate-pulse">
        <div className="flex gap-4 mb-6">
          <div className="w-24 h-24 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
          <div className="flex-1"><div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-2"></div><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div></div>
        </div>
      </div>
    </div>
  );

  if (!profile) return <div className="text-center py-16">Profil bulunamadı</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      {message && (
        <div className={`mb-4 px-4 py-3 rounded-lg text-sm ${message.includes('başarısız') || message.includes('yüklenemedi') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Profile Header */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col sm:flex-row gap-5">
          <div className="relative flex-shrink-0">
            <div className="w-24 h-24 bg-primary-600 rounded-full flex items-center justify-center text-white text-3xl font-bold overflow-hidden">
              {profile.avatar ? (
                <img src={`${API_URL}${profile.avatar}`} alt={profile.username} className="w-full h-full object-cover" />
              ) : (
                profile.username?.[0]?.toUpperCase()
              )}
            </div>
            {isOwnProfile && (
              <label className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-700 transition-colors shadow-md">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <input type="file" className="sr-only" accept="image/*" onChange={handleAvatarUpload} />
              </label>
            )}
          </div>

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">@{profile.username}</h1>
              {profile.is_verified && (
                <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              )}
              <span className={`w-2 h-2 rounded-full ${profile.is_online ? 'bg-green-500' : 'bg-gray-400'}`} title={profile.is_online ? 'Çevrimiçi' : 'Çevrimdışı'}></span>
            </div>

            <div className="flex flex-wrap gap-3 text-sm text-gray-500 dark:text-gray-400 mb-3">
              {profile.city && <span>📍 {profile.city}</span>}
              {profile.age && <span>🎂 {profile.age} yaş</span>}
              {profile.gender && <span>{profile.gender === 'male' ? '♂ Erkek' : profile.gender === 'female' ? '♀ Kadın' : '⚧ Diğer'}</span>}
              <span>⭐ {parseFloat(profile.rating || 0).toFixed(1)} ({profile.rating_count} değerlendirme)</span>
            </div>

            {profile.about && <p className="text-gray-600 dark:text-gray-400 text-sm">{profile.about}</p>}

            {profile.interests?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {profile.interests.map((interest, i) => (
                  <span key={i} className="badge bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400">{interest}</span>
                ))}
              </div>
            )}

            <div className="flex gap-4 mt-4 text-sm">
              <div className="text-center"><div className="font-bold text-gray-900 dark:text-white">{profile.completed_listings || 0}</div><div className="text-gray-500 text-xs">Oluşturulan İlan</div></div>
              <div className="text-center"><div className="font-bold text-gray-900 dark:text-white">{profile.joined_activities || 0}</div><div className="text-gray-500 text-xs">Katıldığı Aktivite</div></div>
            </div>
          </div>

          {isOwnProfile && (
            <button onClick={() => setEditing(!editing)} className="btn-secondary h-fit self-start">
              {editing ? 'İptal' : 'Düzenle'}
            </button>
          )}
        </div>

        {/* Edit form */}
        {editing && (
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-4 animate-fade-in">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Kullanıcı Adı</label>
                <input type="text" value={editData.username} onChange={(e) => setEditData({ ...editData, username: e.target.value })} className="input text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Yaş</label>
                <input type="number" value={editData.age} onChange={(e) => setEditData({ ...editData, age: e.target.value })} className="input text-sm" min={13} max={120} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Cinsiyet</label>
                <select value={editData.gender} onChange={(e) => setEditData({ ...editData, gender: e.target.value })} className="input text-sm">
                  <option value="">Belirtmek istemiyorum</option>
                  <option value="male">Erkek</option>
                  <option value="female">Kadın</option>
                  <option value="other">Diğer</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Şehir</label>
                <input type="text" value={editData.city} onChange={(e) => setEditData({ ...editData, city: e.target.value })} className="input text-sm" placeholder="İstanbul" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Hakkımda</label>
              <textarea value={editData.about} onChange={(e) => setEditData({ ...editData, about: e.target.value })} className="input text-sm" rows={3} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">İlgi Alanları (virgülle ayırın)</label>
              <input type="text" value={editData.interests} onChange={(e) => setEditData({ ...editData, interests: e.target.value })} className="input text-sm" placeholder="okey, futbol, müzik" />
            </div>
            <button onClick={handleSave} disabled={saving} className="btn-primary w-full">
              {saving ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </div>
        )}
      </div>

      {/* Listings */}
      {listings.length > 0 && (
        <div className="card p-6">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">İlanlar</h2>
          <div className="space-y-3">
            {listings.map((listing) => (
              <Link key={listing.id} to={`/listings/${listing.id}`} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white text-sm">{listing.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{listing.city} • {format(new Date(listing.event_date), 'dd MMM', { locale: tr })}</p>
                </div>
                <span className={`badge text-xs ${listing.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                  {listing.status === 'active' ? 'Aktif' : 'Tamamlandı'}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
