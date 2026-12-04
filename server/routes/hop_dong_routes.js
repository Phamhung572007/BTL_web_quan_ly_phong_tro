const express = require('express');
const router = express.Router();
const { xacThuc } = require('../middleware/xac_thuc');
const { body, param, kiemTraDuLieu } = require('./hung_route_helpers');
const {
  layDanhSachHopDong,
  layChiTietHopDong,
  taoHopDong,
  capNhatHopDong,
  ketThucHopDong,
} = require('../controllers/hop_dong_controller');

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

router.get('/', layDanhSachHopDong);
router.get('/:maHopDong', [param('maHopDong').isMongoId(), kiemTraDuLieu], layChiTietHopDong);
router.post('/', [
  body('phongTroId').isMongoId(),
  body('nguoiThueId').isMongoId(),
  body('danhSachNguoiO').optional().isArray({ max: 100 }),
  body('danhSachNguoiO.*').optional().isMongoId(),
  body('ngayBatDau').isISO8601(),
  body('ngayKetThuc').isISO8601(),
  body('giaThueChot').isFloat({ min: 0 }),
  body('tienCoc').isFloat({ min: 0 }),
  body('chuKyThanhToan').optional().isInt({ min: 1, max: 12 }),
  body('ngayThuTienHangThang').optional().isInt({ min: 1, max: 28 }),
  kiemTraDuLieu,
], taoHopDong);
router.put('/:maHopDong', [
  param('maHopDong').isMongoId(),
  body('ngayKetThuc').optional().isISO8601(),
  body('giaThueChot').optional().isFloat({ min: 0 }),
  body('tienCoc').optional().isFloat({ min: 0 }),
  body('chuKyThanhToan').optional().isInt({ min: 1, max: 12 }),
  body('ngayThuTienHangThang').optional().isInt({ min: 1, max: 28 }),
  kiemTraDuLieu,
], capNhatHopDong);
router.patch('/:maHopDong/ket-thuc', [param('maHopDong').isMongoId(), kiemTraDuLieu], ketThucHopDong);

module.exports = router;
