const express = require('express');
const router = express.Router();
const { xacThuc } = require('../middleware/xac_thuc');
const { body, param, kiemTraDuLieu } = require('./hung_route_helpers');
const {
  layDanhSachDayTro,
  layChiTietDayTro,
  taoDayTro,
  capNhatDayTro,
  xoaDayTro,
} = require('../controllers/day_tro_controller');

const chiChuTro = (req, res, next) => {
  if (!req.user || req.user.vaiTro !== 'CHU_TRO') {
    return res.status(403).json({
      success: false,
      message: 'Chức năng này chỉ dành cho tài khoản Chủ trọ.',
      data: null,
    });
  }
  next();
};

const kiemTraCapToaDo = body('lat').custom((lat, { req }) => {
  const coLat = lat !== undefined && lat !== null && lat !== '';
  const lng = req.body.lng;
  const coLng = lng !== undefined && lng !== null && lng !== '';
  if (coLat !== coLng) throw new Error('Vui lòng nhập cả vĩ độ và kinh độ, hoặc để trống cả hai.');
  return true;
});

router.use(xacThuc, chiChuTro);

router.get('/', layDanhSachDayTro);
router.get('/:maDayTro', [param('maDayTro').isMongoId(), kiemTraDuLieu], layChiTietDayTro);
router.post('/', [
  body('tenDayTro').trim().isLength({ min: 2, max: 120 }),
  body('diaChi.soNhaDuong').trim().notEmpty(),
  body('diaChi.quanHuyen').trim().notEmpty(),
  body('diaChi.tinhThanh').trim().notEmpty(),
  body('lat').optional().isFloat({ min: -90, max: 90 }),
  body('lng').optional().isFloat({ min: -180, max: 180 }),
  kiemTraCapToaDo,
  body('tienIchChung').optional().isArray({ max: 50 }),
  kiemTraDuLieu,
], taoDayTro);
router.put('/:maDayTro', [
  param('maDayTro').isMongoId(),
  body('tenDayTro').optional().trim().isLength({ min: 2, max: 120 }),
  body('diaChi.soNhaDuong').optional().trim().notEmpty(),
  body('diaChi.quanHuyen').optional().trim().notEmpty(),
  body('diaChi.tinhThanh').optional().trim().notEmpty(),
  body('lat').optional().isFloat({ min: -90, max: 90 }),
  body('lng').optional().isFloat({ min: -180, max: 180 }),
  kiemTraCapToaDo,
  body('tienIchChung').optional().isArray({ max: 50 }),
  kiemTraDuLieu,
], capNhatDayTro);
router.delete('/:maDayTro', [param('maDayTro').isMongoId(), kiemTraDuLieu], xoaDayTro);

module.exports = router;
