const nodemailer = require("nodemailer");
const env = require("../config/env");

const isEmailConfigured = () => {
  return Boolean(env.smtp.host && env.smtp.port && env.smtp.user && env.smtp.pass && env.smtp.from);
};

const sendMail = async ({ to, subject, text, html, attachments = [] }) => {
  if (!isEmailConfigured()) {
    return {
      sent: false,
      message: "SMTP is not configured",
    };
  }

  const transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: Number(env.smtp.port),
    secure: Number(env.smtp.port) === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });

  await transporter.sendMail({
    from: env.smtp.from,
    to,
    subject,
    text,
    html,
    attachments,
  });

  return {
    sent: true,
    message: "Email sent successfully",
  };
};

module.exports = {
  isEmailConfigured,
  sendMail,
};
