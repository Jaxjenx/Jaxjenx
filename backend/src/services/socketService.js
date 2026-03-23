const { getIO } = require('../config/socket');
const { query } = require('../config/database');

const setupSocketHandlers = (io) => {
  io.on('connection', async (socket) => {
    const userId = socket.userId;
    console.log(`User ${userId} connected`);

    socket.join(`user_${userId}`);

    await query('UPDATE profiles SET is_online = true WHERE user_id = $1', [userId]);
    io.emit('user_online', { userId });

    socket.on('join_room', async (roomId) => {
      const member = await query(
        'SELECT id FROM chat_room_members WHERE room_id = $1 AND user_id = $2',
        [roomId, userId]
      );
      if (member.rows.length > 0) {
        socket.join(`room_${roomId}`);
        socket.emit('joined_room', { roomId });
      }
    });

    socket.on('leave_room', (roomId) => {
      socket.leave(`room_${roomId}`);
    });

    socket.on('typing_start', (roomId) => {
      socket.to(`room_${roomId}`).emit('user_typing', { userId, roomId });
    });

    socket.on('typing_stop', (roomId) => {
      socket.to(`room_${roomId}`).emit('user_stopped_typing', { userId, roomId });
    });

    // WebRTC Signaling
    socket.on('call_offer', async ({ roomId, targetUserId, offer }) => {
      const callResult = await query(
        `INSERT INTO calls (room_id, caller_id, receiver_id, status)
         VALUES ($1, $2, $3, 'ringing') RETURNING id`,
        [roomId, userId, targetUserId]
      );

      io.to(`user_${targetUserId}`).emit('incoming_call', {
        callId: callResult.rows[0].id,
        callerId: userId,
        roomId,
        offer,
      });
    });

    socket.on('call_answer', ({ callId, callerId, answer }) => {
      query('UPDATE calls SET status = $1, started_at = NOW() WHERE id = $2', ['active', callId]);
      io.to(`user_${callerId}`).emit('call_answered', { callId, answer });
    });

    socket.on('call_reject', ({ callId, callerId }) => {
      query('UPDATE calls SET status = $1, ended_at = NOW() WHERE id = $2', ['rejected', callId]);
      io.to(`user_${callerId}`).emit('call_rejected', { callId });
    });

    socket.on('call_end', ({ callId, targetUserId }) => {
      query('UPDATE calls SET status = $1, ended_at = NOW() WHERE id = $2', ['ended', callId]);
      io.to(`user_${targetUserId}`).emit('call_ended', { callId });
    });

    socket.on('ice_candidate', ({ targetUserId, candidate }) => {
      io.to(`user_${targetUserId}`).emit('ice_candidate', { senderId: userId, candidate });
    });

    socket.on('disconnect', async () => {
      console.log(`User ${userId} disconnected`);
      await query(
        'UPDATE profiles SET is_online = false, last_seen = NOW() WHERE user_id = $1',
        [userId]
      );
      io.emit('user_offline', { userId });
    });
  });
};

module.exports = { setupSocketHandlers };
