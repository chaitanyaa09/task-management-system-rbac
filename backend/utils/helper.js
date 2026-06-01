const jwt = require('jsonwebtoken');

/**
 * Generate JWT token signed with user ID
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  });
};

module.exports = {
  generateToken,
};
