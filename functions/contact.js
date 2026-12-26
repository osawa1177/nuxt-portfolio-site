const express = require('express');
const nodemailer = require('nodemailer');

const TO = 'osawa.tomohisa07@gmail.com';

// 必須項目と最大文字数
const FIELDS = {
  lastName: 100,
  firstName: 100,
  email: 254,
  company: 200,
  inquiryType: 50,
  message: 5000,
};

const isValid = (body) =>
  Object.entries(FIELDS).every(
    ([key, max]) =>
      typeof body[key] === 'string' && body[key].trim() !== '' && body[key].length <= max
  ) && /^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(body.email);

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const app = express();
app.use(express.json());

app.post('/api/contact', async (req, res) => {
  const body = req.body || {};

  // 画面に見えない項目が埋まっていれば自動送信とみなし、送らずに成功を返す
  if (body.website) {
    return res.status(200).json({ success: true });
  }

  if (!isValid(body)) {
    return res.status(400).json({ success: false });
  }

  const { lastName, firstName, email, company, inquiryType, message } = body;

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      replyTo: email,
      to: TO,
      subject: `お問い合わせ：${lastName} ${firstName}`,
      text: `名前: ${lastName} ${firstName}\nメール: ${email}\n会社名: ${company}\nお問い合わせ種別: ${inquiryType}\n\n${message}`,
    });
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('送信エラー:', error);
    res.status(500).json({ success: false });
  }
});

module.exports = app;
