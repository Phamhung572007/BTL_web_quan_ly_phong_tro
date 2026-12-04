const jwt = require('jsonwebtoken');
const { layJwtSecret } = require('./jwt_secret');

const generateToken = (id, vaiTro) => {
  return jwt.sign(
    { id, vaiTro },
    layJwtSecret(),
    { expiresIn: '7d' }
  );
};

module.exports = generateToken;
