import { lazy, Suspense } from "react";
import { Link, Routes, Route } from "react-router-dom";
import TimPhong from "../pages/tim_phong/TimPhong.jsx";
import OGhep from "../pages/o_ghep/OGhep.jsx";
import KhachThueHome from "../pages/khach_thue/KhachThueHome.jsx";
import { BaoVeRoute } from "./BaoVeRoute.jsx";
import { EmptyState } from "../components/WorkspaceUI.jsx";

const SuaChua = lazy(() => import("../pages/sua_chua/SuaChua.jsx"));
const TaiKhoan = lazy(() => import("../pages/tai_khoan/TaiKhoan.jsx"));

export default function KhachThueRoutes() {
  return (
    <Suspense fallback={<section className="page-state" role="status">Đang tải trang…</section>}>
    <Routes>
      <Route index element={<BaoVeRoute vaiTroChoPhep={["KHACH_THUE"]}><KhachThueHome /></BaoVeRoute>} />
      <Route path="hoa-don" element={<BaoVeRoute vaiTroChoPhep={["KHACH_THUE"]}><KhachThueHome tab="invoices" /></BaoVeRoute>} />
      <Route path="hoa-don/:id" element={<BaoVeRoute vaiTroChoPhep={["KHACH_THUE"]}><KhachThueHome tab="invoices" /></BaoVeRoute>} />

      {/* Các route của Thành viên 3 */}
      <Route
        path="tim-phong"
        element={<TimPhong />}
      />
      <Route
        path="o-ghep"
        element={<OGhep />}
      />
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
            action={<Link className="button button--primary" to="/khach-thue">Về cổng người thuê</Link>}
          />
        }
      />
    </Routes>
    </Suspense>
  );
}
