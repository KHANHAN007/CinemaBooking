import { Layout, Menu, Button, Dropdown, Avatar, Input, MenuProps } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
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
  const { user, isAuthenticated, logout } = useAuthStore();
  const [scrolled, setScrolled] = useState(false);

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
    },
    {
      key: 'movies',
      label: <Link to={ROUTES.MOVIES}>Lịch chiếu</Link>,
    },
    {
      key: 'news',
      label: <Link to={ROUTES.NEWS}>Tin tức</Link>,
    },
    {
      key: 'promotions',
      label: <Link to={ROUTES.PROMOTIONS}>Khuyến mãi</Link>,
    },
    {
      key: 'ticket-price',
      label: <Link to={ROUTES.TICKET_PRICE}>Giá vé</Link>,
    },
    {
      key: 'festivals',
      label: <Link to={ROUTES.FESTIVALS}>Liên hoan phim</Link>,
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

  const handleSearch = (value: string) => {
    if (value.trim()) {
      navigate(`${ROUTES.MOVIES}?search=${encodeURIComponent(value)}`);
    }
  };

  return (
    <AntHeader className={`app-header ${scrolled ? 'scrolled' : ''}`}>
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
