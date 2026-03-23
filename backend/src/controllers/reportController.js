const { query } = require('../config/database');

exports.createReport = async (req, res) => {
  try {
    const { reported_user_id, reported_listing_id, reason, description } = req.body;

    if (!reported_user_id && !reported_listing_id) {
      return res.status(400).json({ error: 'Şikayet edilen kullanıcı veya ilan gerekli' });
    }

    const result = await query(
      `INSERT INTO reports (reporter_id, reported_user_id, reported_listing_id, reason, description)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [req.user.id, reported_user_id || null, reported_listing_id || null, reason, description]
    );

    res.status(201).json({ message: 'Şikayet gönderildi', id: result.rows[0].id });
  } catch (err) {
    console.error('Create report error:', err);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};
