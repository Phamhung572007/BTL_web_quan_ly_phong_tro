const express = require('express');
const router = express.Router();
const { xacThuc, phanQuyen } = require('../middleware/xac_thuc');
const {
  layDanhSachSuaChua,
  demYeuCauChoXuLy,
  layChiTietSuaChua,
  taoYeuCauSuaChua,
  capNhatTrangThaiSuaChua,
} = require('../controllers/sua_chua_controller');
const { body, param, kiemTraDuLieu } = require('./hung_route_helpers');

router.get('/', xacThuc, layDanhSachSuaChua);
router.get('/cho-xu-ly/dem', xacThuc, phanQuyen('CHU_TRO', 'ADMIN'), demYeuCauChoXuLy);
router.get('/:maYeuCau', xacThuc, [param('maYeuCau').isMongoId(), kiemTraDuLieu], layChiTietSuaChua);
router.post('/', xacThuc, phanQuyen('KHACH_THUE'), [
  body('tieuDe').trim().isLength({ min: 3, max: 150 }),
  body('moTa').trim().isLength({ min: 5, max: 3000 }),
  body('mucDoUuTien').optional().isIn(['THAP', 'TRUNG_BINH', 'CAO', 'KHAN_CAP']),
  body('hinhAnh').optional().isArray({ max: 8 }),
  body('hinhAnh.*').optional().isString().isLength({ max: 1000 }),
  kiemTraDuLieu,
], taoYeuCauSuaChua);
router.patch('/:maYeuCau/trang-thai', xacThuc, phanQuyen('CHU_TRO', 'ADMIN'), [
  param('maYeuCau').isMongoId(),
  body('trangThai').isIn(['CHO_XU_LY', 'DANG_XU_LY', 'HOAN_THANH', 'TU_CHOI']),
  body('phanHoiChuTro').optional().isString().isLength({ max: 2000 }),
  body('chiPhiSuaChua').optional().isFloat({ min: 0 }),
  kiemTraDuLieu,
], capNhatTrangThaiSuaChua);

module.exports = router;
