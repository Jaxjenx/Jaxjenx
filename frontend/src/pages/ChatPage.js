import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { messageAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../services/socket';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

const CallModal = ({ call, onEnd, onAnswer, onReject }) => (
  <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center max-w-sm w-full mx-4">
      {call.type === 'incoming' ? (
        <>
          <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <svg className="w-10 h-10 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Gelen Arama</h3>
          <p className="text-gray-500 mb-6">@{call.callerName} arıyor...</p>
          <div className="flex gap-4 justify-center">
            <button onClick={onReject} className="w-14 h-14 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white transition-colors">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
              </svg>
            </button>
            <button onClick={onAnswer} className="w-14 h-14 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center text-white transition-colors">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
              </svg>
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse-dot">
            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Aktif Arama</h3>
          <p className="text-gray-500 mb-6">Görüşme devam ediyor...</p>
          <button onClick={onEnd} className="w-14 h-14 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white transition-colors mx-auto">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
            </svg>
          </button>
        </>
      )}
    </div>
  </div>
);

const ChatPage = () => {
  const { roomId } = useParams();
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [members, setMembers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [call, setCall] = useState(null);
  const messagesEndRef = useRef(null);
  const typingTimeout = useRef(null);
  const peerConnection = useRef(null);

  useEffect(() => {
    messageAPI.getRooms().then((res) => {
      setRooms(res.data.rooms);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (roomId) loadRoom(roomId);
  }, [roomId]);

  const loadRoom = useCallback(async (id) => {
    setActiveRoom(id);
    const [msgsRes, membersRes] = await Promise.all([
      messageAPI.getMessages(id),
      messageAPI.getRoomMembers(id),
    ]);
    setMessages(msgsRes.data.messages);
    setMembers(membersRes.data.members);

    const socket = getSocket();
    if (socket) socket.emit('join_room', id);
  }, []);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onNewMessage = (msg) => {
      if (msg.room_id === activeRoom || msg.room_id === roomId) {
        setMessages((prev) => [...prev, msg]);
      }
      setRooms((prev) => prev.map((r) => r.id === msg.room_id ? { ...r, last_message: msg.content } : r));
    };

    const onTyping = ({ userId: uid, roomId: rid }) => {
      if (uid !== user.id && rid === activeRoom) setTypingUsers((prev) => [...new Set([...prev, uid])]);
    };

    const onStopTyping = ({ userId: uid }) => {
      setTypingUsers((prev) => prev.filter((u) => u !== uid));
    };

    const onIncomingCall = (data) => {
      setCall({ type: 'incoming', ...data });
    };

    const onCallEnded = () => setCall(null);

    socket.on('new_message', onNewMessage);
    socket.on('user_typing', onTyping);
    socket.on('user_stopped_typing', onStopTyping);
    socket.on('incoming_call', onIncomingCall);
    socket.on('call_ended', onCallEnded);
    socket.on('call_rejected', onCallEnded);

    return () => {
      socket.off('new_message', onNewMessage);
      socket.off('user_typing', onTyping);
      socket.off('user_stopped_typing', onStopTyping);
      socket.off('incoming_call', onIncomingCall);
      socket.off('call_ended', onCallEnded);
      socket.off('call_rejected', onCallEnded);
    };
  }, [activeRoom, roomId, user.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeRoom) return;
    const content = newMessage.trim();
    setNewMessage('');
    try {
      await messageAPI.sendMessage(activeRoom, content);
    } catch (err) {
      console.error(err);
    }
  };

  const handleTyping = () => {
    const socket = getSocket();
    if (!socket) return;
    socket.emit('typing_start', activeRoom);
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit('typing_stop', activeRoom);
    }, 2000);
  };

  const startCall = () => {
    if (!members.length || !activeRoom) return;
    const otherMember = members.find((m) => m.user_id !== user.id);
    if (!otherMember) return;
    const socket = getSocket();
    if (!socket) return;
    socket.emit('call_offer', { roomId: activeRoom, targetUserId: otherMember.user_id, offer: null });
    setCall({ type: 'outgoing', targetUserId: otherMember.user_id });
  };

  const endCall = () => {
    if (!call) return;
    const socket = getSocket();
    if (socket) socket.emit('call_end', { callId: call.callId, targetUserId: call.callerId || call.targetUserId });
    setCall(null);
  };

  const currentRoom = rooms.find((r) => r.id === activeRoom);

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-4rem)] flex">
      {call && <CallModal call={call} onEnd={endCall} onAnswer={() => setCall({ ...call, type: 'active' })} onReject={endCall} />}

      {/* Rooms sidebar */}
      <div className={`${activeRoom ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-80 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800`}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="font-bold text-gray-900 dark:text-white">Sohbetler</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-4 space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-gray-100 dark:bg-gray-700 rounded-lg animate-pulse"></div>)}
            </div>
          ) : rooms.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <div className="text-4xl mb-3">💬</div>
              <p className="text-sm">Henüz sohbet yok.<br />İlan isteği kabul edilince sohbet başlar.</p>
            </div>
          ) : (
            rooms.map((room) => (
              <button
                key={room.id}
                onClick={() => loadRoom(room.id)}
                className={`w-full flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left border-b border-gray-100 dark:border-gray-700 ${activeRoom === room.id ? 'bg-primary-50 dark:bg-primary-900/20 border-l-2 border-l-primary-500' : ''}`}
              >
                <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white text-sm flex-shrink-0">
                  {room.name?.[0]?.toUpperCase() || 'G'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-gray-900 dark:text-white text-sm truncate">{room.name || 'Grup Sohbeti'}</p>
                    {room.unread_count > 0 && (
                      <span className="bg-primary-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0">{room.unread_count}</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 truncate">{room.last_message || 'Henüz mesaj yok'}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Messages Area */}
      {activeRoom ? (
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveRoom(null)} className="md:hidden p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div className="w-9 h-9 bg-primary-600 rounded-full flex items-center justify-center text-white text-sm">
                {currentRoom?.name?.[0]?.toUpperCase() || 'G'}
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white text-sm">{currentRoom?.name || 'Grup Sohbeti'}</p>
                <p className="text-xs text-gray-500">{members.length} kişi</p>
              </div>
            </div>
            <button onClick={startCall} className="p-2 rounded-lg text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors" title="Sesli Arama">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-gray-900">
            {messages.map((msg) => {
              const isOwn = msg.sender_id === user.id;
              return (
                <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs lg:max-w-md ${isOwn ? 'order-2' : 'order-1'}`}>
                    {!isOwn && (
                      <p className="text-xs text-gray-500 mb-1 ml-1">@{msg.username}</p>
                    )}
                    <div className={`px-4 py-2.5 rounded-2xl text-sm ${isOwn ? 'bg-primary-600 text-white rounded-br-sm' : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-sm shadow-sm'}`}>
                      {msg.content}
                    </div>
                    <p className={`text-xs text-gray-400 mt-1 ${isOwn ? 'text-right' : ''}`}>
                      {format(new Date(msg.created_at), 'HH:mm', { locale: tr })}
                    </p>
                  </div>
                </div>
              );
            })}

            {typingUsers.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                </div>
                Yazıyor...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={sendMessage} className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex gap-3">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => { setNewMessage(e.target.value); handleTyping(); }}
              placeholder="Mesaj yaz..."
              className="input flex-1"
            />
            <button type="submit" disabled={!newMessage.trim()} className="btn-primary px-4">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </form>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 items-center justify-center bg-gray-50 dark:bg-gray-900">
          <div className="text-center">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Sohbet Seç</h3>
            <p className="text-gray-500 text-sm">Sol taraftan bir sohbet seçerek başla</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatPage;
