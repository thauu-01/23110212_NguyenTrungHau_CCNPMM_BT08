import React from 'react';
import { Link } from 'react-router-dom';
import { EnvironmentOutlined, PhoneOutlined, MailOutlined, FacebookOutlined, InstagramOutlined, TwitterOutlined } from '@ant-design/icons';
const Footer = () => {
  return (
    <footer style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)', color: '#cbd5e1' }}>
      {/* Main Footer */}
      <div style={{ maxWidth: '82rem', margin: '0 auto', padding: '60px 2.5rem 40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '48px' }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
              <div style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg, #6366f1, #a855f7)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>
                👟
              </div>
              <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'white' }}>ShoeShop</h2>
            </div>
            <p style={{ fontSize: '15px', lineHeight: 1.8, color: '#94a3b8', maxWidth: '300px' }}>
              Cung cấp giày dép chính hãng với giá tốt nhất. Cam kết 100% sản phẩm authentic từ các thương hiệu hàng đầu thế giới.
            </p>
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              {[FacebookOutlined, InstagramOutlined, TwitterOutlined].map((Icon, i) => (
                <a key={i} href="#" style={{ 
                  width: '44px', height: '44px', borderRadius: '12px', 
                  background: 'rgba(255,255,255,0.08)', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#94a3b8', fontSize: '18px',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#6366f1'; e.currentTarget.style.color = 'white'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#94a3b8'; }}
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>
          {/* Quick Links */}
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'white', marginBottom: '24px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Liên Kết Nhanh
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[
                { to: '/', label: 'Trang Chủ' },
                { to: '/search?brand=Nike', label: 'Nike' },
                { to: '/search?brand=Adidas', label: 'Adidas' },
                { to: '/cart', label: 'Giỏ Hàng' },
                { to: '/orders', label: 'Đơn Hàng' },
              ].map(link => (
                <Link key={link.to} to={link.to} style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '15px', fontWeight: 500, transition: 'all 0.3s' }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#a78bfa'; e.currentTarget.style.paddingLeft = '8px'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.paddingLeft = '0'; }}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
          {/* Customer Service */}
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'white', marginBottom: '24px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Hỗ Trợ Khách Hàng
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {['Chính Sách Đổi Trả', 'Hướng Dẫn Mua Hàng', 'Câu Hỏi Thường Gặp', 'Chính Sách Bảo Hành'].map(item => (
                <a key={item} href="#" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '15px', fontWeight: 500, transition: 'all 0.3s' }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#a78bfa'; e.currentTarget.style.paddingLeft = '8px'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.paddingLeft = '0'; }}
                >
                  {item}
                </a>
              ))}
            </div>
          </div>
          {/* Contact */}
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'white', marginBottom: '24px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Liên Hệ
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                <EnvironmentOutlined style={{ fontSize: '18px', color: '#6366f1', marginTop: '3px' }} />
                <span style={{ fontSize: '15px', lineHeight: 1.6 }}>123 Nguyễn Văn Linh, Quận 7, TP. Hồ Chí Minh</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <PhoneOutlined style={{ fontSize: '18px', color: '#6366f1' }} />
                <span style={{ fontSize: '15px' }}>0123 456 789</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <MailOutlined style={{ fontSize: '18px', color: '#6366f1' }} />
                <span style={{ fontSize: '15px' }}>support@shoeshop.vn</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Bottom Bar */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ maxWidth: '82rem', margin: '0 auto', padding: '20px 2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <p style={{ fontSize: '14px', color: '#64748b' }}>
            © 2026 ShoeShop. All rights reserved.
          </p>
          <div style={{ display: 'flex', gap: '24px' }}>
            <a href="#" style={{ fontSize: '14px', color: '#64748b', textDecoration: 'none' }}>Điều Khoản</a>
            <a href="#" style={{ fontSize: '14px', color: '#64748b', textDecoration: 'none' }}>Bảo Mật</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
export default Footer;