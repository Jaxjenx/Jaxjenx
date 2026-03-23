import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { listingAPI } from '../services/api';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

const CATEGORIES = [
  { value: '', label: 'Tümü' },
  { value: 'okey', label: '🀱 Okey' },
  { value: 'halisaha', label: '⚽ Halısaha' },
  { value: 'cay', label: '🍵 Çay' },
  { value: 'sohbet', label: '💬 Sohbet' },
  { value: 'muhabbet', label: '😄 Muhabbet' },
  { value: 'diger', label: '🎯 Diğer' },
];

const CATEGORY_COLORS = {
  okey: 'bg-red-100 text-red-700',
  halisaha: 'bg-green-100 text-green-700',
  cay: 'bg-yellow-100 text-yellow-700',
  sohbet: 'bg-blue-100 text-blue-700',
  muhabbet: 'bg-purple-100 text-purple-700',
  diger: 'bg-gray-100 text-gray-700',
};

const CATEGORY_LABELS = {
  okey: '🀱 Okey',
  halisaha: '⚽ Halısaha',
  cay: '🍵 Çay',
  sohbet: '💬 Sohbet',
  muhabbet: '😄 Muhabbet',
  diger: '🎯 Diğer',
};

const ListingCard = ({ listing }) => {
  const spotsLeft = listing.max_participants - listing.current_participants;
  return (
    <Link to={`/listings/${listing.id}`} className="card-hover block p-5 animate-fade-in">
      <div className="flex items-start justify-between mb-3">
        <span className={`badge ${CATEGORY_COLORS[listing.category] || 'bg-gray-100 text-gray-700'}`}>
          {CATEGORY_LABELS[listing.category] || listing.category}
        </span>
        <span className={`text-xs font-medium ${spotsLeft <= 1 ? 'text-red-500' : 'text-green-600'}`}>
          {spotsLeft} yer kaldı
        </span>
      </div>

      <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">{listing.title}</h3>

      {listing.description && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">{listing.description}</p>
      )}

      <div className="space-y-1.5 text-sm text-gray-500 dark:text-gray-400">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          </svg>
          <span>{listing.city || 'Konum belirtilmemiş'}</span>
        </div>
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>{format(new Date(listing.event_date), 'dd MMM yyyy - HH:mm', { locale: tr })}</span>
        </div>
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span>{listing.current_participants}/{listing.max_participants} kişi</span>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-primary-600 rounded-full flex items-center justify-center text-white text-xs font-medium">
            {listing.username?.[0]?.toUpperCase()}
          </div>
          <span className="text-sm text-gray-600 dark:text-gray-400">@{listing.username}</span>
          {listing.owner_verified && (
            <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          )}
        </div>
        {listing.smoking_allowed && (
          <span className="text-xs text-gray-400">🚬 İzinli</span>
        )}
      </div>
    </Link>
  );
};

const ListingsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    city: '',
    gender: '',
    smoking: '',
  });

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.category) params.category = filters.category;
      if (filters.city) params.city = filters.city;
      if (filters.gender) params.gender = filters.gender;
      if (filters.smoking !== '') params.smoking = filters.smoking;

      const res = await listingAPI.getListings(params);
      setListings(res.data.listings);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">İlanlar</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            {pagination.total || 0} aktif ilan bulundu
          </p>
        </div>
        <Link to="/listings/create" className="btn-primary flex items-center gap-2 w-fit">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          İlan Oluştur
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Kategori</label>
            <select
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="input text-sm py-1.5"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Şehir</label>
            <input
              type="text"
              placeholder="İstanbul, Ankara..."
              value={filters.city}
              onChange={(e) => handleFilterChange('city', e.target.value)}
              className="input text-sm py-1.5"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Cinsiyet</label>
            <select
              value={filters.gender}
              onChange={(e) => handleFilterChange('gender', e.target.value)}
              className="input text-sm py-1.5"
            >
              <option value="">Farketmez</option>
              <option value="male">Erkek</option>
              <option value="female">Kadın</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Sigara</label>
            <select
              value={filters.smoking}
              onChange={(e) => handleFilterChange('smoking', e.target.value)}
              className="input text-sm py-1.5"
            >
              <option value="">Farketmez</option>
              <option value="false">Sigara İçilmez</option>
              <option value="true">Sigara İçilebilir</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide pb-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => handleFilterChange('category', cat.value)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              filters.category === cat.value
                ? 'bg-primary-600 text-white shadow-md'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-primary-300'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-3"></div>
              <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="text-center py-16 card">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">İlan bulunamadı</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Filtreleri değiştirmeyi deneyin veya ilk siz ilan açın!</p>
          <Link to="/listings/create" className="btn-primary">İlan Oluştur</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ListingsPage;
