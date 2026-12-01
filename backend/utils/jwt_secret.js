const PLACEHOLDERS = new Set([
  'secret',
  'changeme',
  'change-me',
  'replace-with-a-long-random-secret',
  'replace-with-at-least-32-random-characters',
]);

function layJwtSecret() {
  const secret = String(process.env.JWT_SECRET || '').trim();
  if (secret.length < 32 || PLACEHOLDERS.has(secret.toLowerCase())) {
    throw new Error('JWT_SECRET chưa được cấu hình an toàn. Hãy đặt chuỗi ngẫu nhiên tối thiểu 32 ký tự trong backend/.env.');
  }
  return secret;
}

module.exports = { layJwtSecret };
