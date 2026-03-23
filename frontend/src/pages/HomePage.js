import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  { id: 'okey', label: 'Okey', icon: '🀱', color: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' },
  { id: 'halisaha', label: 'Halısaha', icon: '⚽', color: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' },
  { id: 'cay', label: 'Çay Buluşması', icon: '🍵', color: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400' },
  { id: 'sohbet', label: 'Sohbet', icon: '💬', color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' },
  { id: 'muhabbet', label: 'Muhabbet', icon: '😄', color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' },
  { id: 'diger', label: 'Diğer', icon: '🎯', color: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400' },
];

const STEPS = [
  { step: '1', title: 'Hesap Oluştur', desc: 'Ücretsiz kayıt ol, profilini tamamla.' },
  { step: '2', title: 'İlan Bul veya Aç', desc: 'Yakınındaki ilanları keşfet ya da kendi ilanını oluştur.' },
  { step: '3', title: 'Buluş ve Eğlen!', desc: 'Katılım isteği gönder, sohbet et ve buluş.' },
];

const HomePage = () => {
  const { user } = useAuth();

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-blue-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-80 h-80 bg-blue-300 rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
              Aktivite Arkadaşını<br />
              <span className="text-blue-300">Hemen Bul!</span>
            </h1>
            <p className="text-lg md:text-xl text-blue-100 mb-10 leading-relaxed">
              Okey, halısaha, çay buluşması ve daha fazlası için yakınındaki insanları bul.
              Yeni arkadaşlar edin, aktivitelerini zenginleştir!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <Link to="/listings" className="bg-white text-primary-600 hover:bg-blue-50 font-bold px-8 py-4 rounded-xl text-lg transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5">
                  İlanları Keşfet
                </Link>
              ) : (
                <>
                  <Link to="/register" className="bg-white text-primary-600 hover:bg-blue-50 font-bold px-8 py-4 rounded-xl text-lg transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5">
                    Ücretsiz Başla
                  </Link>
                  <Link to="/login" className="border-2 border-white text-white hover:bg-white hover:text-primary-600 font-bold px-8 py-4 rounded-xl text-lg transition-all">
                    Giriş Yap
                  </Link>
                </>
              )}
            </div>
            <div className="mt-12 flex justify-center gap-8 text-blue-200 text-sm">
              <div className="text-center"><div className="text-2xl font-bold text-white">1K+</div>Aktif Kullanıcı</div>
              <div className="text-center"><div className="text-2xl font-bold text-white">500+</div>Aylık İlan</div>
              <div className="text-center"><div className="text-2xl font-bold text-white">20+</div>Şehir</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Kategoriler</h2>
            <p className="text-gray-500 dark:text-gray-400">Sevdiğin aktiviteyi seç ve uygun arkadaşı bul</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to={`/listings?category=${cat.id}`}
                className="card-hover p-6 text-center group cursor-pointer"
              >
                <div className={`w-14 h-14 ${cat.color} rounded-2xl flex items-center justify-center mx-auto mb-3 text-2xl group-hover:scale-110 transition-transform`}>
                  {cat.icon}
                </div>
                <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm">{cat.label}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Nasıl Çalışır?</h2>
            <p className="text-gray-500 dark:text-gray-400">3 adımda aktivite arkadaşına ulaş</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map((s, i) => (
              <div key={i} className="text-center">
                <div className="w-16 h-16 bg-primary-600 text-white rounded-2xl flex items-center justify-center text-2xl font-bold mx-auto mb-4 shadow-lg">
                  {s.step}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{s.title}</h3>
                <p className="text-gray-500 dark:text-gray-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className="py-16 bg-primary-600">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">Hemen Başla!</h2>
            <p className="text-blue-100 mb-8 text-lg">Ücretsiz hesap aç, aktivite arkadaşını bul.</p>
            <Link to="/register" className="bg-white text-primary-600 hover:bg-blue-50 font-bold px-10 py-4 rounded-xl text-lg transition-all shadow-lg inline-block">
              Ücretsiz Kayıt Ol
            </Link>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
