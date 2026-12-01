const YeuCauSuaChua = require('../models/yeu_cau_sua_chua');
const NguoiThue = require('../models/nguoi_thue');
const HopDong = require('../models/hop_dong');
const PhongTro = require('../models/phong_tro');
const { taoLoiHttp } = require('../middleware/yeu_cau_quyen_chu_tro');
const { guiThanhCong, guiThatBai } = require('../utils/phan_hoi_api');

function chuanHoaYeuCau(yeuCau) {
  const data = typeof yeuCau?.toObject === 'function' ? yeuCau.toObject() : yeuCau;
  const trangThaiCu = {
    cho_xu_ly: 'CHO_XU_LY', dang_sua: 'DANG_XU_LY', hoan_thanh: 'HOAN_THANH', tu_choi: 'TU_CHOI',
  };
  const mucDoCu = { thap: 'THAP', trung_binh: 'TRUNG_BINH', cao: 'CAO', khan_cap: 'KHAN_CAP' };
  const normalized = String(data.trangThai || '').toLowerCase();
  const priority = String(data.mucDoUuTien || '').toLowerCase();
  return {
    ...data,
    trangThai: trangThaiCu[normalized] || data.trangThai,
    mucDoUuTien: mucDoCu[priority] || data.mucDoUuTien,
    chiPhiSuaChua: Number(data.chiPhiSuaChua ?? data.chiPhiPhatSinh) || 0,
    phong: data.phongId,
    nguoiGui: data.nguoiGuiId,
  };
}

// GET /api/yeu-cau-sua-chua
const layDanhSachSuaChua = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const dieuKien = req.user.vaiTro === 'ADMIN'
      ? {}
      : req.user.vaiTro === 'CHU_TRO'
        ? { chuTroId: req.user._id }
        : { nguoiGuiId: req.user._id };

    const [danhSach, total] = await Promise.all([
      YeuCauSuaChua.find(dieuKien)
        .populate('phongId')
        .populate('nguoiGuiId', 'hoTen soDienThoai')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      YeuCauSuaChua.countDocuments(dieuKien),
    ]);

    const totalPages = Math.ceil(total / limit);

    return guiThanhCong(res, {
      message: 'Lấy danh sách yêu cầu sửa chữa thành công.',
      data: danhSach.map(chuanHoaYeuCau),
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/yeu-cau-sua-chua/:maYeuCau
const layChiTietSuaChua = async (req, res, next) => {
  try {
    const yeuCau = await YeuCauSuaChua.findById(req.params.maYeuCau)
      .populate('phongId')
      .populate('nguoiGuiId', 'hoTen soDienThoai');

    if (!yeuCau) {
      return guiThatBai(res, {
        statusCode: 404,
        message: 'Không tìm thấy yêu cầu sửa chữa.',
      });
    }

    const laChuTro = String(yeuCau.chuTroId) === String(req.user._id);
    const laNguoiGui = String(yeuCau.nguoiGuiId?._id || yeuCau.nguoiGuiId) === String(req.user._id);

    if (!laChuTro && !laNguoiGui && req.user.vaiTro !== 'ADMIN') {
      return guiThatBai(res, {
        statusCode: 403,
        message: 'Bạn không có quyền xem yêu cầu sửa chữa này.',
      });
    }

    return guiThanhCong(res, {
      message: 'Lấy chi tiết yêu cầu sửa chữa thành công.',
      data: chuanHoaYeuCau(yeuCau),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/yeu-cau-sua-chua
const taoYeuCauSuaChua = async (req, res, next) => {
  try {
    const hoSos = await NguoiThue.find({ nguoiDungId: req.user._id }).select('_id chuTroId').lean();
    if (!hoSos.length) throw taoLoiHttp(403, 'Tài khoản chưa được liên kết với hồ sơ người thuê.');
    const tenantIds = hoSos.map((hoSo) => hoSo._id);
    const hopDong = await HopDong.findOne({
      trangThai: 'HIEU_LUC',
      $or: [{ nguoiThueId: { $in: tenantIds } }, { danhSachNguoiO: { $in: tenantIds } }],
    }).sort({ ngayBatDau: -1 }).select('phongTroId chuTroId').lean();
    if (!hopDong?.phongTroId) throw taoLoiHttp(403, 'Hồ sơ người thuê chưa có hợp đồng hiệu lực.');

    const phong = await PhongTro.findOne({ _id: hopDong.phongTroId, chuTroId: hopDong.chuTroId }).select('_id chuTroId').lean();
    if (!phong) throw taoLoiHttp(404, 'Không tìm thấy phòng thuộc hợp đồng của bạn.');

    const yeuCauMoi = await YeuCauSuaChua.create({
      tieuDe: req.body.tieuDe,
      moTa: req.body.moTa,
      mucDoUuTien: req.body.mucDoUuTien,
      hinhAnh: req.body.hinhAnh || [],
      phongId: phong._id,
      chuTroId: phong.chuTroId,
      nguoiGuiId: req.user._id,
    });

    return guiThanhCong(res, {
      statusCode: 201,
      message: 'Gửi yêu cầu sửa chữa thành công.',
      data: chuanHoaYeuCau(yeuCauMoi),
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/yeu-cau-sua-chua/:maYeuCau/trang-thai
const capNhatTrangThaiSuaChua = async (req, res, next) => {
  try {
    const { trangThai, phanHoiChuTro, chiPhiSuaChua } = req.body;

    if (!['CHO_XU_LY', 'DANG_XU_LY', 'HOAN_THANH', 'TU_CHOI'].includes(trangThai)) {
      throw taoLoiHttp(400, 'Trạng thái sửa chữa không hợp lệ.');
    }
    const dieuKien = { _id: req.params.maYeuCau };
    if (req.user.vaiTro !== 'ADMIN') dieuKien.chuTroId = req.user._id;

    const yeuCau = await YeuCauSuaChua.findOneAndUpdate(
      dieuKien,
      {
        trangThai,
        phanHoiChuTro: String(phanHoiChuTro || '').trim().slice(0, 2000),
        chiPhiSuaChua: Number(chiPhiSuaChua) || 0,
      },
      { new: true, runValidators: true }
    );

    if (!yeuCau) {
      return guiThatBai(res, {
        statusCode: 404,
        message: 'Không tìm thấy yêu cầu sửa chữa hoặc bạn không có quyền cập nhật.',
      });
    }

    return guiThanhCong(res, {
      message: 'Cập nhật trạng thái sửa chữa thành công.',
      data: chuanHoaYeuCau(yeuCau),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  layDanhSachSuaChua,
  layChiTietSuaChua,
  taoYeuCauSuaChua,
  capNhatTrangThaiSuaChua,
};
