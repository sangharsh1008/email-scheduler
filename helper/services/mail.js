const nodemailer = require('nodemailer');

const user = process.env.GMAIL_USER;
const pass = process.env.GMAIL_PASS;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 465,
  secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : true,
  auth: {
    user: user,
    pass: pass,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

const sendMail = async ({
  emailTo = user,
  subject = undefined,
  text = undefined,
  attachments = undefined,
}) => {
  var mailOptions = {
    from: user,
    to: emailTo,
    subject: subject || 'Sheet Export',
    text: text || '',
    attachments,
  };
  const info = await transporter.sendMail(mailOptions);
  console.log('sendMail success:', info && info.messageId);
  return info;
};

module.exports = { sendMail };
