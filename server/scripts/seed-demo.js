const path = require('node:path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const NguoiDung = require('../models/nguoi_dung');

const TEN_DATABASE_DEMO = 'staysync_demo';
const cauHinhVaiTro = [
  {
    hoTen: 'Tài khoản chủ trọ demo',
    email: 'DEMO_CHU_TRO_EMAIL',
    matKhau: 'DEMO_CHU_TRO_PASSWORD',
    soDienThoai: 'DEMO_CHU_TRO_PHONE',
    vaiTro: 'CHU_TRO',
  },
  {
    hoTen: 'Tài khoản người thuê demo',
    email: 'DEMO_KHACH_THUE_EMAIL',
    matKhau: 'DEMO_KHACH_THUE_PASSWORD',
    soDienThoai: 'DEMO_KHACH_THUE_PHONE',
    vaiTro: 'KHACH_THUE',
  },
  {
    hoTen: 'Tài khoản quản trị demo',
    email: 'DEMO_ADMIN_EMAIL',
    matKhau: 'DEMO_ADMIN_PASSWORD',
    soDienThoai: 'DEMO_ADMIN_PHONE',
    vaiTro: 'ADMIN',
  },
];

function layTaiKhoanDemo(env) {
  return cauHinhVaiTro.map((vaiTro) => ({
    hoTen: vaiTro.hoTen,
    email: String(env[vaiTro.email] || '').trim().toLowerCase(),
    matKhau: String(env[vaiTro.matKhau] || ''),
    soDienThoai: String(env[vaiTro.soDienThoai] || '').trim(),
    vaiTro: vaiTro.vaiTro,
  }));
}

function kiemTraTaiKhoanDemo(taiKhoan) {
  if (!/^\S+@\S+\.\S+$/.test(taiKhoan.email)) {
    throw new Error(`Email demo không hợp lệ cho vai trò ${taiKhoan.vaiTro}.`);
  }
  if (taiKhoan.matKhau.length < 8 || Buffer.byteLength(taiKhoan.matKhau, 'utf8') > 72) {
    throw new Error(`Mật khẩu demo cho ${taiKhoan.vaiTro} cần từ 8 đến 72 byte.`);
  }
  if (!taiKhoan.soDienThoai) {
    throw new Error(`Thiếu số điện thoại demo cho vai trò ${taiKhoan.vaiTro}.`);
  }
}

async function napTaiKhoanDemo() {
  const duongDanEnv = path.resolve(__dirname, '../.env.demo');
  const cauHinh = dotenv.config({ path: duongDanEnv });

  if (cauHinh.error) {
    throw new Error('Không đọc được server/.env.demo. Hãy tạo file này từ server/.env.demo.example.');
  }

  const env = cauHinh.parsed || {};
  if (!env.MONGODB_URI || env.MONGODB_URI.includes('<') || env.MONGODB_URI.includes('>')) {
    throw new Error('Hãy điền MONGODB_URI thật của database demo trong server/.env.demo.');
  }
  if (env.MONGODB_DATABASE !== TEN_DATABASE_DEMO) {
    throw new Error(`Từ chối seed: MONGODB_DATABASE phải đúng là ${TEN_DATABASE_DEMO}.`);
  }
  if (env.ALLOW_DEMO_SEED !== 'YES') {
    throw new Error('Từ chối seed: hãy xác nhận ALLOW_DEMO_SEED=YES trong server/.env.demo.');
  }

  const taiKhoanDemo = layTaiKhoanDemo(env);
  taiKhoanDemo.forEach(kiemTraTaiKhoanDemo);

  await mongoose.connect(env.MONGODB_URI, {
    dbName: TEN_DATABASE_DEMO,
    serverSelectionTimeoutMS: Number(env.MONGODB_TIMEOUT_MS) || 10000,
    maxPoolSize: Number(env.MONGODB_MAX_POOL_SIZE) || 5,
  });

  for (const taiKhoan of taiKhoanDemo) {
    const matKhauMaHoa = await bcrypt.hash(taiKhoan.matKhau, 12);
    await NguoiDung.updateOne(
      { email: taiKhoan.email },
      {
        $set: {
          hoTen: taiKhoan.hoTen,
          email: taiKhoan.email,
          matKhau: matKhauMaHoa,
          soDienThoai: taiKhoan.soDienThoai,
          vaiTro: taiKhoan.vaiTro,
          trangThai: 'HOAT_DONG',
        },
      },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
    console.log(`Đã tạo/cập nhật tài khoản ${taiKhoan.vaiTro}: ${taiKhoan.email}`);
  }
}

napTaiKhoanDemo()
  .catch((error) => {
    console.error(`Seed demo thất bại: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
