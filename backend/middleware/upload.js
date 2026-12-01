const multer = require('multer');
const path = require('path');

// Giữ file trong bộ nhớ để backend có thể chuyển tiếp lên Cloudinary.
// Không lưu ảnh vào filesystem tạm của môi trường serverless như Vercel.

const fileFilter = (req, file, cb) => {
  const cacDinhDangAnh = /jpeg|jpg|png|webp/;
  const kiemTraDuoi = cacDinhDangAnh.test(path.extname(file.originalname).toLowerCase());
  const kiemTraMime = cacDinhDangAnh.test(file.mimetype);

  if (kiemTraDuoi && kiemTraMime) {
    cb(null, true);
  } else {
    cb(new Error('Chỉ chấp nhận định dạng ảnh (jpg, jpeg, png, webp)!'), false);
  }
};

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // Tối đa 5MB/ảnh
});

module.exports = upload;
