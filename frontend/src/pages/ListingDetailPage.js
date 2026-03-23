import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { listingAPI, requestAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

const CATEGORY_LABELS = {
  okey: '🀱 Okey', halisaha: '⚽ Halısaha', cay: '🍵 Çay',
  sohbet: '💬 Sohbet', muhabbet: '😄 Muhabbet', diger: '🎯 Diğer',
};

const ListingDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requestLoading, setRequestLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [showRequestForm, setShowRequestForm] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await listingAPI.getListing(id);
        setListing(res.data.listing);
        setParticipants(res.data.participants);

        if (res.data.listing.user_id === user?.id) {
          const reqRes = await requestAPI.getListingRequests(id);
          setRequests(reqRes.data.requests);
        }
      } catch (err) {
        navigate('/listings');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user, navigate]);

  const handleRequest = async (e) => {
    e.preventDefault();
    setRequestLoading(true);
    try {
      await requestAPI.sendRequest(id, requestMessage);
      setMessage('İstek gönderildi!');
      setShowRequestForm(false);
    } catch (err) {
      setMessage(err.response?.data?.error || 'Hata oluştu');
    } finally {
      setRequestLoading(false);
    }
  };

  const handleRespond = async (requestId, status) => {
    try {
      await requestAPI.respondToRequest(requestId, status);
      setRequests((prev) => prev.map((r) => r.id === requestId ? { ...r, status } : r));
      if (status === 'accepted') {
        setListing((prev) => ({ ...prev, current_participants: prev.current_participants + 1 }));
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Hata oluştu');
    }
  };

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="card p-6 animate-pulse">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-3"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
      </div>
    </div>
  );

  if (!listing) return null;

  const isOwner = listing.user_id === user?.id;
  const isFull = listing.current_participants >= listing.max_participants;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <Link to="/listings" className="flex items-center gap-2 text-gray-500 hover:text-primary-600 mb-6 text-sm">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Geri Dön
      </Link>

      {message && (
        <div className={`mb-4 px-4 py-3 rounded-lg text-sm ${message.includes('hata') || message.includes('Hata') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-6">
            <div className="flex items-start justify-between mb-4">
              <span className="badge bg-blue-100 text-blue-700 text-sm">
                {CATEGORY_LABELS[listing.category] || listing.category}
              </span>
              <span className={`badge ${listing.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                {listing.status === 'active' ? '🟢 Aktif' : '⚫ Tamamlandı'}
              </span>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">{listing.title}</h1>

            {listing.description && (
              <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">{listing.description}</p>
            )}

            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                { icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z', label: 'Konum', value: listing.city || 'Belirtilmemiş' },
                { icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z', label: 'Tarih', value: format(new Date(listing.event_date), 'dd MMMM yyyy - HH:mm', { locale: tr }) },
                { icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z', label: 'Kişi', value: `${listing.current_participants}/${listing.max_participants}` },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
                  <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                  </svg>
                  <div><div className="text-xs text-gray-400">{item.label}</div><div className="font-medium text-gray-800 dark:text-gray-200">{item.value}</div></div>
                </div>
              ))}
              <div className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
                <span className="mt-0.5">🚬</span>
                <div><div className="text-xs text-gray-400">Sigara</div><div className="font-medium text-gray-800 dark:text-gray-200">{listing.smoking_allowed ? 'İzinli' : 'İzinsiz'}</div></div>
              </div>
            </div>

            {listing.address && (
              <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg text-sm text-gray-600 dark:text-gray-400">
                📍 {listing.address}
              </div>
            )}
          </div>

          {/* Participants */}
          {participants.length > 0 && (
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Katılımcılar ({participants.length})</h3>
              <div className="flex gap-3 flex-wrap">
                {participants.map((p) => (
                  <Link key={p.user_id} to={`/profile/${p.user_id}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white text-xs font-medium">
                      {p.username?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-sm text-gray-700 dark:text-gray-300">@{p.username}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Owner */}
          <div className="card p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">İlan Sahibi</h3>
            <Link to={`/profile/${listing.user_id}`} className="flex items-center gap-3 hover:opacity-80">
              <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold">
                {listing.username?.[0]?.toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <p className="font-medium text-gray-900 dark:text-white">@{listing.username}</p>
                  {listing.owner_verified && (
                    <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <div className="flex items-center gap-1 text-xs text-yellow-500">
                  ⭐ {parseFloat(listing.rating || 0).toFixed(1)}
                </div>
              </div>
            </Link>
          </div>

          {/* Action */}
          {!isOwner && listing.status === 'active' && (
            <div className="card p-5">
              {isFull ? (
                <p className="text-center text-gray-500 text-sm">Kapasite dolu</p>
              ) : showRequestForm ? (
                <form onSubmit={handleRequest} className="space-y-3">
                  <textarea
                    value={requestMessage}
                    onChange={(e) => setRequestMessage(e.target.value)}
                    placeholder="İlan sahibine mesajınız... (opsiyonel)"
                    className="input text-sm"
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setShowRequestForm(false)} className="btn-secondary flex-1 text-sm">İptal</button>
                    <button type="submit" disabled={requestLoading} className="btn-primary flex-1 text-sm">
                      {requestLoading ? 'Gönderiliyor...' : 'Gönder'}
                    </button>
                  </div>
                </form>
              ) : (
                <button onClick={() => setShowRequestForm(true)} className="btn-primary w-full">
                  Katılma İsteği Gönder
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Requests for owner */}
      {isOwner && requests.length > 0 && (
        <div className="card p-6 mt-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Katılma İstekleri ({requests.length})</h3>
          <div className="space-y-3">
            {requests.map((req) => (
              <div key={req.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {req.username?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <Link to={`/profile/${req.user_id}`} className="font-medium text-gray-900 dark:text-white hover:text-primary-600">
                      @{req.username}
                    </Link>
                    <div className="text-xs text-gray-500">{req.age && `${req.age} yaş`} {req.gender === 'male' ? '♂' : req.gender === 'female' ? '♀' : ''}</div>
                    {req.message && <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">"{req.message}"</p>}
                  </div>
                </div>
                {req.status === 'pending' ? (
                  <div className="flex gap-2">
                    <button onClick={() => handleRespond(req.id, 'rejected')} className="text-sm px-3 py-1.5 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors">Reddet</button>
                    <button onClick={() => handleRespond(req.id, 'accepted')} className="text-sm px-3 py-1.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors">Kabul Et</button>
                  </div>
                ) : (
                  <span className={`badge ${req.status === 'accepted' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {req.status === 'accepted' ? 'Kabul edildi' : 'Reddedildi'}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ListingDetailPage;
