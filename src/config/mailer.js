const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_APP_PASSWORD,
  },
});

const verifyMailer = async () => {
  try {
    await transporter.verify();
    console.log("Gmail SMTP Connected Successfully!");
  } catch (error) {
    console.error("Gmail SMTP Error:", error.message);
  }
};

verifyMailer();

const sendEmail = async ({ to, subject, html }) => {
  return await transporter.sendMail({
    from: `"KATALYVO Notifications" <${process.env.SMTP_EMAIL}>`,
    to,
    subject,
    html,
  });
};

module.exports = sendEmail;