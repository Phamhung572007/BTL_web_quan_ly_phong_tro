import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LayoutDashboard, LogOut, MessageSquareText, UserRound } from 'lucide-react';
import api from '../services/api.js';
import logoNgoiNha from '../assets/icons/logo-ngoi-nha.svg';
import iconDangNhap from '../assets/icons/icon-dang-nhap.svg';
import { useAuth } from '../contexts/useAuth.js';
import './PublicNavbar.css';

const links = [
  { id: 'home', label: 'Trang chủ', to: '/trang-chu' },
  { id: 'rooms', label: 'Tìm phòng trọ', to: '/khach-thue/tim-phong' },
  { id: 'roommates', label: 'Tìm bạn ở ghép', to: '/khach-thue/o-ghep' },
];

export default function PublicNavbar({ active = 'home' }) {
  const from = active === 'roommates' ? '/khach-thue/o-ghep' : '/khach-thue/tim-phong';
  const { user, authStatus, clearSession } = useAuth();
  const navigate = useNavigate();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const accountMenuRef = useRef(null);
  const laChuTro = ['CHU_TRO', 'ADMIN'].includes(user?.vaiTro);
  const laKhachThue = user?.vaiTro === 'KHACH_THUE';
  const duongDanKhuLamViec = laChuTro ? '/thong-ke' : '/khach-thue';
  const duongDanTaiKhoan = laChuTro ? '/tai-khoan' : '/khach-thue/tai-khoan';
  const accountName = user?.hoTen || user?.ten || user?.name || user?.email || 'Tài khoản';
  const accountInitial = Array.from(String(accountName).trim())[0]?.toLocaleUpperCase('vi-VN') || '?';
  const accountRole = laChuTro ? 'Chủ trọ' : 'Người thuê';

  useEffect(() => {
    if (!laKhachThue) return undefined;
    let active = true;
    const taiSoLuong = async () => {
      try {
        const response = await api.get('/thong-bao/chua-doc');
        if (active) setUnread(response.data?.total || 0);
      } catch {
        if (active) setUnread(0);
      }
    };
    const refreshOnFocus = () => { if (!document.hidden) void taiSoLuong(); };
    const refreshAfterNotificationAction = () => { void taiSoLuong(); };
    void taiSoLuong();
    const intervalId = window.setInterval(taiSoLuong, 30000);
    window.addEventListener('focus', refreshOnFocus);
    document.addEventListener('visibilitychange', refreshOnFocus);
    window.addEventListener('staysync:notifications-updated', refreshAfterNotificationAction);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refreshOnFocus);
      document.removeEventListener('visibilitychange', refreshOnFocus);
      window.removeEventListener('staysync:notifications-updated', refreshAfterNotificationAction);
    };
  }, [laKhachThue]);

  useEffect(() => {
    if (!accountMenuOpen) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!accountMenuRef.current?.contains(event.target)) setAccountMenuOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setAccountMenuOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [accountMenuOpen]);

  const xuLyDangXuat = () => {
    clearSession();
    setAccountMenuOpen(false);
    navigate('/trang-chu', { replace: true });
  };

  return (
    <header className="public-navbar">
      <div className="public-navbar__inner">
        <Link to="/trang-chu" className="public-navbar__brand" aria-label="StaySync — Trang chủ">
          <span className="public-navbar__brand-mark">
            <img src={logoNgoiNha} alt="" width="22" height="22" />
          </span>
          <span className="public-navbar__brand-text">StaySync</span>
        </Link>

        <nav className="public-navbar__links" aria-label="Điều hướng chính">
          {links.map((item) => (
            <Link
              key={item.id}
              to={item.to}
              className={'public-navbar__link' + (active === item.id ? ' is-active' : '')}
              aria-current={active === item.id ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="public-navbar__actions">
          {user ? (
            <>
            {laKhachThue && <Link
              to="/khach-thue/thong-bao"
              className="public-navbar__notification"
              aria-label={`Thông báo${unread ? `, ${unread} chưa đọc` : ''}`}
              title="Thông báo"
            >
              <Bell size={18} aria-hidden="true" />
              {unread > 0 && <span className="public-navbar__notification-badge" aria-hidden="true">{unread > 99 ? '99+' : unread}</span>}
            </Link>}
            <div className="public-account-wrap" ref={accountMenuRef}>
              <button
                type="button"
                className="public-account-avatar"
                aria-label={`Mở menu tài khoản: ${accountName}`}
                aria-expanded={accountMenuOpen}
                aria-controls="public-account-menu"
                onClick={() => setAccountMenuOpen((open) => !open)}
              >
                {accountInitial}
              </button>
              {accountMenuOpen && (
                <div className="public-account-menu" id="public-account-menu">
                  <div className="public-account-menu__identity">
                    <span className="public-account-avatar public-account-avatar--large" aria-hidden="true">{accountInitial}</span>
                    <span><b title={accountName}>{accountName}</b><small>{user.email || accountRole}</small></span>
                  </div>
                  <Link
                    to={duongDanKhuLamViec}
                    className="public-account-menu__item"
                    onClick={() => setAccountMenuOpen(false)}
                  >
                    <LayoutDashboard size={16} aria-hidden="true" />
                    <span>{laChuTro ? 'Khu quản lý' : 'Khu người thuê'}</span>
                  </Link>
                  <Link
                    to={duongDanTaiKhoan}
                    className="public-account-menu__item"
                    onClick={() => setAccountMenuOpen(false)}
                  >
                    <UserRound size={16} aria-hidden="true" />
                    <span>Thông tin tài khoản</span>
                  </Link>
                  {laKhachThue && <Link
                    to="/khach-thue/bang-tin"
                    className="public-account-menu__item"
                    onClick={() => setAccountMenuOpen(false)}
                  >
                    <MessageSquareText size={16} aria-hidden="true" />
                    <span>Bảng tin & sự kiện</span>
                  </Link>}
                  <button type="button" className="public-account-menu__item public-account-menu__item--danger" onClick={xuLyDangXuat}>
                    <LogOut size={16} aria-hidden="true" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              )}
            </div>
            </>
          ) : authStatus === 'loading' ? (
            <span className="public-navbar__session-placeholder" aria-label="Đang kiểm tra phiên đăng nhập" />
          ) : (
            <>
              <Link
                to="/dang-nhap"
                state={{ from }}
                className="public-navbar__login"
                aria-label="Đăng nhập"
              >
                <img src={iconDangNhap} alt="" width="16" height="16" />
                <span className="public-navbar__login-text">Đăng nhập</span>
              </Link>
              <Link
                to="/dang-nhap"
                state={{ from }}
                className="public-navbar__register"
              >
                Đăng ký ngay
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
