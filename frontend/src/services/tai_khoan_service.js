import api from './api';

export const guiMaDangKyApi = (duLieu) => api.post('/dang-ky/gui-ma', duLieu);

export const xacMinhDangKyApi = (duLieu) => api.post('/dang-ky/xac-minh', duLieu);

export const dangNhapApi = (duLieu) => api.post('/dang-nhap', duLieu);

export const dangXuatApi = () => api.post('/dang-xuat');

export const layThongTinTaiKhoanApi = () => api.get('/tai-khoan');

export const capNhatTaiKhoanApi = (duLieu) => api.put('/tai-khoan', duLieu);

export const doiMatKhauApi = (duLieu) => api.put('/doi-mat-khau', duLieu);
