import React, { useState, useEffect } from 'react';
import { Menu, Input, Dropdown, Button, Badge } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { SearchOutlined, ShoppingCartOutlined, UserOutlined, HistoryOutlined, LogoutOutlined } from '@ant-design/icons';
import { logout } from '../../store/slices/authSlice';
import { fetchCartStart, fetchCartSuccess, fetchCartFailure } from '../../store/slices/cartSlice';
import { getCartApi } from '../../util/api';
const Header = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const [searchValue, setSearchValue] = useState("");
  const { items: cartItems } = useSelector(state => state.cart);
  const cartItemCount = cartItems?.length || 0;
  useEffect(() => {
    if (isAuthenticated) {
      const loadCart = async () => {
        try {
          dispatch(fetchCartStart());
          const res = await getCartApi();
          if (res && res.EC === 0) {
            dispatch(fetchCartSuccess(res.DT.items));
          } else {
            dispatch(fetchCartFailure("Error fetching cart"));
          }
        } catch (error) {
          dispatch(fetchCartFailure(error.message));
        }
      };
      loadCart();
    }
  }, [isAuthenticated, dispatch]);
  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };
  const handleSearch = () => {
    if (searchValue) {
      navigate(`/search?keyword=${encodeURIComponent(searchValue)}`);
      setSearchValue("");
    }
  };
  const userMenuItems = [
    {
      label: <Link to="/user" className="flex items-center gap-3 py-1"><UserOutlined /> Tài khoản của tôi</Link>,
      key: 'account',
    },
    {
      label: <Link to="/orders" className="flex items-center gap-3 py-1"><HistoryOutlined /> Lịch sử mua hàng</Link>,
      key: 'orders',
    },
    { type: 'divider' },
    {
      label: <span onClick={handleLogout} className="flex items-center gap-3 py-1 text-red-500"><LogoutOutlined /> Đăng xuất</span>,
      key: 'logout',
    },
  ];
  const mainMenuItems = [
    {
      label: <Link to="/">Trang Chủ</Link>,
      key: 'home',
    },
    {
      label: "Danh Mục",
      key: 'category',
      children: [
        { label: <Link to="/category/Running">Nike Running</Link>, key: 'nike-running' },
        { label: <Link to="/category/Basketball">Nike Basketball</Link>, key: 'nike-basketball' },
        { label: <Link to="/category/Casual">Adidas Casual</Link>, key: 'adidas-casual' },
        { type: 'divider' },
        { label: <Link to="/search?brand=Nike">Tất cả Nike</Link>, key: 'all-nike' },
        { label: <Link to="/search?brand=Adidas">Tất cả Adidas</Link>, key: 'all-adidas' },
      ],
    },
  ];
  return (
    <div className="sticky top-0 z-50" style={{ boxShadow: '0 4px 30px rgba(0,0,0,0.08)' }}>
      {/* Promo Bar */}
      <div style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 40%, #a855f7 70%, #ec4899 100%)' }}>
        <div style={{ maxWidth: '82rem', margin: '0 auto', padding: '12px 2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ color: 'white', fontSize: '14px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '10px', letterSpacing: '0.3px' }}>
            <span className="animate-pulse" style={{ fontSize: '18px' }}>🚀</span>
            Miễn phí vận chuyển cho đơn hàng từ $50
          </div>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            {isAuthenticated ? (
              <span style={{ 
                background: 'rgba(255,255,255,0.2)', 
                backdropFilter: 'blur(10px)',
                padding: '8px 18px', 
                borderRadius: '30px', 
                color: 'white',
                fontSize: '14px',
                fontWeight: 600,
                display: 'flex', 
                alignItems: 'center', 
                gap: '10px' 
              }}>
                <span style={{ width: '8px', height: '8px', background: '#4ade80', borderRadius: '50%', boxShadow: '0 0 8px #4ade80' }}></span>
                {user.name || user.email}
              </span>
            ) : (
              <div style={{ display: 'flex', gap: '20px' }}>
                <Link to="/login" style={{ color: 'white', fontSize: '14px', fontWeight: 600, textDecoration: 'none' }}>
                  Đăng Nhập
                </Link>
                <Link to="/register" style={{ color: 'rgba(255,255,255,0.85)', fontSize: '14px', fontWeight: 600, textDecoration: 'none' }}>
                  Đăng Ký
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Main Header */}
      <div style={{ background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(20px)', borderBottom: '1px solid #f1f5f9' }}>
        <div style={{ maxWidth: '82rem', margin: '0 auto', padding: '16px 2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '32px' }}>
          {/* Logo */}
          <Link to="/" style={{ textDecoration: 'none', flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ 
                width: '48px', height: '48px', 
                background: 'linear-gradient(135deg, #1e1b4b, #312e81)', 
                borderRadius: '14px', 
                display: 'flex', alignItems: 'center', justifyContent: 'center', 
                fontSize: '24px',
                boxShadow: '0 4px 15px rgba(30, 27, 75, 0.3)'
              }}>
                👟
              </div>
              <h1 style={{ 
                fontSize: '24px', fontWeight: 800, 
                background: 'linear-gradient(135deg, #1e1b4b, #4f46e5)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.5px'
              }}>
                ShoeShop
              </h1>
            </div>
          </Link>
          {/* Search Bar */}
          <div style={{ flex: 1, maxWidth: '560px' }}>
            <Input
              placeholder="Tìm kiếm sản phẩm..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onPressEnter={handleSearch}
              prefix={<SearchOutlined style={{ color: '#94a3b8', fontSize: '18px', marginRight: '10px' }} />}
              style={{ 
                borderRadius: '14px', 
                border: '2px solid #e2e8f0', 
                background: '#f8fafc',
                padding: '12px 20px', 
                fontSize: '15px',
                height: '48px'
              }}
              size="large"
            />
          </div>
          {/* Right Icons */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexShrink: 0 }}>
            <Badge count={cartItemCount} showZero offset={[-4, 6]} 
              style={{ backgroundColor: '#6366f1', boxShadow: '0 2px 8px rgba(99,102,241,0.4)' }}>
              <Button
                type="text"
                onClick={() => navigate('/cart')}
                style={{ 
                  width: '48px', height: '48px', 
                  borderRadius: '14px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: '#f1f5f9',
                  border: 'none'
                }}
                icon={<ShoppingCartOutlined style={{ fontSize: '22px', color: '#475569' }} />}
              />
            </Badge>
            {isAuthenticated ? (
              <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow
                overlayStyle={{ minWidth: '220px' }}>
                <Button
                  type="text"
                  style={{ 
                    width: '48px', height: '48px', 
                    borderRadius: '14px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    border: 'none'
                  }}
                  icon={<UserOutlined style={{ fontSize: '20px', color: 'white' }} />}
                />
              </Dropdown>
            ) : (
              <Link to="/login">
                <Button 
                  type="primary" 
                  size="large"
                  style={{ 
                    height: '48px', padding: '0 28px',
                    borderRadius: '14px', 
                    fontWeight: 700, fontSize: '15px',
                    background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
                    border: 'none',
                    boxShadow: '0 4px 15px rgba(30,27,75,0.3)'
                  }}
                >
                  Đăng Nhập
                </Button>
              </Link>
            )}
          </div>
        </div>
        {/* Navigation Menu */}
        <div style={{ maxWidth: '82rem', margin: '0 auto', padding: '0 2rem', borderTop: '1px solid #f1f5f9' }}>
          <Menu 
            mode="horizontal" 
            items={mainMenuItems} 
            style={{ 
              border: 'none', background: 'transparent', 
              height: '56px', 
              display: 'flex', alignItems: 'center',
              fontWeight: 700, fontSize: '14px', 
              textTransform: 'uppercase', letterSpacing: '1px',
              color: '#64748b'
            }}
          />
        </div>
      </div>
    </div>
  );
};
export default Header;
