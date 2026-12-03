const mongoose = require('mongoose');

const hoSoOGhepSchema = new mongoose.Schema(
  {
    nguoiDangId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NguoiDung',
      required: true,
    },
    phongId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PhongTro',
      default: null,
    },
    tieuDe: {
      type: String,
      required: [true, 'Vui lòng nhập tiêu đề tìm ở ghép'],
      trim: true,
      minlength: [5, 'Tiêu đề cần ít nhất 5 ký tự'],
      maxlength: [150, 'Tiêu đề tối đa 150 ký tự'],
    },
    khuVucMongMuon: {
      type: String,
      required: [true, 'Vui lòng nhập khu vực mong muốn'],
      trim: true,
      minlength: [2, 'Khu vực cần ít nhất 2 ký tự'],
      maxlength: [200, 'Khu vực tối đa 200 ký tự'],
    },
    loaiPhong: {
      type: String,
      enum: ['', 'CHUNG_CU', 'CHUNG_CU_MINI', 'GAC_XEP', 'STUDIO'],
      default: '',
    },
    giaMongMuon: {
      type: Number,
      required: [true, 'Vui lòng nhập mức giá chia sẻ mong muốn'],
    },
    thoiGianChuyenVao: {
      type: Date,
      default: Date.now,
    },
    gioiTinhYeuCau: {
      type: String,
      enum: ['nam', 'nu', 'khong_yeu_cau'],
      default: 'khong_yeu_cau',
    },
    moTaBanThan: {
      type: String,
      default: '',
      maxlength: 2000,
    },
    thoiQuenSinhHoat: {
      type: String,
      default: '',
      maxlength: 1000,
    },
    soDienThoaiLienHe: {
      type: String,
      trim: true,
      default: '',
      maxlength: 30,
    },
    toaDo: {
      lat: { type: Number, min: -90, max: 90, default: null },
      lng: { type: Number, min: -180, max: 180, default: null },
    },
    trangThai: {
      type: String,
      enum: ['dang_tim', 'da_tim_duoc', 'an_tin'],
      default: 'dang_tim',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('HoSoOGhep', hoSoOGhepSchema);
