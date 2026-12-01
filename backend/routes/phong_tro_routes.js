const express = require('express');
const router = express.Router();
const { xacThuc } = require('../middleware/xac_thuc');
const { body, param, kiemTraDuLieu } = require('./hung_route_helpers');
const {
  layDanhSachPhongTro,
  layChiTietPhongTro,
  taoPhongTro,
  capNhatPhongTro,
  xoaPhongTro,
} = require('../controllers/phong_tro_controller');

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

router.use(xacThuc, chiChuTro);

router.get('/', layDanhSachPhongTro);
router.get('/:maPhong', [param('maPhong').isMongoId(), kiemTraDuLieu], layChiTietPhongTro);
router.post('/', [
  body('dayTroId').isMongoId(),
  body('soPhong').trim().isLength({ min: 1, max: 30 }),
  body('loaiPhong').optional().isIn(['', 'CHUNG_CU', 'CHUNG_CU_MINI', 'GAC_XEP', 'STUDIO']),
  body('tang').optional().isInt({ min: 0, max: 200 }),
  body('giaThue').isFloat({ min: 0 }),
  body('tienCocMacDinh').optional().isFloat({ min: 0 }),
  body('dienTich').isFloat({ min: 1, max: 10000 }),
  body('soNguoiToiDa').optional().isInt({ min: 1, max: 100 }),
  body('noiThat').optional().isArray({ max: 100 }),
  body('hinhAnh').optional().isArray({ max: 30 }),
  body('trangThai').optional().isIn(['TRONG', 'BAO_TRI']),
  kiemTraDuLieu,
], taoPhongTro);
router.put('/:maPhong', [
  param('maPhong').isMongoId(),
  body('soPhong').optional().trim().isLength({ min: 1, max: 30 }),
  body('loaiPhong').optional().isIn(['', 'CHUNG_CU', 'CHUNG_CU_MINI', 'GAC_XEP', 'STUDIO']),
  body('tang').optional().isInt({ min: 0, max: 200 }),
  body('giaThue').optional().isFloat({ min: 0 }),
  body('tienCocMacDinh').optional().isFloat({ min: 0 }),
  body('dienTich').optional().isFloat({ min: 1, max: 10000 }),
  body('soNguoiToiDa').optional().isInt({ min: 1, max: 100 }),
  body('noiThat').optional().isArray({ max: 100 }),
  body('hinhAnh').optional().isArray({ max: 30 }),
  body('trangThai').optional().isIn(['TRONG', 'DANG_O', 'BAO_TRI']),
  kiemTraDuLieu,
], capNhatPhongTro);
router.delete('/:maPhong', [param('maPhong').isMongoId(), kiemTraDuLieu], xoaPhongTro);

module.exports = router;
