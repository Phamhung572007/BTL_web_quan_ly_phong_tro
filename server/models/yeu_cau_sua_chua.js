const mongoose = require('mongoose');

const yeuCauSuaChuaSchema = new mongoose.Schema(
  {
    phongId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PhongTro',
      required: [true, 'Thiếu thông tin phòng trọ'],
    },
    nguoiGuiId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NguoiDung',
      required: [true, 'Thiếu thông tin người gửi'],
    },
    chuTroId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NguoiDung',
      required: [true, 'Thiếu thông tin chủ trọ'],
    },
    tieuDe: {
      type: String,
      required: [true, 'Vui lòng nhập tiêu đề sự cố'],
      trim: true,
      maxlength: [150, 'Tiêu đề tối đa 150 ký tự'],
    },
    moTa: {
      type: String,
      required: [true, 'Vui lòng mô tả chi tiết sự cố'],
      trim: true,
      maxlength: [3000, 'Mô tả tối đa 3000 ký tự'],
    },
    hinhAnh: [
      {
        type: String, // Mảng đường dẫn ảnh từ API upload Multer
      },
    ],
    mucDoUuTien: {
      type: String,
      enum: ['THAP', 'TRUNG_BINH', 'CAO', 'KHAN_CAP'],
      default: 'TRUNG_BINH',
    },
    trangThai: {
      type: String,
      enum: ['CHO_XU_LY', 'DANG_XU_LY', 'HOAN_THANH', 'TU_CHOI'],
      default: 'CHO_XU_LY',
    },
    phanHoiChuTro: {
      type: String,
      default: '',
    },
    chiPhiSuaChua: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('YeuCauSuaChua', yeuCauSuaChuaSchema);
