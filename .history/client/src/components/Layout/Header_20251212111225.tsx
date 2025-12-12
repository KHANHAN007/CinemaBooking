import { Layout, Menu, Button, Dropdown, Avatar, Input, MenuProps } from 'antd';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  HomeOutlined,
  VideoCameraOutlined,
  ShopOutlined,
  CalendarOutlined,
  GiftOutlined,
  ReadOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '@routes/stores';
import { APP_CONFIG, ROUTES } from '@config';
import '../../styles/Header.css';
import { useState, useEffect } from 'react';

const { Header: AntHeader } = Layout;
const { Search } = Input;

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [scrolled, setScrolled] = useState(false);
  const isHomePage = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 50;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [scrolled]);

  const menuItems = [
    {
      key: 'home',
      label: <Link to={ROUTES.HOME}>Trang chủ</Link>,
      style: location.pathname === ROUTES.HOME ? { color: '#ef4444' } : undefined,
    },
    {
      key: 'movies',
      label: <Link to={ROUTES.MOVIES}>Lịch chiếu</Link>,
      style: location.pathname === ROUTES.MOVIES ? { color: '#ef4444' } : undefined,
    },
    {
      key: 'news',
      label: <Link to={ROUTES.NEWS}>Tin tức</Link>,
      style: location.pathname === ROUTES.NEWS ? { color: '#ef4444' } : undefined,
    },
    {
      key: 'promotions',
      label: <Link to={ROUTES.PROMOTIONS}>Khuyến mãi</Link>,
      style: location.pathname === ROUTES.PROMOTIONS ? { color: '#ef4444' } : undefined,
    },
    {
      key: 'ticket-price',
      label: <Link to={ROUTES.TICKET_PRICE}>Giá vé</Link>,
      style: location.pathname === ROUTES.TICKET_PRICE ? { color: '#ef4444' } : undefined,
    },
    {
      key: 'festivals',
      label: <Link to={ROUTES.FESTIVALS}>Liên hoan phim</Link>,
      style: location.pathname === ROUTES.FESTIVALS ? { color: '#ef4444' } : undefined,
    },
  ];

  const userMenuItems: MenuProps['items'] = isAuthenticated()
    ? [
      {
        key: 'profile',
        icon: <UserOutlined />,
        label: 'Tài khoản',
        onClick: () => navigate(ROUTES.PROFILE),
      },
      {
        key: 'bookings',
        icon: <CalendarOutlined />,
        label: 'Vé của tôi',
        onClick: () => navigate(ROUTES.MY_BOOKINGS),
      },
      {
        type: 'divider' as const,
      },
      {
        key: 'logout',
        icon: <LogoutOutlined />,
        label: 'Đăng xuất',
        onClick: logout,
      },
    ]
    : [
      {
        key: 'login',
        label: 'Đăng nhập',
        onClick: () => navigate(ROUTES.LOGIN),
      },
      {
        key: 'register',
        label: 'Đăng ký',
        onClick: () => navigate(ROUTES.REGISTER),
      },
    ];


  return (
    <AntHeader className={`app-header ${isHomePage && !scrolled ? '' : 'scrolled'}`}>
      <div className="header-container">
        <div className='header-container-box1'>
          <div className="header-logo">
            <Link to={ROUTES.HOME}>
              <img src="https://pub-2507ca1afc7f4c76ae691d1351eca66e.r2.dev/3bfa50f9594a9d600eb60b8e26da9c6265136074.png" alt="" width={60} />
            </Link>
          </div>

          <Menu
            theme="dark"
            mode="horizontal"
            items={menuItems}
            className="header-menu"
          />
        </div>

        <div className="header-actions">
          {isAuthenticated() ? (
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div className="user-avatar">
                <Avatar icon={<UserOutlined />} src={user?.avatar}>
                  {user?.fullName?.charAt(0)}
                </Avatar>
                <span className="user-name">{user?.fullName}</span>
              </div>
            </Dropdown>
          ) : (
            <div className="auth-buttons">
              <Button type="default" onClick={() => navigate(ROUTES.LOGIN)}>
                Đăng nhập
              </Button>
              <Button type="primary" onClick={() => navigate(ROUTES.REGISTER)}>
                Đăng ký
              </Button>
            </div>
          )}
        </div>
      </div>
    </AntHeader>
  );
};

export default Header;
