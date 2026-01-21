//middleware/auth
const jwt = require("jsonwebtoken");
const secret = process.env.JWT_SECRET || "yourSuperSecretKey123";

function authenticate(req, res, next) {
  // Grab token from cookie
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({ error: "Token missing" });
  }

  try {
    const decoded = jwt.verify(token, secret);
    req.user = decoded; // attach user info to request
    next();
  } catch (err) {
    res.status(403).json({ error: "Invalid or expired token" });
  }
}
module.exports = authenticate;

