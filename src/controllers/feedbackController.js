const Feedback = require("../models/Feedback");
const sendEmail = require("../config/mailer");

// Prevent HTML injection in email content
const escapeHtml = (value = "") => {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
};

const submitFeedback = async (req, res) => {
  try {
    const { name, rating, message } = req.body;

    // Validate input types
    if (
      typeof name !== "string" ||
      typeof message !== "string" ||
      !Number.isInteger(Number(rating))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid feedback details",
      });
    }

    const trimmedName = name.trim();
    const trimmedMessage = message.trim();
    const numericRating = Number(rating);

    // Validate input values
    if (
      trimmedName.length < 2 ||
      trimmedName.length > 50 ||
      trimmedMessage.length < 5 ||
      trimmedMessage.length > 1000 ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Please check your feedback details",
      });
    }

    // Save feedback in MongoDB
    const feedback = await Feedback.create({
      name: trimmedName,
      rating: numericRating,
      message: trimmedMessage,
    });

    // Send email notification in background
Promise.resolve()
  .then(() =>
    sendEmail({
      to: process.env.NOTIFICATION_EMAIL,
      subject: "KATALYVO - New Feedback Received",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #35483F;">KATALYVO</h2>
          <h3>New Feedback Received</h3>
          <p><strong>Name:</strong> ${escapeHtml(feedback.name)}</p>
          <p><strong>Rating:</strong> ${feedback.rating}/5 ⭐</p>
          <p><strong>Feedback:</strong></p>
          <p>${escapeHtml(feedback.message)}</p>
          <hr />
          <p style="color: #777;">Automated notification from KATALYVO.</p>
        </div>
      `,
    })
  )
  .catch((emailError) => {
    console.error("Feedback email error:", emailError.message);
  });

    // Respond immediately without waiting for email
    return res.status(201).json({
      success: true,
      message: "Feedback submitted successfully",
    });

  } catch (error) {
    console.error("Feedback submission error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to submit feedback",
    });
  }
};

module.exports = { submitFeedback };
