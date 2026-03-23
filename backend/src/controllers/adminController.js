const { query } = require('../config/database');

exports.getStats = async (req, res) => {
  try {
    const [users, listings, messages, reports] = await Promise.all([
      query('SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL \'7 days\') as new_this_week FROM users'),
      query('SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status = \'active\') as active FROM listings'),
      query('SELECT COUNT(*) as total FROM messages'),
      query('SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status = \'pending\') as pending FROM reports'),
    ]);

    res.json({
      users: users.rows[0],
      listings: listings.rows[0],
      messages: messages.rows[0],
      reports: reports.rows[0],
    });
  } catch (err) {
    console.error('Get stats error:', err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role, banned } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let sql = `
      SELECT u.id, u.email, u.role, u.email_verified, u.is_banned, u.is_suspended,
             u.last_login, u.created_at, p.username, p.avatar, p.city
      FROM users u LEFT JOIN profiles p ON u.id = p.user_id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (search) {
      sql += ` AND (u.email ILIKE $${paramIndex} OR p.username ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }
    if (role) {
      sql += ` AND u.role = $${paramIndex++}`;
      params.push(role);
    }
    if (banned !== undefined) {
      sql += ` AND u.is_banned = $${paramIndex++}`;
      params.push(banned === 'true');
    }

    sql += ` ORDER BY u.created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(parseInt(limit), offset);

    const result = await query(sql, params);
    const countResult = await query('SELECT COUNT(*) FROM users');

    res.json({
      users: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(countResult.rows[0].count),
      },
    });
  } catch (err) {
    console.error('Admin get users error:', err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

exports.banUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;

    await query(
      'UPDATE users SET is_banned = true, ban_reason = $1 WHERE id = $2',
      [reason, userId]
    );

    res.json({ message: 'Kullanıcı yasaklandı' });
  } catch (err) {
    console.error('Ban user error:', err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

exports.unbanUser = async (req, res) => {
  try {
    const { userId } = req.params;
    await query(
      'UPDATE users SET is_banned = false, ban_reason = NULL WHERE id = $1',
      [userId]
    );
    res.json({ message: 'Kullanıcı yasağı kaldırıldı' });
  } catch (err) {
    console.error('Unban user error:', err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

exports.suspendUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { days } = req.body;
    const suspendedUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    await query(
      'UPDATE users SET is_suspended = true, suspended_until = $1 WHERE id = $2',
      [suspendedUntil, userId]
    );

    res.json({ message: `Kullanıcı ${days} gün askıya alındı` });
  } catch (err) {
    console.error('Suspend user error:', err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

exports.getListings = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, category } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let sql = `
      SELECT l.*, p.username, p.email
      FROM listings l
      JOIN profiles p ON l.user_id = p.user_id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (status) {
      sql += ` AND l.status = $${paramIndex++}`;
      params.push(status);
    }
    if (category) {
      sql += ` AND l.category = $${paramIndex++}`;
      params.push(category);
    }

    sql += ` ORDER BY l.created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(parseInt(limit), offset);

    const result = await query(sql, params);
    res.json({ listings: result.rows });
  } catch (err) {
    console.error('Admin get listings error:', err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

exports.deleteListing = async (req, res) => {
  try {
    const { listingId } = req.params;
    await query('DELETE FROM listings WHERE id = $1', [listingId]);
    res.json({ message: 'İlan silindi' });
  } catch (err) {
    console.error('Admin delete listing error:', err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

exports.getReports = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let sql = `
      SELECT r.*,
             reporter.username as reporter_username,
             reported.username as reported_username
      FROM reports r
      JOIN profiles reporter ON r.reporter_id = reporter.user_id
      LEFT JOIN profiles reported ON r.reported_user_id = reported.user_id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (status) {
      sql += ` AND r.status = $${paramIndex++}`;
      params.push(status);
    }

    sql += ` ORDER BY r.created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(parseInt(limit), offset);

    const result = await query(sql, params);
    res.json({ reports: result.rows });
  } catch (err) {
    console.error('Admin get reports error:', err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

exports.resolveReport = async (req, res) => {
  try {
    const { reportId } = req.params;
    const { status, admin_note } = req.body;

    await query(
      'UPDATE reports SET status = $1, admin_note = $2, resolved_by = $3 WHERE id = $4',
      [status, admin_note, req.user.id, reportId]
    );

    res.json({ message: 'Şikayet güncellendi' });
  } catch (err) {
    console.error('Resolve report error:', err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

exports.verifyUser = async (req, res) => {
  try {
    const { userId } = req.params;
    await query('UPDATE profiles SET is_verified = true WHERE user_id = $1', [userId]);
    res.json({ message: 'Kullanıcı doğrulandı' });
  } catch (err) {
    console.error('Verify user error:', err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};
