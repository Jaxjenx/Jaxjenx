import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
    <div className="text-center">
      <h1 className="text-9xl font-bold text-primary-200 dark:text-primary-900">404</h1>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-4 mb-2">Sayfa Bulunamadı</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-8">Aradığınız sayfa mevcut değil veya taşınmış olabilir.</p>
      <Link to="/" className="btn-primary">Ana Sayfaya Dön</Link>
    </div>
  </div>
);

export default NotFoundPage;
