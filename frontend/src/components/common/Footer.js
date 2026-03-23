import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">O</span>
            </div>
            <span className="font-bold text-lg text-primary-600 dark:text-primary-400">Oyunbul.com</span>
            <span className="text-gray-400 text-sm">- Sosyal Aktivite Platformu</span>
          </div>
          <div className="flex items-center space-x-6 text-sm text-gray-500 dark:text-gray-400">
            <Link to="/" className="hover:text-primary-600 transition-colors">Ana Sayfa</Link>
            <Link to="/listings" className="hover:text-primary-600 transition-colors">İlanlar</Link>
            <a href="#" className="hover:text-primary-600 transition-colors">Gizlilik</a>
            <a href="#" className="hover:text-primary-600 transition-colors">Kullanım Şartları</a>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} Oyunbul.com - Tüm hakları saklıdır.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
