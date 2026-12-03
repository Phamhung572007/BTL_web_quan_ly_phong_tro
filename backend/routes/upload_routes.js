const express = require('express');
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const cloudinary = require('cloudinary').v2;
const router = express.Router();
const upload = require('../middleware/upload');
const { xacThuc } = require('../middleware/xac_thuc');
const { guiThanhCong, guiThatBai } = require('../utils/phan_hoi_api');

const layCauHinhCloudinary = () => ({
  // Trim các giá trị copy/paste từ dashboard để tránh chữ ký sai do khoảng trắng.
  cloudName: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
  apiKey: process.env.CLOUDINARY_API_KEY?.trim(),
  apiSecret: process.env.CLOUDINARY_API_SECRET?.trim(),
});

const daCauHinhCloudinary = ({ cloudName, apiKey, apiSecret }) =>
  Boolean(cloudName && apiKey && apiSecret);

// Frontend gửi ảnh thẳng tới Cloudinary; API secret chỉ được dùng ở backend.
router.post('/signature', xacThuc, (req, res) => {
  const cauHinh = layCauHinhCloudinary();
  if (!daCauHinhCloudinary(cauHinh)) {
    return guiThatBai(res, {
      statusCode: 503,
      message: 'Máy chủ chưa được cấu hình Cloudinary.',
    });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = process.env.CLOUDINARY_FOLDER?.trim() || 'staysync';
  cloudinary.config({ cloud_name: cauHinh.cloudName, api_key: cauHinh.apiKey, api_secret: cauHinh.apiSecret });
  const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, cauHinh.apiSecret);

  return guiThanhCong(res, {
    message: 'Đã tạo chữ ký tải ảnh.',
    data: { cloudName: cauHinh.cloudName, apiKey: cauHinh.apiKey, timestamp, folder, signature },
  });
});

// POST /api/upload/anh
router.post('/anh', xacThuc, (req, res) => {
  upload.array('images', 5)(req, res, async (err) => {
    if (err) {
      return guiThatBai(res, {
        statusCode: 400,
        message: err.message || 'Lỗi khi tải ảnh lên!',
      });
    }

    if (!req.files || req.files.length === 0) {
      return guiThatBai(res, {
        statusCode: 400,
        message: 'Vui lòng chọn ít nhất 1 hình ảnh!',
      });
    }

    const cauHinh = layCauHinhCloudinary();
    if (daCauHinhCloudinary(cauHinh)) {
      try {
        cloudinary.config({ cloud_name: cauHinh.cloudName, api_key: cauHinh.apiKey, api_secret: cauHinh.apiSecret });
        const folder = process.env.CLOUDINARY_FOLDER?.trim() || 'staysync';
        const urls = await Promise.all(req.files.map((file) => new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream({ folder, resource_type: 'image' }, (uploadError, result) => {
            if (uploadError) return reject(uploadError);
            resolve(result.secure_url);
          });
          stream.end(file.buffer);
        })));
        return guiThanhCong(res, { message: 'Tải ảnh lên thành công!', data: urls });
      } catch (uploadError) {
        console.error('Cloudinary upload failed:', uploadError.message);
        return guiThatBai(res, { statusCode: 502, message: 'Cloudinary không nhận được ảnh. Vui lòng thử lại.' });
      }
    }

    if (process.env.VERCEL) {
      return guiThatBai(res, {
        statusCode: 503,
        message: 'Máy chủ chưa được cấu hình Cloudinary.',
      });
    }

    try {
      const thuMucUpload = path.join(__dirname, '../uploads');
      await fs.mkdir(thuMucUpload, { recursive: true });
      const urls = await Promise.all(req.files.map(async (file) => {
        const duoiFile = path.extname(file.originalname).toLowerCase();
        const tenFile = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${duoiFile}`;
        await fs.writeFile(path.join(thuMucUpload, tenFile), file.buffer);
        return `/uploads/${tenFile}`;
      }));
      return guiThanhCong(res, { message: 'Tải ảnh lên thành công!', data: urls });
    } catch (saveError) {
      console.error('Local image save failed:', saveError.message);
      return guiThatBai(res, { statusCode: 500, message: 'Không thể lưu ảnh trên máy chủ.' });
    }
  });
});

module.exports = router;
