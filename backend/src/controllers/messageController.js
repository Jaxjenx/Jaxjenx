const { query } = require('../config/database');
const { getIO } = require('../config/socket');

exports.getRooms = async (req, res) => {
  try {
    const result = await query(
      `SELECT cr.id, cr.name, cr.listing_id, cr.created_at,
              (SELECT content FROM messages WHERE room_id = cr.id ORDER BY created_at DESC LIMIT 1) as last_message,
              (SELECT created_at FROM messages WHERE room_id = cr.id ORDER BY created_at DESC LIMIT 1) as last_message_time,
              (SELECT COUNT(*) FROM messages WHERE room_id = cr.id AND sender_id != $1 AND is_read = false) as unread_count
       FROM chat_rooms cr
       JOIN chat_room_members crm ON cr.id = crm.room_id
       WHERE crm.user_id = $1
       ORDER BY last_message_time DESC NULLS LAST`,
      [req.user.id]
    );

    res.json({ rooms: result.rows });
  } catch (err) {
    console.error('Get rooms error:', err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const member = await query(
      'SELECT id FROM chat_room_members WHERE room_id = $1 AND user_id = $2',
      [roomId, req.user.id]
    );
    if (member.rows.length === 0) {
      return res.status(403).json({ error: 'Bu sohbete erişim yetkiniz yok' });
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const result = await query(
      `SELECT m.*, p.username, p.avatar
       FROM messages m
       JOIN profiles p ON m.sender_id = p.user_id
       WHERE m.room_id = $1
       ORDER BY m.created_at DESC
       LIMIT $2 OFFSET $3`,
      [roomId, parseInt(limit), offset]
    );

    await query(
      'UPDATE messages SET is_read = true WHERE room_id = $1 AND sender_id != $2',
      [roomId, req.user.id]
    );

    res.json({ messages: result.rows.reverse() });
  } catch (err) {
    console.error('Get messages error:', err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { content } = req.body;

    const member = await query(
      'SELECT id FROM chat_room_members WHERE room_id = $1 AND user_id = $2',
      [roomId, req.user.id]
    );
    if (member.rows.length === 0) {
      return res.status(403).json({ error: 'Bu sohbete erişim yetkiniz yok' });
    }

    const result = await query(
      `INSERT INTO messages (room_id, sender_id, content) VALUES ($1, $2, $3)
       RETURNING *, (SELECT username FROM profiles WHERE user_id = $2) as username,
                   (SELECT avatar FROM profiles WHERE user_id = $2) as avatar`,
      [roomId, req.user.id, content]
    );

    const message = result.rows[0];

    try {
      const io = getIO();
      io.to(`room_${roomId}`).emit('new_message', message);

      const members = await query(
        'SELECT user_id FROM chat_room_members WHERE room_id = $1 AND user_id != $2',
        [roomId, req.user.id]
      );
      for (const m of members.rows) {
        io.to(`user_${m.user_id}`).emit('message_notification', {
          room_id: roomId,
          message: content.substring(0, 100),
          sender: message.username,
        });
      }
    } catch (socketErr) {}

    res.status(201).json({ message: 'Mesaj gönderildi', data: message });
  } catch (err) {
    console.error('Send message error:', err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

exports.getRoomMembers = async (req, res) => {
  try {
    const { roomId } = req.params;

    const member = await query(
      'SELECT id FROM chat_room_members WHERE room_id = $1 AND user_id = $2',
      [roomId, req.user.id]
    );
    if (member.rows.length === 0) {
      return res.status(403).json({ error: 'Erişim yetkiniz yok' });
    }

    const result = await query(
      `SELECT p.user_id, p.username, p.avatar, p.is_online, p.last_seen
       FROM chat_room_members crm
       JOIN profiles p ON crm.user_id = p.user_id
       WHERE crm.room_id = $1`,
      [roomId]
    );

    res.json({ members: result.rows });
  } catch (err) {
    console.error('Get room members error:', err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};
