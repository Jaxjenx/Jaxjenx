import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.resetPassword(token, password);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-blue-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="card p-8 max-w-md w-full">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Yeni Şifre Belirle</h2>
        {success ? (
          <div className="text-center py-4">
            <p className="text-green-600 dark:text-green-400">Şifreniz başarıyla güncellendi. Yönlendiriliyorsunuz...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">{error}</div>}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Yeni Şifre</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" minLength={6} required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">{loading ? 'Güncelleniyor...' : 'Şifremi Güncelle'}</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPasswordPage;
