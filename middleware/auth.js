const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const Employer = require("../models/employer.model");

const authMiddleware = async (req, res, next) => {
  const token = req.cookies.jwtToken;

  if (!token) {
    return res.status(401).json({ message: "Not authenticated. Please login first." });
  }

  try {
    // decode JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    let account = null;

    if (decoded.role === "user") {
      account = await User.findById(decoded.id).select("-password");
    } else if (decoded.role === "employer") {
      account = await Employer.findById(decoded.id).select("-password");
    }

    if (!account) {
      return res.status(404).json({ message: "Account not found." });
    }

    // attach account and role to request
    req.user = account;
    req.role = decoded.role;

    next();
  } catch (err) {
    console.error("JWT Verification Error:", err.message);
    return res.status(401).json({ message: "Invalid or expired token." });
  }
};

module.exports = authMiddleware;
