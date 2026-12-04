const express = require('express');
const router = express.Router();
const { body, query, kiemTraDuLieu } = require('./hung_route_helpers');
const { xacThuc } = require('../middleware/xac_thuc');
const {
  layDanhSachOGhep,
  layHoSoCuaToi,
  layChiTietHoSoOGhep,
  taoHoSoOGhep,
  capNhatHoSoCuaToi,
  xoaHoSoCuaToi,
} = require('../controllers/o_ghep_controller');

router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('khuVuc').optional().isString().isLength({ max: 100 }),
  query('gioiTinh').optional().isIn(['nam', 'nu', 'khong_yeu_cau']),
  query('giaToiDa').optional().isFloat({ min: 0 }),
  query('thoiGianChuyenVao').optional().isISO8601(),
  kiemTraDuLieu,
], layDanhSachOGhep);
router.get('/cua-toi', xacThuc, layHoSoCuaToi);
router.get('/:maHoSo', layChiTietHoSoOGhep);

const kiemTraCapToaDo = body('toaDo').custom((toaDo, { req }) => {
  const lat = req.body.toaDo?.lat;
  const lng = req.body.toaDo?.lng;
  const coLat = lat !== undefined && lat !== null && lat !== '';
  const coLng = lng !== undefined && lng !== null && lng !== '';
  if (coLat !== coLng) throw new Error('Vui lòng nhập cả vĩ độ và kinh độ, hoặc để trống cả hai.');
  return true;
});

router.post('/', xacThuc, [
  body('tieuDe').trim().isLength({ min: 5, max: 150 }),
  body('khuVucMongMuon').trim().isLength({ min: 2, max: 200 }),
  body('giaMongMuon').isFloat({ min: 0 }),
  body('gioiTinhYeuCau').optional().isIn(['nam', 'nu', 'khong_yeu_cau']),
  body('thoiGianChuyenVao').optional({ values: 'null' }).isISO8601(),
  body('moTaBanThan').optional().isString().isLength({ max: 2000 }),
  body('thoiQuenSinhHoat').optional().isString().isLength({ max: 1000 }),
  body('soDienThoaiLienHe').optional().isString().isLength({ max: 30 }),
  body('toaDo.lat').optional({ values: 'null' }).isFloat({ min: -90, max: 90 }),
  body('toaDo.lng').optional({ values: 'null' }).isFloat({ min: -180, max: 180 }),
  body('trangThai').optional().isIn(['dang_tim', 'da_tim_duoc', 'an_tin']),
  kiemTraCapToaDo,
  kiemTraDuLieu,
], taoHoSoOGhep);
router.put('/cua-toi', xacThuc, [
  body('tieuDe').optional().trim().isLength({ min: 5, max: 150 }),
  body('khuVucMongMuon').optional().trim().isLength({ min: 2, max: 200 }),
  body('giaMongMuon').optional().isFloat({ min: 0 }),
  body('gioiTinhYeuCau').optional().isIn(['nam', 'nu', 'khong_yeu_cau']),
  body('thoiGianChuyenVao').optional({ values: 'null' }).isISO8601(),
  body('moTaBanThan').optional().isString().isLength({ max: 2000 }),
  body('thoiQuenSinhHoat').optional().isString().isLength({ max: 1000 }),
  body('soDienThoaiLienHe').optional().isString().isLength({ max: 30 }),
  body('toaDo.lat').optional({ values: 'null' }).isFloat({ min: -90, max: 90 }),
  body('toaDo.lng').optional({ values: 'null' }).isFloat({ min: -180, max: 180 }),
  body('trangThai').optional().isIn(['dang_tim', 'da_tim_duoc', 'an_tin']),
  kiemTraCapToaDo,
  kiemTraDuLieu,
], capNhatHoSoCuaToi);
router.delete('/cua-toi', xacThuc, xoaHoSoCuaToi);

module.exports = router;
