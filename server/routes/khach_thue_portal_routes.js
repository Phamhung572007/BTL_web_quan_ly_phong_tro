const express = require('express');
const { xacThuc, phanQuyen } = require('../middleware/xac_thuc');
const { param } = require('express-validator');
const { kiemTraDuLieu } = require('../middleware/kiem_tra_du_lieu');
const { layDuLieuCuaToi, layHoaDonChiTietCuaToi } = require('../controllers/khach_thue_portal_controller');

const router = express.Router();
router.get('/cua-toi', xacThuc, phanQuyen('KHACH_THUE'), layDuLieuCuaToi);
router.get('/hoa-don/:maHoaDon', xacThuc, phanQuyen('KHACH_THUE'), [
  param('maHoaDon').isMongoId().withMessage('Mã hóa đơn không hợp lệ.'),
  kiemTraDuLieu,
], layHoaDonChiTietCuaToi);

module.exports = router;
