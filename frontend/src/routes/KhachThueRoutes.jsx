import { Component, lazy, Suspense } from "react";
import { Link, Routes, Route } from "react-router-dom";
import TimPhong from "../pages/tim_phong/TimPhong.jsx";
import OGhep from "../pages/o_ghep/OGhep.jsx";
import KhachThueHome from "../pages/khach_thue/KhachThueHome.jsx";
import { BaoVeRoute } from "./BaoVeRoute.jsx";
import { EmptyState } from "../components/WorkspaceUI.jsx";

const SuaChua = lazy(() => import("../pages/sua_chua/SuaChua.jsx"));
const TaiKhoan = lazy(() => import("../pages/tai_khoan/TaiKhoan.jsx"));
const ThongBao = lazy(() => import("../pages/thong_bao/ThongBao.jsx"));
const BangTinNguoiThue = lazy(() => import("../pages/khach_thue/BangTinNguoiThue.jsx"));

class KhachThueErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("Lỗi khi hiển thị cổng người thuê:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="page-state" role="alert">
          <h1>Không thể hiển thị cổng người thuê</h1>
          <p>Dữ liệu trang chưa đúng định dạng. Hãy tải lại; nếu lỗi còn tiếp diễn, gửi ảnh Console để kiểm tra.</p>
          <button className="button button--primary" onClick={() => window.location.reload()}>
            Tải lại trang
          </button>
        </section>
      );
    }
    return this.props.children;
  }
}

export default function KhachThueRoutes() {
  return (
    <Suspense fallback={<section className="page-state" role="status">Đang tải trang…</section>}>
      <KhachThueErrorBoundary>
        <Routes>
          <Route
            index
            element={
              <BaoVeRoute vaiTroChoPhep={["KHACH_THUE"]}>
                <KhachThueHome />
              </BaoVeRoute>
            }
          />
          <Route
            path="hoa-don"
            element={
              <BaoVeRoute vaiTroChoPhep={["KHACH_THUE"]}>
                <KhachThueHome tab="invoices" />
              </BaoVeRoute>
            }
          />
          <Route
            path="hoa-don/:id"
            element={
              <BaoVeRoute vaiTroChoPhep={["KHACH_THUE"]}>
                <KhachThueHome tab="invoices" />
              </BaoVeRoute>
            }
          />
          <Route
            path="thong-bao"
            element={
              <BaoVeRoute vaiTroChoPhep={["KHACH_THUE"]}>
                <ThongBao />
              </BaoVeRoute>
            }
          />
          <Route
            path="bang-tin"
            element={
              <BaoVeRoute vaiTroChoPhep={["KHACH_THUE"]}>
                <BangTinNguoiThue />
              </BaoVeRoute>
            }
          />

          {/* Các route của Thành viên 3 */}
          <Route path="tim-phong" element={<TimPhong />} />
          <Route path="o-ghep" element={<OGhep />} />
          <Route
            path="sua-chua"
            element={
              <BaoVeRoute vaiTroChoPhep={["KHACH_THUE"]}>
                <SuaChua />
              </BaoVeRoute>
            }
          />
          <Route
            path="tai-khoan"
            element={
              <BaoVeRoute vaiTroChoPhep={["KHACH_THUE"]}>
                <TaiKhoan />
              </BaoVeRoute>
            }
          />
          <Route
            path="*"
            element={
              <EmptyState
                title="Không tìm thấy trang"
                detail="Đường dẫn này không tồn tại trong khu vực người thuê."
                action={
                  <Link className="button button--primary" to="/khach-thue">
                    Về cổng người thuê
                  </Link>
                }
              />
            }
          />
        </Routes>
      </KhachThueErrorBoundary>
    </Suspense>
  );
}