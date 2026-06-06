import React, { useState, useEffect } from 'react';
import { Menu, Input, Dropdown, Button, Badge } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { SearchOutlined, ShoppingCartOutlined, UserOutlined, HistoryOutlined, LogoutOutlined, BellOutlined, CheckOutlined } from '@ant-design/icons';
import { useAuthActions } from '../../store/hooks';
import { fetchCartStart, fetchCartSuccess, fetchCartFailure } from '../../store/slices/cartSlice';
import { getCartApi, getNotificationsApi, markNotificationReadApi, markAllNotificationsReadApi } from '../../util/api';
const Header = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { logout } = useAuthActions();
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const [searchValue, setSearchValue] = useState("");
  const { items: cartItems } = useSelector(state => state.cart);
  const cartItemCount = cartItems?.length || 0;

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    try {
      const res = await getNotificationsApi();
      if (res && res.EC === 0) {
        setNotifications(res.DT || []);
        const unread = res.DT.filter(n => !n.isRead).length;
        setUnreadCount(unread);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 15000);
      return () => clearInterval(interval);
    } else {
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [isAuthenticated]);

  const handleMarkAllRead = async () => {
    try {
      const res = await markAllNotificationsReadApi();
      if (res && res.EC === 0) {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        setUnreadCount(0);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.isRead) {
      try {
        await markNotificationReadApi(notif._id);
        setNotifications(prev => prev.map(n => n._id === notif._id ? { ...n, isRead: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
      } catch (e) {
        console.error(e);
      }
    }
    if (notif.orderId) {
      navigate('/orders');
    }
  };

  const notificationMenu = (
    <div style={{
      width: '360px',
      background: 'white',
      borderRadius: '16px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
      border: '1px solid #e2e8f0',
      overflow: 'hidden'
    }}>
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid #f1f5f9',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: '#fafbfc'
      }}>
        <span style={{ fontWeight: 800, fontSize: '16px', color: '#1e293b' }}>🔔 Thông Báo</span>
        {unreadCount > 0 && (
          <Button 
            type="text" 
            size="small" 
            onClick={handleMarkAllRead}
            icon={<CheckOutlined />}
            style={{ fontSize: '13px', fontWeight: 600, color: '#6366f1', padding: '0 8px' }}
          >
            Đọc tất cả
          </Button>
        )}
      </div>
      <div style={{ maxHeight: '360px', overflowY: 'auto' }}>
        {notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 16px', color: '#94a3b8' }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>📭</div>
            <p style={{ fontSize: '14px', margin: 0 }}>Không có thông báo mới nào</p>
          </div>
        ) : (
          notifications.map(n => (
            <div 
              key={n._id}
              onClick={() => handleNotificationClick(n)}
              style={{
                padding: '14px 20px',
                borderBottom: '1px solid #f8fafc',
                cursor: 'pointer',
                transition: 'background 0.2s',
                background: n.isRead ? 'transparent' : '#f5f7ff',
                position: 'relative',
                display: 'flex',
                gap: '12px'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#f8fafc'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = n.isRead ? 'transparent' : '#f5f7ff'; }}
            >
              {!n.isRead && (
                <div style={{
                  position: 'absolute',
                  top: '18px',
                  right: '16px',
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: '#6366f1'
                }} />
              )}
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: n.title.includes("hủy") ? '#fee2e2' : '#e0e7ff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                flexShrink: 0
              }}>
                {n.title.includes("hủy") ? "❌" : n.title.includes("thành công") ? "🎉" : "📦"}
              </div>
              <div style={{ flex: 1, paddingRight: '12px' }}>
                <p style={{ 
                  fontWeight: n.isRead ? 600 : 700, 
                  fontSize: '14px', 
                  color: '#1e293b', 
                  margin: '0 0 4px 0',
                  lineHeight: 1.3
                }}>{n.title}</p>
                <p style={{ 
                  fontSize: '13px', 
                  color: '#64748b', 
                  margin: '0 0 6px 0',
                  lineHeight: 1.4
                }}>{n.message}</p>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                  {new Date(n.createdAt).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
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
  const handleLogout = async () => {
    await logout();
    navigate("/");
  };
  const handleSearch = () => {
    if (searchValue) {
      navigate(`/search?keyword=${encodeURIComponent(searchValue)}`);
      setSearchValue("");
    }
  };
  const userMenuItems = [
    ...(user?.role?.toLowerCase() === 'admin' ? [{
      label: (
        <Link to="/admin" className="flex items-center gap-3 py-1" style={{ color: '#6366f1', fontWeight: 700 }}>
          <span>🛡️</span>
          <span>Admin Dashboard</span>
          <span style={{ marginLeft: 'auto', fontSize: 10, background: '#6366f1', color: 'white', padding: '2px 8px', borderRadius: 20, fontWeight: 700 }}>ADMIN</span>
        </Link>
      ),
      key: 'admin',
    }, { type: 'divider' }] : []),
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
            {isAuthenticated && (
              <Dropdown popupRender={() => notificationMenu} trigger={['click']} placement="bottomRight" arrow>
                <Badge count={unreadCount} offset={[-4, 6]} 
                  style={{ backgroundColor: '#ef4444', boxShadow: '0 2px 8px rgba(239,68,68,0.4)' }}>
                  <Button
                    type="text"
                    style={{ 
                      width: '48px', height: '48px', 
                      borderRadius: '14px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: '#f1f5f9',
                      border: 'none'
                    }}
                    icon={<BellOutlined style={{ fontSize: '22px', color: '#475569' }} />}
                  />
                </Badge>
              </Dropdown>
            )}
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
