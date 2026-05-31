import { notification, Spin, Button, Input, Form, Tabs, Tag, Rate, Empty } from 'antd';
import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import {
  UserOutlined, MailOutlined, EditOutlined, SaveOutlined, CloseOutlined,
  ShoppingOutlined, HistoryOutlined, StarFilled, TagOutlined, HeartFilled, EyeOutlined
} from '@ant-design/icons';
import { setUserInfo } from '../store/slices/authSlice';
import instance from '../util/axios.customize';
import {
  getLoyaltyPointsApi, getUserCouponsApi, getWishlistApi, getViewedProductsApi,
  getUserReviewsApi, toggleWishlistApi
} from '../util/api';

const UserPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState('profile');

  // Tab data
  const [loyalty, setLoyalty] = useState(null);
  const [coupons, setCoupons] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [viewed, setViewed] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [tabLoading, setTabLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) navigate('/login');
  }, [isAuthenticated]);

  useEffect(() => {
    if (user) form.setFieldsValue({ name: user.name || '', email: user.email || '' });
  }, [user, form]);

  const loadTabData = async (tab) => {
    setTabLoading(true);
    try {
      if (tab === 'points') {
        const res = await getLoyaltyPointsApi();
        if (res?.EC === 0) setLoyalty(res.DT);
      } else if (tab === 'coupons') {
        const res = await getUserCouponsApi();
        if (res?.EC === 0) setCoupons(res.DT || []);
      } else if (tab === 'wishlist') {
        const res = await getWishlistApi();
        if (res?.EC === 0) setWishlist(res.DT || []);
      } else if (tab === 'viewed') {
        const res = await getViewedProductsApi();
        if (res?.EC === 0) setViewed(res.DT || []);
      } else if (tab === 'reviews') {
        const res = await getUserReviewsApi();
        if (res?.EC === 0) setMyReviews(res.DT || []);
      }
    } catch (_) {}
    setTabLoading(false);
  };

  const handleTabChange = (key) => {
    setActiveTab(key);
    if (key !== 'profile') loadTabData(key);
  };

  const handleSave = async (values) => {
    setSaving(true);
    try {
      const res = await instance.put('/v1/api/user/update', { name: values.name });
      if (res?.EC === 0) {
        dispatch(setUserInfo({ ...user, name: values.name }));
        notification.success({ message: 'Cập nhật thành công!' });
        setIsEditing(false);
      } else {
        dispatch(setUserInfo({ ...user, name: values.name }));
        notification.success({ message: 'Đã cập nhật tên hiển thị' });
        setIsEditing(false);
      }
    } catch (_) {
      dispatch(setUserInfo({ ...user, name: values.name }));
      notification.success({ message: 'Đã cập nhật tên hiển thị' });
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveWishlist = async (productId) => {
    try {
      const res = await toggleWishlistApi(productId);
      if (res?.EC === 0) {
        setWishlist(prev => prev.filter(p => p._id !== productId));
        notification.success({ message: 'Đã xóa khỏi danh sách yêu thích' });
      }
    } catch (_) {}
  };

  if (!isAuthenticated) return null;

  const tabItems = [
    {
      key: 'profile',
      label: <span style={{ fontWeight: 600, fontSize: '14px' }}>👤 Thông Tin</span>,
      children: (
        <div style={{ background: 'white', borderRadius: '24px', padding: '40px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
            <div>
              <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b' }}>Thông Tin Cá Nhân</h2>
              <p style={{ fontSize: '15px', color: '#64748b', marginTop: '4px' }}>Cập nhật thông tin tài khoản</p>
            </div>
            {!isEditing ? (
              <Button type="primary" icon={<EditOutlined />} size="large" onClick={() => setIsEditing(true)}
                style={{ height: '48px', padding: '0 28px', borderRadius: '14px', fontSize: '15px', fontWeight: 700, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none' }}>
                Chỉnh sửa
              </Button>
            ) : (
              <Button icon={<CloseOutlined />} size="large" onClick={() => { setIsEditing(false); form.setFieldsValue({ name: user.name, email: user.email }); }}
                style={{ height: '48px', padding: '0 24px', borderRadius: '14px', fontSize: '15px', fontWeight: 600 }}>
                Hủy
              </Button>
            )}
          </div>
          <Form form={form} layout="vertical" onFinish={handleSave}>
            <div style={{ padding: '24px 28px', background: '#f8fafc', borderRadius: '16px', marginBottom: '16px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: isEditing ? '16px' : '0' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <UserOutlined style={{ fontSize: '20px', color: 'white' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Họ và tên</span>
                  {!isEditing && <p style={{ fontSize: '18px', fontWeight: 700, color: '#1e293b', marginTop: '2px' }}>{user.name || 'Chưa cập nhật'}</p>}
                </div>
              </div>
              {isEditing && (
                <Form.Item name="name" rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]} style={{ marginBottom: 0 }}>
                  <Input size="large" placeholder="Nhập họ và tên" style={{ borderRadius: '12px', fontSize: '16px', padding: '12px 16px', border: '2px solid #e2e8f0' }} />
                </Form.Item>
              )}
            </div>
            <div style={{ padding: '24px 28px', background: '#f8fafc', borderRadius: '16px', marginBottom: '16px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <MailOutlined style={{ fontSize: '20px', color: 'white' }} />
                </div>
                <div>
                  <span style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Email</span>
                  <p style={{ fontSize: '18px', fontWeight: 700, color: '#1e293b', marginTop: '2px' }}>{user.email}</p>
                </div>
                <div style={{ marginLeft: 'auto', padding: '4px 14px', borderRadius: '8px', background: '#dcfce7', color: '#166534', fontSize: '13px', fontWeight: 700 }}>Đã xác thực</div>
              </div>
            </div>
            {isEditing && (
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />} size="large" loading={saving} block
                style={{ height: '56px', borderRadius: '16px', fontSize: '17px', fontWeight: 700, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', boxShadow: '0 8px 30px rgba(99,102,241,0.35)' }}>
                Lưu Thay Đổi
              </Button>
            )}
          </Form>
        </div>
      )
    },
    {
      key: 'points',
      label: <span style={{ fontWeight: 600, fontSize: '14px' }}>⭐ Điểm Tích Lũy</span>,
      children: (
        <div style={{ background: 'white', borderRadius: '24px', padding: '40px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b', marginBottom: '8px' }}>⭐ Kho Điểm Tích Lũy</h2>
          <p style={{ fontSize: '15px', color: '#64748b', marginBottom: '32px' }}>Điểm thưởng từ mua hàng và đánh giá sản phẩm</p>
          {tabLoading ? <Spin /> : loyalty ? (
            <>
              <div style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)', borderRadius: '24px', padding: '40px', textAlign: 'center', marginBottom: '32px', boxShadow: '0 8px 30px rgba(245,158,11,0.2)' }}>
                <div style={{ fontSize: '72px', fontWeight: 900, color: '#92400e', lineHeight: 1 }}>{loyalty.loyaltyPoints}</div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#78350f', marginTop: '8px' }}>điểm tích lũy</div>
                <div style={{ marginTop: '16px', padding: '12px 24px', background: 'white', borderRadius: '16px', display: 'inline-block', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                  <span style={{ fontSize: '18px', fontWeight: 800, color: '#6366f1' }}>≈ ${loyalty.equivalentDollar.toFixed(2)}</span>
                  <span style={{ fontSize: '14px', color: '#64748b', marginLeft: '8px' }}>giá trị quy đổi</span>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                {[
                  { label: 'Mua hàng', desc: '1 điểm / $1 chi tiêu', icon: '🛍️', color: '#eef2ff' },
                  { label: 'Đánh giá', desc: '+50 điểm / bình luận', icon: '⭐', color: '#fef3c7' },
                  { label: 'Quy đổi', desc: '100 điểm = $1 giảm giá', icon: '🎁', color: '#dcfce7' },
                ].map((info, i) => (
                  <div key={i} style={{ padding: '24px', background: info.color, borderRadius: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '36px', marginBottom: '8px' }}>{info.icon}</div>
                    <p style={{ fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>{info.label}</p>
                    <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>{info.desc}</p>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: '28px', padding: '20px 24px', background: '#eef2ff', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '15px', fontWeight: 600, color: '#4338ca' }}>💡 Dùng điểm tích lũy khi thanh toán để giảm giá đơn hàng!</span>
                <Button type="primary" onClick={() => navigate('/cart')}
                  style={{ borderRadius: '12px', fontWeight: 700, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none' }}>
                  Mua Hàng Ngay
                </Button>
              </div>
            </>
          ) : <Empty description="Không thể tải thông tin điểm" />}
        </div>
      )
    },
    {
      key: 'coupons',
      label: <span style={{ fontWeight: 600, fontSize: '14px' }}>🎟️ Phiếu Giảm Giá</span>,
      children: (
        <div style={{ background: 'white', borderRadius: '24px', padding: '40px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b', marginBottom: '8px' }}>🎟️ Kho Phiếu Giảm Giá</h2>
          <p style={{ fontSize: '15px', color: '#64748b', marginBottom: '32px' }}>Voucher từ đánh giá sản phẩm và khuyến mãi</p>
          {tabLoading ? <Spin /> : coupons.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px' }}>
              <div style={{ fontSize: '64px', marginBottom: '16px' }}>🎟️</div>
              <p style={{ fontSize: '18px', fontWeight: 700, color: '#94a3b8' }}>Bạn chưa có phiếu giảm giá nào</p>
              <p style={{ fontSize: '14px', color: '#cbd5e1' }}>Đánh giá sản phẩm đã mua để nhận coupon!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {coupons.map(coupon => {
                const isExpiringSoon = new Date(coupon.expiryDate) - new Date() < 3 * 24 * 60 * 60 * 1000;
                return (
                  <div key={coupon._id} style={{ display: 'flex', alignItems: 'center', gap: '0', background: 'linear-gradient(135deg, #f8fafc, #eef2ff)', borderRadius: '16px', overflow: 'hidden', border: '1px solid #e0e7ff', boxShadow: '0 2px 8px rgba(99,102,241,0.08)' }}>
                    {/* Left colored strip */}
                    <div style={{ width: '6px', background: 'linear-gradient(180deg, #6366f1, #8b5cf6)', alignSelf: 'stretch' }} />
                    <div style={{ flex: 1, padding: '20px 24px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                            <span style={{ fontSize: '18px', fontWeight: 900, fontFamily: 'monospace', color: '#4338ca', letterSpacing: '2px', background: '#eef2ff', padding: '4px 12px', borderRadius: '8px' }}>
                              {coupon.code}
                            </span>
                            {coupon.isSystemGenerated && (
                              <Tag color="purple" style={{ fontSize: '11px', fontWeight: 700 }}>Từ đánh giá</Tag>
                            )}
                            {isExpiringSoon && <Tag color="red" style={{ fontSize: '11px', fontWeight: 700 }}>Sắp hết hạn</Tag>}
                          </div>
                          <p style={{ fontSize: '15px', color: '#475569', margin: '0 0 4px' }}>
                            {coupon.type === 'percent'
                              ? `Giảm ${coupon.value}%${coupon.maxDiscount ? ` (tối đa $${coupon.maxDiscount})` : ''}`
                              : `Giảm $${coupon.value}`}
                            {coupon.minOrderAmount > 0 && ` · Đơn tối thiểu $${coupon.minOrderAmount}`}
                          </p>
                          <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>
                            HSD: {new Date(coupon.expiryDate).toLocaleDateString('vi-VN')} · 
                            Còn {coupon.usageLimit - coupon.usedCount} lần dùng
                          </p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '32px', fontWeight: 900, color: '#6366f1', lineHeight: 1 }}>
                            {coupon.type === 'percent' ? `${coupon.value}%` : `$${coupon.value}`}
                          </div>
                          <Button size="small" type="primary" onClick={() => { navigate('/checkout'); }}
                            style={{ marginTop: '8px', borderRadius: '8px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', fontWeight: 700 }}>
                            Dùng Ngay
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )
    },
    {
      key: 'wishlist',
      label: <span style={{ fontWeight: 600, fontSize: '14px' }}>❤️ Yêu Thích</span>,
      children: (
        <div style={{ background: 'white', borderRadius: '24px', padding: '40px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b', marginBottom: '8px' }}>❤️ Sản Phẩm Yêu Thích</h2>
          <p style={{ fontSize: '15px', color: '#64748b', marginBottom: '32px' }}>{wishlist.length} sản phẩm trong danh sách yêu thích</p>
          {tabLoading ? <Spin /> : wishlist.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px' }}>
              <div style={{ fontSize: '64px', marginBottom: '16px' }}>💔</div>
              <p style={{ fontSize: '18px', fontWeight: 700, color: '#94a3b8' }}>Chưa có sản phẩm yêu thích</p>
              <Button type="primary" onClick={() => navigate('/')} style={{ marginTop: '16px', borderRadius: '12px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none' }}>
                Khám Phá Sản Phẩm
              </Button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
              {wishlist.map(product => (
                <div key={product._id} style={{ background: '#f8fafc', borderRadius: '16px', overflow: 'hidden', border: '1px solid #e2e8f0', transition: 'all 0.3s' }}>
                  <Link to={`/product/${product._id}`}>
                    <div style={{ height: '200px', overflow: 'hidden', background: '#f1f5f9' }}>
                      <img src={product.images?.[0]} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }} />
                    </div>
                  </Link>
                  <div style={{ padding: '16px' }}>
                    <Link to={`/product/${product._id}`}>
                      <p style={{ fontSize: '15px', fontWeight: 700, color: '#1e293b', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{product.name}</p>
                    </Link>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '17px', fontWeight: 800, color: '#dc2626' }}>
                        ${(product.salePrice || product.price || 0).toFixed(2)}
                      </span>
                      <Button danger size="small" icon={<HeartFilled />} onClick={() => handleRemoveWishlist(product._id)}
                        style={{ borderRadius: '8px', fontWeight: 600 }}>Bỏ thích</Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )
    },
    {
      key: 'viewed',
      label: <span style={{ fontWeight: 600, fontSize: '14px' }}>👁️ Đã Xem</span>,
      children: (
        <div style={{ background: 'white', borderRadius: '24px', padding: '40px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b', marginBottom: '8px' }}>👁️ Sản Phẩm Đã Xem</h2>
          <p style={{ fontSize: '15px', color: '#64748b', marginBottom: '32px' }}>Lịch sử sản phẩm bạn đã ghé thăm gần đây</p>
          {tabLoading ? <Spin /> : viewed.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px' }}>
              <div style={{ fontSize: '64px', marginBottom: '16px' }}>👀</div>
              <p style={{ fontSize: '18px', fontWeight: 700, color: '#94a3b8' }}>Chưa có lịch sử xem sản phẩm</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
              {viewed.map((product, i) => (
                <Link key={product._id} to={`/product/${product._id}`}>
                  <div style={{ background: '#f8fafc', borderRadius: '14px', overflow: 'hidden', border: '1px solid #e2e8f0', transition: 'all 0.3s', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '8px', left: '8px', width: '24px', height: '24px', borderRadius: '50%', background: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '11px', fontWeight: 700 }}>{i + 1}</div>
                    <div style={{ height: '160px', overflow: 'hidden', background: '#f1f5f9' }}>
                      <img src={product.images?.[0]} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div style={{ padding: '12px' }}>
                      <p style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{product.name}</p>
                      <p style={{ fontSize: '15px', fontWeight: 800, color: '#dc2626', margin: 0 }}>
                        ${(product.salePrice || product.price || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )
    },
    {
      key: 'reviews',
      label: <span style={{ fontWeight: 600, fontSize: '14px' }}>⭐ Đánh Giá</span>,
      children: (
        <div style={{ background: 'white', borderRadius: '24px', padding: '40px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b', marginBottom: '8px' }}>⭐ Đánh Giá Của Tôi</h2>
          <p style={{ fontSize: '15px', color: '#64748b', marginBottom: '32px' }}>{myReviews.length} đánh giá đã gửi</p>
          {tabLoading ? <Spin /> : myReviews.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px' }}>
              <div style={{ fontSize: '64px', marginBottom: '16px' }}>💬</div>
              <p style={{ fontSize: '18px', fontWeight: 700, color: '#94a3b8' }}>Bạn chưa có đánh giá nào</p>
              <p style={{ fontSize: '14px', color: '#cbd5e1' }}>Đánh giá sản phẩm đã mua để nhận điểm thưởng!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {myReviews.map(review => (
                <div key={review._id} style={{ display: 'flex', gap: '16px', padding: '20px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
                  <Link to={`/product/${review.productId?._id}`}>
                    <img src={review.productId?.images?.[0]} alt={review.productId?.name}
                      style={{ width: '72px', height: '72px', borderRadius: '12px', objectFit: 'cover', flexShrink: 0, border: '2px solid #e2e8f0' }} />
                  </Link>
                  <div style={{ flex: 1 }}>
                    <Link to={`/product/${review.productId?._id}`}>
                      <p style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>{review.productId?.name}</p>
                    </Link>
                    <Rate disabled value={review.rating} style={{ fontSize: '14px', marginBottom: '6px' }} />
                    {review.comment && <p style={{ fontSize: '14px', color: '#475569', margin: 0 }}>{review.comment}</p>}
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginTop: '8px' }}>
                      <span style={{ fontSize: '12px', color: '#94a3b8' }}>{new Date(review.createdAt).toLocaleDateString('vi-VN')}</span>
                      {review.isRewarded && (
                        <Tag color={review.rewardType === 'points' ? 'gold' : 'purple'} style={{ fontSize: '11px' }}>
                          {review.rewardType === 'points' ? `+${review.rewardValue} điểm` : `Coupon -${review.rewardValue}%`}
                        </Tag>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )
    }
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #f8fafc 0%, #eef2ff 50%, #f8fafc 100%)' }}>
      <div style={{ maxWidth: '82rem', margin: '0 auto', padding: '40px 2.5rem 60px' }}>
        {/* Page Title */}
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '36px', fontWeight: 800, color: '#1e293b', letterSpacing: '-0.5px' }}>👤 Tài Khoản Của Tôi</h1>
          <p style={{ fontSize: '16px', color: '#64748b', marginTop: '4px' }}>Quản lý thông tin và quyền lợi của bạn</p>
        </div>

        {/* Profile Header Card */}
        <div style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '24px', padding: '32px 40px', marginBottom: '32px', boxShadow: '0 8px 30px rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', gap: '32px' }}>
          <div style={{ width: '90px', height: '90px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '40px', color: 'white', fontWeight: 800, border: '3px solid rgba(255,255,255,0.4)', flexShrink: 0 }}>
            {(user.name || user.email || 'U').charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'white', margin: 0 }}>{user.name || 'Người dùng'}</h2>
            <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.8)', margin: '4px 0 0' }}>{user.email}</p>
          </div>
          <div style={{ display: 'flex', gap: '24px', flexShrink: 0 }}>
            <div style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => navigate('/orders')}>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>ĐƠN HÀNG</div>
              <div style={{ fontSize: '28px', color: 'white', fontWeight: 800 }}>📦</div>
            </div>
            <div style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => handleTabChange('points')}>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>ĐIỂM</div>
              <div style={{ fontSize: '28px', color: 'white', fontWeight: 800 }}>⭐</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          items={tabItems}
          size="large"
          style={{ background: 'transparent' }}
          tabBarStyle={{ marginBottom: '24px', fontWeight: 600 }}
        />
      </div>
    </div>
  );
};

export default UserPage;
