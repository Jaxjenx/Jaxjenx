import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';

const StatCard = ({ label, value, sub, color }) => (
  <div className="card p-5">
    <div className={`text-3xl font-bold ${color} mb-1`}>{value}</div>
    <div className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</div>
    {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
  </div>
);

const AdminPage = () => {
  const [tab, setTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (tab === 'stats') loadStats();
    if (tab === 'users') loadUsers();
    if (tab === 'listings') loadListings();
    if (tab === 'reports') loadReports();
  }, [tab]);

  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getStats();
      setStats(res.data);
    } finally { setLoading(false); }
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getUsers({ search });
      setUsers(res.data.users);
    } finally { setLoading(false); }
  };

  const loadListings = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getListings();
      setListings(res.data.listings);
    } finally { setLoading(false); }
  };

  const loadReports = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getReports();
      setReports(res.data.reports);
    } finally { setLoading(false); }
  };

  const handleBan = async (userId, isBanned) => {
    if (isBanned) {
      await adminAPI.unbanUser(userId);
    } else {
      const reason = prompt('Ban sebebi:');
      if (!reason) return;
      await adminAPI.banUser(userId, reason);
    }
    loadUsers();
  };

  const handleDeleteListing = async (id) => {
    if (!window.confirm('İlanı silmek istediğinizden emin misiniz?')) return;
    await adminAPI.deleteListing(id);
    loadListings();
  };

  const handleResolveReport = async (id, status) => {
    const note = prompt('Admin notu:');
    await adminAPI.resolveReport(id, { status, admin_note: note });
    loadReports();
  };

  const TABS = [
    { id: 'stats', label: '📊 İstatistik' },
    { id: 'users', label: '👥 Kullanıcılar' },
    { id: 'listings', label: '📋 İlanlar' },
    { id: 'reports', label: '🚩 Şikayetler' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Admin Paneli</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              tab === t.id ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-primary-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      )}

      {/* Stats */}
      {tab === 'stats' && stats && !loading && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard label="Toplam Kullanıcı" value={stats.users?.total || 0} sub={`Bu hafta +${stats.users?.new_this_week || 0}`} color="text-blue-600" />
          <StatCard label="Aktif İlanlar" value={stats.listings?.active || 0} sub={`Toplam ${stats.listings?.total || 0}`} color="text-green-600" />
          <StatCard label="Mesajlar" value={stats.messages?.total || 0} color="text-purple-600" />
          <StatCard label="Bekleyen Şikayet" value={stats.reports?.pending || 0} sub={`Toplam ${stats.reports?.total || 0}`} color="text-red-600" />
        </div>
      )}

      {/* Users */}
      {tab === 'users' && !loading && (
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <input
              type="text"
              placeholder="Kullanıcı ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
              className="input max-w-sm"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  {['Kullanıcı', 'Email', 'Rol', 'Durum', 'Kayıt', 'İşlem'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white text-xs">
                          {u.username?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">@{u.username}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${u.is_banned ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {u.is_banned ? 'Yasaklı' : 'Aktif'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{new Date(u.created_at).toLocaleDateString('tr-TR')}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleBan(u.id, u.is_banned)}
                          className={`text-xs px-2 py-1 rounded ${u.is_banned ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'} transition-colors`}
                        >
                          {u.is_banned ? 'Yasağı Kaldır' : 'Yasakla'}
                        </button>
                        <button
                          onClick={() => adminAPI.verifyUser(u.id).then(loadUsers)}
                          className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors"
                        >
                          Doğrula
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Listings */}
      {tab === 'listings' && !loading && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  {['Başlık', 'Kategori', 'Durum', 'Tarih', 'İşlem'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {listings.map((l) => (
                  <tr key={l.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white max-w-xs truncate">{l.title}</td>
                    <td className="px-4 py-3 text-gray-500">{l.category}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${l.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{l.status}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{new Date(l.event_date).toLocaleDateString('tr-TR')}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleDeleteListing(l.id)} className="text-xs px-2 py-1 rounded bg-red-100 text-red-700 hover:bg-red-200 transition-colors">Sil</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reports */}
      {tab === 'reports' && !loading && (
        <div className="space-y-3">
          {reports.map((r) => (
            <div key={r.id} className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`badge ${r.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : r.status === 'resolved' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                      {r.status === 'pending' ? 'Bekliyor' : r.status === 'resolved' ? 'Çözüldü' : 'İncelendi'}
                    </span>
                    <span className="text-xs text-gray-400">{new Date(r.created_at).toLocaleDateString('tr-TR')}</span>
                  </div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                    <strong>@{r.reporter_username}</strong> → <strong>@{r.reported_username || 'İlan'}</strong>
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{r.reason}</p>
                  {r.description && <p className="text-xs text-gray-500 mt-1">{r.description}</p>}
                </div>
                {r.status === 'pending' && (
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={() => handleResolveReport(r.id, 'reviewed')} className="text-xs px-3 py-1.5 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors">İncele</button>
                    <button onClick={() => handleResolveReport(r.id, 'resolved')} className="text-xs px-3 py-1.5 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors">Çöz</button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {reports.length === 0 && (
            <div className="card p-12 text-center text-gray-500">
              <div className="text-4xl mb-3">✅</div>
              <p>Bekleyen şikayet yok</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPage;
