export function chuanHoaTinDang(tin) {
  if (!tin || typeof tin !== 'object') return tin
  const phong = tin.phong || (tin.phongTroId && typeof tin.phongTroId === 'object' ? tin.phongTroId : null)
  const dayTro = tin.dayTro || (tin.dayTroId && typeof tin.dayTroId === 'object' ? tin.dayTroId : null)
  const khuVuc = tin.khuVuc && typeof tin.khuVuc === 'object' ? tin.khuVuc : {}
  const diaChiDayTro = dayTro?.diaChi
  const diaChi = typeof tin.diaChi === 'string'
    ? tin.diaChi
    : khuVuc.diaChiDayDu || [
      diaChiDayTro?.soNhaDuong,
      diaChiDayTro?.phuongXa,
      diaChiDayTro?.quanHuyen,
      diaChiDayTro?.tinhThanh,
    ].filter(Boolean).join(', ')

  return {
    ...tin,
    phong,
    dayTro,
    loaiPhong: tin.loaiPhong || phong?.loaiPhong || '',
    maPhong: tin.maPhong || phong?._id || (typeof tin.phongTroId === 'string' ? tin.phongTroId : ''),
    giaThue: tin.giaThue ?? tin.giaChoThue ?? phong?.giaThue ?? 0,
    dienTich: tin.dienTich ?? phong?.dienTich ?? 0,
    moTa: tin.moTa || tin.moTaChiTiet || '',
    diaChi: diaChi || dayTro?.diaChi || 'Khu vực trung tâm',
    khuVuc: diaChi || khuVuc.quanHuyen || khuVuc.tinhThanh || '',
    trangThaiPhong: tin.trangThaiPhong || phong?.trangThai || '',
    tienIch: tin.tienIch || phong?.tienIch || phong?.noiThat || [],
  }
}
