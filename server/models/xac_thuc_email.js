const mongoose = require('mongoose');

const xacThucEmailSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    hoTen: { type: String, required: true, trim: true },
    matKhau: { type: String, required: true },
    soDienThoai: { type: String, required: true, trim: true },
    vaiTro: { type: String, enum: ['CHU_TRO', 'KHACH_THUE'], required: true },
    maXacMinhHash: { type: String, required: true, select: false },
    hetHanLuc: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },
    guiLaiSauLuc: { type: Date, required: true },
    soLanNhapSai: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('XacThucEmail', xacThucEmailSchema);
