const bcrypt = require('bcryptjs');
const crypto = require('node:crypto');
const NguoiDung = require('../models/nguoi_dung');
const NguoiThue = require('../models/nguoi_thue');
const XacThucEmail = require('../models/xac_thuc_email');
const generateToken = require('../utils/generateToken');
const { guiThanhCong, guiThatBai } = require('../utils/phan_hoi_api');
const { guiMaXacMinhEmail } = require('../services/email_service');

const THOI_HAN_MA_PHUT = 10;
const THOI_GIAN_CHO_GUI_LAI_GIAY = 60;
const SO_LAN_NHAP_SAI_TOI_DA = 5;

function chuanHoaEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function taoHashMaXacMinh(email, maXacMinh) {
  return crypto
    .createHmac('sha256', process.env.EMAIL_OTP_SECRET)
    .update(`${email}:${maXacMinh}`)
    .digest('hex');
}

function maXacMinhHopLe(email, maNhapVao, maDaHash) {
  if (typeof maDaHash !== 'string' || !/^[a-f0-9]{64}$/i.test(maDaHash)) return false;
  const hashNhapVao = Buffer.from(taoHashMaXacMinh(email, maNhapVao), 'hex');
  const hashDaLuu = Buffer.from(maDaHash, 'hex');
  return hashNhapVao.length === hashDaLuu.length
    && crypto.timingSafeEqual(hashNhapVao, hashDaLuu);
}

function duLieuNguoiDung(nguoiDung) {
  return {
    _id: nguoiDung._id,
    hoTen: nguoiDung.hoTen,
    email: nguoiDung.email,
    soDienThoai: nguoiDung.soDienThoai,
    anhDaiDien: nguoiDung.anhDaiDien,
    vaiTro: nguoiDung.vaiTro,
    trangThai: nguoiDung.trangThai,
  };
}

function guiPhienDangNhap(res, nguoiDung, message, statusCode = 200) {
  const token = generateToken(nguoiDung._id, nguoiDung.vaiTro);
  return guiThanhCong(res, {
    statusCode,
    message,
    data: { token, nguoiDung: duLieuNguoiDung(nguoiDung) },
  });
}

// POST /api/dang-ky/gui-ma: lưu bản đăng ký chờ và gửi OTP tới email.
const guiMaDangKy = async (req, res, next) => {
  try {
    const { hoTen, email, matKhau, soDienThoai, vaiTro } = req.body || {};
    const emailChuanHoa = chuanHoaEmail(email);
    const hoTenChuanHoa = typeof hoTen === 'string' ? hoTen.trim() : '';
    const dienThoaiChuanHoa = typeof soDienThoai === 'string' ? soDienThoai.trim() : '';

    if (!hoTenChuanHoa || !emailChuanHoa || !matKhau || !dienThoaiChuanHoa) {
      return guiThatBai(res, {
        statusCode: 400,
        message: 'Vui lòng nhập đầy đủ thông tin đăng ký.',
      });
    }

    if (!/^\S+@\S+\.\S+$/.test(emailChuanHoa)) {
      return guiThatBai(res, { statusCode: 400, message: 'Email không đúng định dạng.' });
    }

    if (
      typeof matKhau !== 'string'
      || matKhau.length < 8
      || Buffer.byteLength(matKhau, 'utf8') > 72
    ) {
      return guiThatBai(res, {
        statusCode: 400,
        message: 'Mật khẩu cần ít nhất 8 ký tự và tối đa 72 byte.',
      });
    }

    if (!/^(0|\+84)[0-9]{9,10}$/.test(dienThoaiChuanHoa)) {
      return guiThatBai(res, { statusCode: 400, message: 'Số điện thoại không hợp lệ.' });
    }

    if (!process.env.EMAIL_OTP_SECRET || process.env.EMAIL_OTP_SECRET.length < 32) {
      return guiThatBai(res, {
        statusCode: 503,
        message: 'Máy chủ cần cấu hình EMAIL_OTP_SECRET dài tối thiểu 32 ký tự trong backend/.env.',
      });
    }

    const taiKhoanTonTai = await NguoiDung.exists({ email: emailChuanHoa });
    if (taiKhoanTonTai) {
      return guiThatBai(res, {
        statusCode: 409,
        message: 'Email này đã được sử dụng.',
      });
    }

    const lucHienTai = new Date();
    let banDangKy = await XacThucEmail.findOne({ email: emailChuanHoa });
    if (banDangKy && banDangKy.guiLaiSauLuc > lucHienTai) {
      const choConLai = Math.ceil((banDangKy.guiLaiSauLuc - lucHienTai) / 1000);
      return guiThatBai(res, {
        statusCode: 429,
        message: `Vui lòng chờ ${choConLai} giây rồi gửi lại mã.`,
        data: { guiLaiSauGiay: choConLai },
      });
    }

    const maXacMinh = crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
    const matKhauMaHoa = await bcrypt.hash(matKhau, 10);
    const hetHanLuc = new Date(lucHienTai.getTime() + THOI_HAN_MA_PHUT * 60 * 1000);

    if (!banDangKy) banDangKy = new XacThucEmail({ email: emailChuanHoa });
    Object.assign(banDangKy, {
      hoTen: hoTenChuanHoa,
      matKhau: matKhauMaHoa,
      soDienThoai: dienThoaiChuanHoa,
      vaiTro: vaiTro === 'CHU_TRO' ? 'CHU_TRO' : 'KHACH_THUE',
      maXacMinhHash: taoHashMaXacMinh(emailChuanHoa, maXacMinh),
      hetHanLuc,
      guiLaiSauLuc: new Date(lucHienTai.getTime() + THOI_GIAN_CHO_GUI_LAI_GIAY * 1000),
      soLanNhapSai: 0,
    });
    await banDangKy.save();

    try {
      await guiMaXacMinhEmail(emailChuanHoa, maXacMinh);
    } catch (error) {
      await XacThucEmail.deleteOne({ _id: banDangKy._id });
      console.error('Không gửi được email xác minh:', error.message);
      const laChuaCauHinh = error.code === 'EMAIL_SMTP_CHUA_CAU_HINH';
      return guiThatBai(res, {
        statusCode: laChuaCauHinh ? 503 : 502,
        message: laChuaCauHinh
          ? 'Máy chủ chưa cấu hình email. Hãy thêm thông tin SMTP vào backend/.env.'
          : 'Chưa gửi được email xác minh. Hãy kiểm tra cấu hình email rồi thử lại.',
      });
    }

    return guiThanhCong(res, {
      message: `Mã xác minh đã được gửi tới ${emailChuanHoa}. Mã có hiệu lực trong ${THOI_HAN_MA_PHUT} phút.`,
      data: {
        email: emailChuanHoa,
        hetHanSauGiay: THOI_HAN_MA_PHUT * 60,
        guiLaiSauGiay: THOI_GIAN_CHO_GUI_LAI_GIAY,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return guiThatBai(res, {
        statusCode: 409,
        message: 'Email này đã được dùng để đăng ký. Hãy đăng nhập hoặc dùng email khác.',
      });
    }
    next(error);
  }
};

// POST /api/dang-ky/xac-minh: chỉ tạo tài khoản sau khi OTP đã được xác minh.
const xacMinhDangKy = async (req, res, next) => {
  try {
    const emailChuanHoa = chuanHoaEmail(req.body?.email);
    const maXacMinh = typeof req.body?.maXacMinh === 'string' ? req.body.maXacMinh.trim() : '';

    if (!/^\S+@\S+\.\S+$/.test(emailChuanHoa) || !/^\d{6}$/.test(maXacMinh)) {
      return guiThatBai(res, {
        statusCode: 400,
        message: 'Vui lòng nhập email hợp lệ và mã xác minh gồm 6 chữ số.',
      });
    }

    if (!process.env.EMAIL_OTP_SECRET || process.env.EMAIL_OTP_SECRET.length < 32) {
      return guiThatBai(res, {
        statusCode: 503,
        message: 'Máy chủ cần cấu hình EMAIL_OTP_SECRET dài tối thiểu 32 ký tự trong backend/.env.',
      });
    }

    const banDangKy = await XacThucEmail.findOne({ email: emailChuanHoa }).select('+maXacMinhHash');
    if (!banDangKy) {
      return guiThatBai(res, {
        statusCode: 404,
        message: 'Không tìm thấy yêu cầu đăng ký. Hãy gửi mã xác minh mới.',
      });
    }

    if (banDangKy.hetHanLuc <= new Date()) {
      await banDangKy.deleteOne();
      return guiThatBai(res, {
        statusCode: 410,
        message: 'Mã xác minh đã hết hạn. Hãy gửi mã mới.',
      });
    }

    if (!maXacMinhHopLe(emailChuanHoa, maXacMinh, banDangKy.maXacMinhHash)) {
      banDangKy.soLanNhapSai += 1;
      const daVuotSoLanThu = banDangKy.soLanNhapSai >= SO_LAN_NHAP_SAI_TOI_DA;
      if (daVuotSoLanThu) await banDangKy.deleteOne();
      else await banDangKy.save();

      return guiThatBai(res, {
        statusCode: 400,
        message: daVuotSoLanThu
          ? 'Bạn đã nhập sai quá số lần cho phép. Hãy gửi mã xác minh mới.'
          : `Mã xác minh không đúng. Bạn còn ${SO_LAN_NHAP_SAI_TOI_DA - banDangKy.soLanNhapSai} lần thử.`,
      });
    }

    const taiKhoanTonTai = await NguoiDung.exists({ email: emailChuanHoa });
    if (taiKhoanTonTai) {
      await banDangKy.deleteOne();
      return guiThatBai(res, { statusCode: 409, message: 'Email này đã được sử dụng.' });
    }

    const nguoiDung = await NguoiDung.create({
      hoTen: banDangKy.hoTen,
      email: emailChuanHoa,
      matKhau: banDangKy.matKhau,
      soDienThoai: banDangKy.soDienThoai,
      vaiTro: banDangKy.vaiTro,
    });

    if (nguoiDung.vaiTro === 'KHACH_THUE') {
      await NguoiThue.updateMany(
        { email: nguoiDung.email, nguoiDungId: null },
        { $set: { nguoiDungId: nguoiDung._id } }
      );
    }

    await banDangKy.deleteOne().catch(() => {});

    return guiPhienDangNhap(res, nguoiDung, 'Email đã được xác minh, tài khoản được tạo thành công.', 201);
  } catch (error) {
    if (error.code === 11000) {
      return guiThatBai(res, { statusCode: 409, message: 'Email này đã được sử dụng.' });
    }
    next(error);
  }
};

// POST /api/dang-nhap
const dangNhap = async (req, res, next) => {
  try {
    const email = chuanHoaEmail(req.body?.email);
    const { matKhau } = req.body || {};

    if (!email || !matKhau) {
      return guiThatBai(res, {
        statusCode: 400,
        message: 'Vui lòng nhập email và mật khẩu.',
      });
    }

    const nguoiDung = await NguoiDung.findOne({ email });
    if (!nguoiDung || !(await bcrypt.compare(matKhau, nguoiDung.matKhau))) {
      return guiThatBai(res, {
        statusCode: 401,
        message: 'Email hoặc mật khẩu không chính xác.',
      });
    }

    if (nguoiDung.trangThai !== 'HOAT_DONG') {
      return guiThatBai(res, {
        statusCode: 403,
        message: 'Tài khoản của bạn đã bị khóa.',
      });
    }

    return guiPhienDangNhap(res, nguoiDung, 'Đăng nhập thành công.');
  } catch (error) {
    next(error);
  }
};

// POST /api/dang-xuat
const dangXuat = (req, res) => guiThanhCong(res, { message: 'Đăng xuất thành công.' });

module.exports = { guiMaDangKy, xacMinhDangKy, dangNhap, dangXuat };
