import { useEffect, useState } from 'react'
import { Fragment } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowUpRight, FileText, House, Wrench } from 'lucide-react'
import api from '../../services/api.js'
import { EmptyState, LoadingRows, Notice, PageHeader, Status } from '../../components/WorkspaceUI.jsx'
import PublicNavbar from '../../components/PublicNavbar.jsx'
import { errorMessage, formatDate, formatMoney, formatNumber } from '../../utils/format.js'
import './KhachThueHome.css'

function apiData(response) {
  return response?.data?.data ?? response?.data ?? response ?? null
}

function asList(value) {
  return Array.isArray(value) ? value.filter((item) => item && typeof item === 'object') : []
}

function displayValue(value, fallback = '—') {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (value && typeof value === 'object') {
    for (const key of ['tenDayTro', 'tenDichVu', 'soPhong', 'hoTen', 'ten', 'name', 'label', 'email', '_id']) {
      if (typeof value[key] === 'string' || typeof value[key] === 'number') return String(value[key])
    }
  }
  return fallback
}

export default function KhachThueHome({ tab = 'overview' }) {
  const { id: invoiceId } = useParams()
  const [portal, setPortal] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [expandedInvoiceId, setExpandedInvoiceId] = useState('')

  useEffect(() => {
    let active = true
    async function fetchPortal() {
      try {
        const response = await api.get('/khach-thue/cua-toi')
        if (!active) return
        const portalData = apiData(response)
        if (invoiceId) {
          const invoiceResponse = await api.get(`/khach-thue/hoa-don/${invoiceId}`)
          const invoice = apiData(invoiceResponse)
          if (active) setPortal({ ...(portalData || {}), hoaDon: invoice ? [invoice] : [] })
          if (active) setExpandedInvoiceId(invoiceId)
        } else {
          setPortal(portalData)
        }
      } catch (loadError) {
        if (active) setError(errorMessage(loadError, 'Không thể tải thông tin người thuê.'))
      } finally {
        if (active) setLoading(false)
      }
    }
    void fetchPortal()
    return () => { active = false }
  }, [invoiceId])

  const isInvoices = tab === 'invoices'
  const invoices = asList(portal?.hoaDon)

  return (
    <>
      <PublicNavbar active="workspace" />
      <section className="page tenant-portal">
        <PageHeader
          title={isInvoices ? 'Hóa đơn cá nhân' : 'Không gian người thuê'}
          description={isInvoices
            ? 'Theo dõi các khoản cần thanh toán, hạn thanh toán và lịch sử hóa đơn.'
            : 'Theo dõi phòng đang thuê, hợp đồng và các hóa đơn thuộc tài khoản của bạn.'}
          actions={<Link className="button button--warm" to="/khach-thue/sua-chua"><Wrench size={14} /> Báo sửa chữa</Link>}
        />

        {error && <Notice>{error}</Notice>}
        {loading ? <LoadingRows columns={4} rows={3} /> : !portal?.nguoiThue ? (
        <EmptyState
          title="Chưa liên kết hồ sơ người thuê"
          detail="Hãy nhờ chủ trọ liên kết hồ sơ thuê với tài khoản này. Sau khi liên kết, phòng và hóa đơn cá nhân sẽ xuất hiện tại đây."
          action={<Link className="button" to="/khach-thue/tai-khoan">Mở hồ sơ tài khoản</Link>}
        />
        ) : (
        <>
          <div className="tenant-portal__cards">
            <article className="panel tenant-portal__card">
              <div className="panel__heading"><h2><House size={15} /> Phòng hiện tại</h2></div>
              <div className="panel__body">
                {portal.phong ? (
                  <>
                    <strong>{displayValue(portal.phong.dayTroId?.tenDayTro, 'Dãy trọ')} · Phòng {displayValue(portal.phong.soPhong)}</strong>
                    <p>{displayValue(portal.phong.dayTroId?.diaChi, 'Chưa có địa chỉ dãy trọ')}</p>
                    {portal.hopDong && <small>Hợp đồng đến {formatDate(portal.hopDong.ngayKetThuc)}</small>}
                  </>
                ) : (
                  <p>Chưa có hợp đồng hiệu lực hoặc phòng được liên kết với hồ sơ.</p>
                )}
              </div>
            </article>

            <article className="panel tenant-portal__card">
              <div className="panel__heading"><h2><FileText size={15} /> Hợp đồng</h2></div>
              <div className="panel__body">
                {portal.hopDong ? (
                  <>
                    <strong>{formatMoney(portal.hopDong.giaThueChot)} / tháng</strong>
                    <p>{formatDate(portal.hopDong.ngayBatDau)} – {formatDate(portal.hopDong.ngayKetThuc)}</p>
                    <Status value={displayValue(portal.hopDong.trangThai, 'CHUA_CAP_NHAT')} />
                  </>
                ) : <p>Hiện không có hợp đồng đang hiệu lực.</p>}
              </div>
            </article>
          </div>

          <section className="panel tenant-portal__invoices">
            <div className="panel__heading">
              <div><h2>Hóa đơn của tôi</h2><p>{invoices.length} hóa đơn thuộc các hợp đồng đã liên kết.</p></div>
              {!isInvoices && <Link className="text-link" to="/khach-thue/hoa-don">Xem tất cả <ArrowUpRight size={13} /></Link>}
            </div>
            <div className="panel__body--flush">
              {invoices.length === 0 ? (
                <EmptyState title="Chưa có hóa đơn" detail="Hóa đơn sẽ xuất hiện sau khi chủ trọ phát hành cho phòng của bạn." />
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Kỳ</th><th>Tiền phòng</th><th>Điện nước & dịch vụ</th><th>Tổng</th><th>Còn nợ</th><th>Hạn thanh toán</th><th>Trạng thái</th></tr></thead>
                    <tbody>{invoices.map((invoice) => {
                      const charges = asList(invoice.cacKhoanThu)
                      const electricTiers = asList(invoice.chiTietDien?.chiTietBac)
                      const waterTiers = asList(invoice.chiTietNuoc?.chiTietBac)
                      const payments = asList(invoice.lichSuThanhToan)
                      const services = charges.reduce((sum, item) => sum + (Number(item.thanhTien) || 0), 0)
                      const due = Math.max(0, (Number(invoice.tongTien) || 0) - (Number(invoice.daThanhToan) || 0))
                      const isExpanded = expandedInvoiceId === invoice._id
                      return (
                        <Fragment key={invoice._id}>
                          <tr>
                            <td>
                              <button className="text-link" type="button" aria-expanded={isExpanded} onClick={() => setExpandedInvoiceId(isExpanded ? '' : invoice._id)}>
                                Tháng {displayValue(invoice.thang)}/{displayValue(invoice.nam)} {isExpanded ? '−' : '+'}
                              </button>
                              <Link className="text-link tenant-invoice-open" to={`/khach-thue/hoa-don/${invoice._id}`}>Mở hóa đơn</Link>
                            </td>
                            <td>{formatMoney(invoice.tienPhong)}</td>
                            <td>{formatMoney((Number(invoice.tienDien) || 0) + (Number(invoice.tienNuoc) || 0) + services)}</td>
                            <td>{formatMoney(invoice.tongTien)}</td>
                            <td>{formatMoney(due)}</td>
                            <td>{formatDate(invoice.hanThanhToan)}</td>
                            <td><Status value={invoice.trangThai} /></td>
                          </tr>
                          {isExpanded && <tr><td colSpan={7}>
                            <div className="tenant-invoice-detail">
                              <div><strong>Tiền phòng</strong><span>{formatMoney(invoice.tienPhong)}</span></div>
                              <div><strong>Điện</strong><span>{formatNumber(invoice.chiTietDien?.chiSoCu)} → {formatNumber(invoice.chiTietDien?.chiSoMoi)} ({formatNumber(invoice.chiTietDien?.tieuThu, 2)} kWh) · {formatMoney(invoice.tienDien)}</span></div>
                              {electricTiers.map((tier) => <div className="tenant-invoice-detail__sub" key={`e-${tier.bac}`}><span>Bậc {displayValue(tier.bac)} · {formatNumber(tier.soLuong, 2)} kWh × {formatMoney(tier.donGia)}</span><span>{formatMoney(tier.thanhTien)}</span></div>)}
                              <div><strong>Nước</strong><span>{formatNumber(invoice.chiTietNuoc?.chiSoCu)} → {formatNumber(invoice.chiTietNuoc?.chiSoMoi)} ({formatNumber(invoice.chiTietNuoc?.tieuThu, 2)} m³) · {formatMoney(invoice.tienNuoc)}</span></div>
                              {waterTiers.map((tier) => <div className="tenant-invoice-detail__sub" key={`w-${tier.bac}`}><span>Bậc {displayValue(tier.bac)} · {formatNumber(tier.soLuong, 2)} m³ × {formatMoney(tier.donGia)}</span><span>{formatMoney(tier.thanhTien)}</span></div>)}
                              {charges.map((item, index) => <div key={`${displayValue(item.maDichVu || item.tenDichVu)}-${index}`}><strong>{displayValue(item.tenDichVu, 'Dịch vụ')}</strong><span>{formatNumber(item.soLuong)} × {formatMoney(item.donGia)} = {formatMoney(item.thanhTien)}</span></div>)}
                              {Number(invoice.giamTru) > 0 && <div><strong>Giảm trừ</strong><span>−{formatMoney(invoice.giamTru)}</span></div>}
                              <div className="tenant-invoice-detail__total"><strong>Đã thanh toán</strong><span>{formatMoney(invoice.daThanhToan)} · Còn nợ {formatMoney(due)}</span></div>
                              {payments.length > 0 && <div className="tenant-invoice-detail__payments"><strong>Lịch sử thanh toán</strong>{payments.map((payment) => <span key={payment._id}>{formatDate(payment.thanhToanLuc)} · {formatMoney(payment.soTien)} · {displayValue(payment.phuongThuc, 'Khác')}</span>)}</div>}
                            </div>
                          </td></tr>}
                        </Fragment>
                      )
                    })}</tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </>
        )}
      </section>
    </>
  )
}
