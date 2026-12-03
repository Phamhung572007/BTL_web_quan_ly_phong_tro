const express = require('express');
const router = express.Router();
const { xacThuc } = require('../middleware/xac_thuc');
const { param, query, body, kiemTraDuLieu } = require('./hung_route_helpers');
const {
  layDanhSachTinDang,
  layChiTietTinDang,
  taoTinDang,
  capNhatTinDang,
  doiTrangThaiTinDang,
  xoaTinDang,
} = require('../controllers/tin_dang_controller');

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


const xacThucTuyChon = (req, res, next) => {
  if (req.headers.authorization) {
    return xacThuc(req, res, next);
  }
  next();
};


router.get('/', xacThucTuyChon, [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('tu-khoa').optional().isString().isLength({ max: 100 }),
  query('tinh').optional().isString().isLength({ max: 100 }),
  query('quan').optional().isString().isLength({ max: 100 }),
  query('gia-tu').optional().isFloat({ min: 0 }),
  query('gia-den').optional().isFloat({ min: 0 }),
  query('dien-tich-tu').optional().isFloat({ min: 0 }),
  query('dien-tich-den').optional().isFloat({ min: 0 }),
  query('lat').optional().isFloat({ min: -90, max: 90 }),
  query('lng').optional().isFloat({ min: -180, max: 180 }),
  query('ban-kinh-km').optional().isFloat({ min: 0.1, max: 500 }),
  query('sap-xep').optional().isIn(['moi-nhat', 'gia-tang', 'gia-giam', 'dien-tich-giam']),
  query('cua-toi').optional().isBoolean(),
  kiemTraDuLieu,
], layDanhSachTinDang);
router.get('/:maTinDang', [param('maTinDang').isMongoId(), kiemTraDuLieu], layChiTietTinDang);


router.post('/', xacThuc, chiChuTro, [
  body('phongTroId').isMongoId(),
  body('tieuDe').trim().isLength({ min: 5, max: 150 }),
  body('moTaChiTiet').trim().isLength({ min: 10, max: 5000 }),
  body('giaChoThue').optional().isFloat({ min: 0 }),
  body('dienTich').optional().isFloat({ min: 1, max: 10000 }),
  body('hinhAnh').isArray({ min: 1, max: 20 }),
  body('hinhAnh.*').isString().isLength({ min: 1, max: 1000 }),
  body('soDienThoaiLienHe').trim().matches(/^[0-9+() .-]{8,30}$/),
  kiemTraDuLieu,
], taoTinDang);
router.put('/:maTinDang', xacThuc, chiChuTro, [
  param('maTinDang').isMongoId(),
  body('tieuDe').optional().trim().isLength({ min: 5, max: 150 }),
  body('moTaChiTiet').optional().trim().isLength({ min: 10, max: 5000 }),
  body('giaChoThue').optional().isFloat({ min: 0 }),
  body('dienTich').optional().isFloat({ min: 1, max: 10000 }),
  body('hinhAnh').optional().isArray({ min: 1, max: 20 }),
  body('hinhAnh.*').optional().isString().isLength({ min: 1, max: 1000 }),
  body('soDienThoaiLienHe').optional().trim().matches(/^[0-9+() .-]{8,30}$/),
  kiemTraDuLieu,
], capNhatTinDang);
router.patch('/:maTinDang/trang-thai', xacThuc, chiChuTro, [
  param('maTinDang').isMongoId(),
  body('trangThai').optional().isIn(['DANG_HIEN_THI', 'DA_AN']),
  kiemTraDuLieu,
], doiTrangThaiTinDang);
router.delete('/:maTinDang', xacThuc, chiChuTro, [param('maTinDang').isMongoId(), kiemTraDuLieu], xoaTinDang);

module.exports = router;
