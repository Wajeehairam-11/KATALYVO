const express = require("express");
const rateLimit = require("express-rate-limit");

const {
  sendGuestVisitNotification,
} = require("../controllers/notificationController");

const router = express.Router();

// Limit repeated notification requests
const guestVisitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

router.post("/guest-visit", guestVisitLimiter, sendGuestVisitNotification);

module.exports = router;