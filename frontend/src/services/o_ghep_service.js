import api from './api';

const gioiTinhApi = { NAM: 'nam', NU: 'nu', KHONG_YEU_CAU: 'khong_yeu_cau' };
const trangThaiApi = { DANG_TIM: 'dang_tim', TAM_AN: 'an_tin' };
const gioiTinhUi = { nam: 'NAM', nu: 'NU', khong_yeu_cau: 'KHONG_YEU_CAU' };
const trangThaiUi = { dang_tim: 'DANG_TIM', an_tin: 'TAM_AN', da_tim_duoc: 'TAM_AN' };

export function chuanHoaHoSoOGhep(item) {
  if (!item || typeof item !== 'object') return item;
  const nguoiDang = item.nguoiDang || item.nguoiDangId || null;
  return {
    ...item,
    nguoiDang,
    nganSachToiDa: item.nganSachToiDa ?? item.giaMongMuon ?? 0,
    gioiTinhUuTien: item.gioiTinhUuTien || gioiTinhUi[item.gioiTinhYeuCau] || 'KHONG_YEU_CAU',
    ngayDuKienO: item.ngayDuKienO || item.thoiGianChuyenVao || null,
    thoiQuenSinhHoat: Array.isArray(item.thoiQuenSinhHoat)
      ? item.thoiQuenSinhHoat
      : String(item.thoiQuenSinhHoat || '').split(',').map((value) => value.trim()).filter(Boolean),
    trangThai: trangThaiUi[item.trangThai] || item.trangThai || 'DANG_TIM',
  };
}

function chuyenHoSoSangApi(duLieu) {
  return {
    tieuDe: duLieu.tieuDe,
    khuVucMongMuon: duLieu.khuVucMongMuon,
    loaiPhong: duLieu.loaiPhong || '',
    giaMongMuon: Number(duLieu.nganSachToiDa) || 0,
    gioiTinhYeuCau: gioiTinhApi[duLieu.gioiTinhUuTien] || 'khong_yeu_cau',
    thoiGianChuyenVao: duLieu.ngayDuKienO || null,
    thoiQuenSinhHoat: Array.isArray(duLieu.thoiQuenSinhHoat)
      ? duLieu.thoiQuenSinhHoat.join(', ')
      : duLieu.thoiQuenSinhHoat || '',
    moTaBanThan: duLieu.moTaBanThan || '',
    soDienThoaiLienHe: duLieu.soDienThoaiLienHe || '',
    ...(duLieu.toaDo?.lat != null && duLieu.toaDo?.lng != null
      && duLieu.toaDo.lat !== '' && duLieu.toaDo.lng !== ''
      && Number.isFinite(Number(duLieu.toaDo.lat)) && Number.isFinite(Number(duLieu.toaDo.lng))
      ? { toaDo: { lat: Number(duLieu.toaDo.lat), lng: Number(duLieu.toaDo.lng) } }
      : {}),
    trangThai: trangThaiApi[duLieu.trangThai] || 'dang_tim',
  };
}

export const layDanhSachOGhepApi = async (params) => {
  const response = await api.get('/ho-so-o-ghep', { params });
  return { ...response, data: Array.isArray(response.data) ? response.data.map(chuanHoaHoSoOGhep) : response.data };
};

export const layHoSoOGhepCuaToiApi = async () => {
  const response = await api.get('/ho-so-o-ghep/cua-toi');
  return { ...response, data: chuanHoaHoSoOGhep(response.data) };
};

export const layChiTietHoSoOGhepApi = async (maHoSo) => {
  const response = await api.get(`/ho-so-o-ghep/${maHoSo}`);
  return { ...response, data: chuanHoaHoSoOGhep(response.data) };
};

export const taoHoSoOGhepApi = (duLieu) => api.post('/ho-so-o-ghep', chuyenHoSoSangApi(duLieu));

export const capNhatHoSoOGhepCuaToiApi = (duLieu) => api.put('/ho-so-o-ghep/cua-toi', chuyenHoSoSangApi(duLieu));

export const xoaHoSoOGhepCuaToiApi = () => api.delete('/ho-so-o-ghep/cua-toi');
