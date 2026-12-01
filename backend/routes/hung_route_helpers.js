const { param, body, query } = require('express-validator');
const kiemTraDuLieu = require('../middleware/kiem_tra_du_lieu');
const { yeuCauDangNhap, yeuCauChuTro } = require('../middleware/yeu_cau_quyen_chu_tro');
const { xacThuc } = require('../middleware/xac_thuc');

function xacThucTuyChon(req, res, next) {
  if (!req.headers.authorization) return next();
  return xacThuc(req, res, next);
}

module.exports = { param, body, query, kiemTraDuLieu, yeuCauDangNhap, yeuCauChuTro, xacThucTuyChon };
