const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendVerificationEmail = async (email, token) => {
  const transporter = createTransporter();
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;

  await transporter.sendMail({
    from: `"Oyunbul.com" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'Oyunbul.com - Email Doğrulama',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #3B82F6; padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">Oyunbul.com</h1>
          <p style="color: #BFDBFE; margin: 5px 0;">Sosyal Aktivite Platformu</p>
        </div>
        <div style="padding: 30px; background: #f9f9f9;">
          <h2>Email Adresinizi Doğrulayın</h2>
          <p>Oyunbul.com'a hoş geldiniz! Hesabınızı aktifleştirmek için aşağıdaki butona tıklayın.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verifyUrl}"
               style="background: #3B82F6; color: white; padding: 14px 28px; text-decoration: none;
                      border-radius: 8px; font-size: 16px; font-weight: bold;">
              Email'imi Doğrula
            </a>
          </div>
          <p style="color: #666; font-size: 14px;">Bu link 24 saat geçerlidir.</p>
        </div>
      </div>
    `,
  });
};

const sendPasswordResetEmail = async (email, token) => {
  const transporter = createTransporter();
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;

  await transporter.sendMail({
    from: `"Oyunbul.com" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'Oyunbul.com - Şifre Sıfırlama',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #3B82F6; padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">Oyunbul.com</h1>
        </div>
        <div style="padding: 30px; background: #f9f9f9;">
          <h2>Şifre Sıfırlama</h2>
          <p>Şifrenizi sıfırlamak için aşağıdaki butona tıklayın. Bu isteği siz yapmadıysanız lütfen dikkate almayın.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}"
               style="background: #EF4444; color: white; padding: 14px 28px; text-decoration: none;
                      border-radius: 8px; font-size: 16px; font-weight: bold;">
              Şifremi Sıfırla
            </a>
          </div>
          <p style="color: #666; font-size: 14px;">Bu link 1 saat geçerlidir.</p>
        </div>
      </div>
    `,
  });
};

module.exports = { sendVerificationEmail, sendPasswordResetEmail };
