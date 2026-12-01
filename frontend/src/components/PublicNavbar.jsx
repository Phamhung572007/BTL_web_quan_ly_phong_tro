import { Link } from 'react-router-dom';
import logoNgoiNha from '../assets/icons/logo-ngoi-nha.svg';
import iconDangNhap from '../assets/icons/icon-dang-nhap.svg';
import './PublicNavbar.css';

const links = [
  { id: 'home', label: 'Trang chủ', to: '/trang-chu' },
  { id: 'rooms', label: 'Tìm phòng trọ', to: '/khach-thue/tim-phong' },
  { id: 'roommates', label: 'Tìm bạn ở ghép', to: '/khach-thue/o-ghep' },
];

export default function PublicNavbar({ active = 'home' }) {
  const from = active === 'roommates' ? '/khach-thue/o-ghep' : '/khach-thue/tim-phong';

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
        </div>
      </div>
    </header>
  );
}
