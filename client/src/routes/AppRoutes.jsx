import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import ChuTroLayout from '../components/ChuTroLayout.jsx'

const BangTin = lazy(() => import('../pages/bang_tin/BangTin.jsx'))
const DanhGiaPhong = lazy(() => import('../pages/danh_gia_phong/DanhGiaPhong.jsx'))
const DichVu = lazy(() => import('../pages/dich_vu/DichVu.jsx'))
const DienNuoc = lazy(() => import('../pages/dien_nuoc/DienNuoc.jsx'))
const HoaDon = lazy(() => import('../pages/hoa_don/HoaDon.jsx'))
const LichXem = lazy(() => import('../pages/lich_xem/LichXem.jsx'))
const ThongBao = lazy(() => import('../pages/thong_bao/ThongBao.jsx'))
const ThongKe = lazy(() => import('../pages/thong_ke/ThongKe.jsx'))
const NguoiThue = lazy(() => import('../pages/nguoi_thue/NguoiThue.jsx'))
const SuaChua = lazy(() => import('../pages/sua_chua/SuaChua.jsx'))
const TaiKhoan = lazy(() => import('../pages/tai_khoan/TaiKhoan.jsx'))
const DayTro = lazy(() => import('../pages/day_tro/DayTro.jsx'))
const PhongTro = lazy(() => import('../pages/phong_tro/PhongTro.jsx'))
const HopDong = lazy(() => import('../pages/hop_dong/HopDong.jsx'))
const DangTin = lazy(() => import('../pages/dang_tin/DangTin.jsx'))

function ModuleChoTichHop({ tenModule, thanhVien }) {
  return (
    <section className="page-state page-state--empty">
      <div className="page-state__mark">{tenModule.slice(0, 1)}</div>
      <h1>{tenModule}</h1>
      <p>Trang này thuộc module của thành viên {thanhVien}; phần giao diện đang chờ tích hợp.</p>
    </section>
  )
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<section className="page-state" role="status">Đang tải trang…</section>}>
      <Routes>
        <Route element={<ChuTroLayout />}>
        <Route index element={<Navigate to="/thong-ke" replace />} />
        <Route path="thong-ke" element={<ThongKe />} />
        <Route path="dich-vu" element={<DichVu />} />
        <Route path="dien-nuoc" element={<DienNuoc />} />
        <Route path="hoa-don" element={<HoaDon />} />
        <Route path="hoa-don/:id" element={<HoaDon />} />
        <Route path="lich-xem" element={<LichXem />} />
        <Route path="bang-tin" element={<BangTin />} />
        <Route path="danh-gia-phong" element={<DanhGiaPhong />} />
        <Route path="thong-bao" element={<ThongBao />} />
        <Route path="day-tro" element={<DayTro />} />
        <Route path="phong-tro" element={<PhongTro />} />
        <Route path="quan-ly-phong" element={<Navigate to="/phong-tro" replace />} />
        <Route path="hop-dong" element={<HopDong />} />
        <Route path="tin-dang" element={<DangTin />} />

        {/* Trang của Thành viên 3 */}
        <Route path="nguoi-thue" element={<NguoiThue />} />
        <Route path="sua-chua" element={<SuaChua />} />
        <Route path="tai-khoan" element={<TaiKhoan />} />
        <Route path="*" element={<ModuleChoTichHop tenModule="Không tìm thấy trang" thanhVien="phụ trách" />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
