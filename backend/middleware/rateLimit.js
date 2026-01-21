const rateLimit = require('express-rate-limit');

const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit to 5 requests per IP
  message: 'Too many reset requests. Please try again later.',
});

module.exports = forgotPasswordLimiter;
