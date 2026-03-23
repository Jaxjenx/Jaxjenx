import React from 'react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

const NOTIF_ICONS = {
  join_request: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400', icon: '👋' },
  request_accepted: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-600 dark:text-green-400', icon: '✅' },
  request_rejected: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600 dark:text-red-400', icon: '❌' },
  new_message: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-600 dark:text-purple-400', icon: '💬' },
};

const NotificationsPage = () => {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bildirimler</h1>
          {unreadCount > 0 && <p className="text-sm text-primary-600 mt-1">{unreadCount} okunmamış bildirim</p>}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="btn-secondary text-sm">Tümünü Okundu İşaretle</button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-4">🔔</div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Bildirim Yok</h3>
          <p className="text-gray-500 text-sm">Yeni bildirimler burada görünecek.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => {
            const style = NOTIF_ICONS[notif.type] || NOTIF_ICONS.new_message;
            const data = notif.data ? (typeof notif.data === 'string' ? JSON.parse(notif.data) : notif.data) : {};
            const linkTo = data.listing_id ? `/listings/${data.listing_id}` : data.room_id ? `/chat/${data.room_id}` : '#';

            return (
              <div
                key={notif.id}
                className={`card p-4 transition-all ${!notif.is_read ? 'border-l-4 border-l-primary-500' : ''}`}
                onClick={() => !notif.is_read && markRead(notif.id)}
              >
                <Link to={linkTo} className="flex items-start gap-4">
                  <div className={`w-10 h-10 ${style.bg} rounded-full flex items-center justify-center text-xl flex-shrink-0`}>
                    {style.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-gray-900 dark:text-white text-sm">{notif.title}</p>
                      {!notif.is_read && <div className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0 mt-1"></div>}
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{notif.message}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {format(new Date(notif.created_at), 'dd MMM, HH:mm', { locale: tr })}
                    </p>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
