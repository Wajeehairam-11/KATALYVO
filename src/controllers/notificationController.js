const sendEmail = require("../config/mailer");

const sendGuestVisitNotification = async (req, res) => {
  try {
    await sendEmail({
      to: process.env.NOTIFICATION_EMAIL,
      subject: "KATALYVO - New Guest Mode Visit",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #35483F;">KATALYVO</h2>
          <h3>New Guest Mode Visit</h3>
          <p>Someone has accessed KATALYVO using Guest Mode.</p>
          <p><strong>Event:</strong> Guest Mode Access</p>
          <p><strong>Date:</strong> ${new Date().toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
          })}</p>
          <hr />
          <p style="color: #777;">This is an automated notification from KATALYVO.</p>
        </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message: "Guest visit notification sent",
    });
  } catch (error) {
    console.error("Guest notification error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to send notification",
    });
  }
};

module.exports = { sendGuestVisitNotification };