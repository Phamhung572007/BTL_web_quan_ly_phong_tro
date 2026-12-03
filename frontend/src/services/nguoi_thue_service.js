import api from './api';

const chuanHoaGiaTriForm = (giaTri) => {
  const duLieu = { ...giaTri };
  if (duLieu.gioiTinh) duLieu.gioiTinh = duLieu.gioiTinh.toLowerCase();
  if (duLieu.trangThaiTamTru) duLieu.trangThaiTamTru = duLieu.trangThaiTamTru.toLowerCase();
  return duLieu;
};

const chuanHoaNguoiThue = (nguoiThue) => ({
  ...nguoiThue,
  gioiTinh: nguoiThue.gioiTinh?.toUpperCase() || 'NAM',
  trangThaiTamTru: nguoiThue.trangThaiTamTru?.toUpperCase() || 'CHUA_DANG_KY',
});

const chuanHoaPhanHoi = (phanHoi) => {
  const data = phanHoi.data;
  if (Array.isArray(data)) return { ...phanHoi, data: data.map(chuanHoaNguoiThue) };
  if (data && typeof data === 'object' && Array.isArray(data.items)) {
    return { ...phanHoi, data: { ...data, items: data.items.map(chuanHoaNguoiThue) } };
  }
  if (data && typeof data === 'object' && (data._id || data.hoTen)) {
    return { ...phanHoi, data: chuanHoaNguoiThue(data) };
  }
  return phanHoi;
};

export const layDanhSachNguoiThueApi = (params) =>
  api.get('/nguoi-thue', { params }).then(chuanHoaPhanHoi);

export const layChiTietNguoiThueApi = (maNguoiThue) =>
  api.get(`/nguoi-thue/${maNguoiThue}`).then(chuanHoaPhanHoi);

export const taoNguoiThueApi = (duLieu) =>
  api.post('/nguoi-thue', chuanHoaGiaTriForm(duLieu)).then(chuanHoaPhanHoi);

export const capNhatNguoiThueApi = (maNguoiThue, duLieu) =>
  api.put(`/nguoi-thue/${maNguoiThue}`, chuanHoaGiaTriForm(duLieu)).then(chuanHoaPhanHoi);

export const xoaNguoiThueApi = (maNguoiThue) => api.delete(`/nguoi-thue/${maNguoiThue}`);
