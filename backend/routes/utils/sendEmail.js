const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // important for port 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

// 💣 DEBUG: Verify SMTP connection
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Transporter config failed:', error);
  } else {
    console.log('✅ Transporter is ready to send emails');
  }
});

async function sendResetEmail(to, token) {
  const resetLink = `http://localhost:3000/reset-password?token=${token}`;

  try {
    const info = await transporter.sendMail({
      from: '"Data Bank 👨‍💻" <smtp@mailtrap.io>',
      to,
      subject: '🔐 Password Reset Request',
      html: `
        <p>Hi there,</p>
        <p>You requested a password reset. Click the link below to proceed:</p>
        <a href="${resetLink}">${resetLink}</a>
        <p>This link will expire in 15 minutes.</p>
        <br>
        <p>If you didn't request this, ignore this email.</p>
      `,
    });
    console.log('✅ Email sent:', info.messageId);
  } catch (err) {
    console.error('❌ Email failed to send:', err);
  }
}

module.exports = sendResetEmail;
