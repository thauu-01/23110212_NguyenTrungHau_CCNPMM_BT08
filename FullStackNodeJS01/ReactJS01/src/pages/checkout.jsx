import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, notification, Spin, Select } from 'antd';
import {
  createOrderApi, getCartApi, applyCouponApi, getLoyaltyPointsApi, getUserCouponsApi
} from '../util/api';
import { fetchCartSuccess } from '../store/slices/cartSlice';
import {
  CreditCardOutlined, EnvironmentOutlined, CheckCircleOutlined,
  SafetyOutlined, ShoppingOutlined, TagOutlined, StarFilled, CloseCircleOutlined
} from '@ant-design/icons';

const CheckoutPage = () => {
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items } = useSelector(s => s.cart);
  const { isAuthenticated } = useSelector(s => s.auth);

  const selectedIds = JSON.parse(localStorage.getItem("selected_checkout_items") || "[]");
  const checkoutItems = selectedIds.length > 0 
    ? items.filter(item => selectedIds.includes(item.productId)) 
    : items;

  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [couponApplying, setCouponApplying] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discountAmount }
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [searchText, setSearchText] = useState('');

  // Loyalty points state
  const [loyaltyInfo, setLoyaltyInfo] = useState(null);       // { loyaltyPoints, equivalentDollar }
  const [usePoints, setUsePoints] = useState(0);              // points user wants to use
  const [pointsLoading, setPointsLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    } else {
      loadCart();
      loadLoyaltyPoints();
      loadCoupons();
    }
  }, [isAuthenticated]);

  const loadCart = async () => {
    try {
      const res = await getCartApi();
      if (res?.EC === 0) dispatch(fetchCartSuccess(res.DT.items));
    } catch (_) {}
  };

  const loadLoyaltyPoints = async () => {
    setPointsLoading(true);
    try {
      const res = await getLoyaltyPointsApi();
      if (res?.EC === 0) setLoyaltyInfo(res.DT);
    } catch (_) {}
    setPointsLoading(false);
  };

  const loadCoupons = async () => {
    try {
      const res = await getUserCouponsApi();
      if (res?.EC === 0) setAvailableCoupons(res.DT || []);
    } catch (_) {}
  };

  const subTotal = checkoutItems?.reduce((acc, item) => acc + item.price * item.quantity, 0) || 0;
  const pointsDiscount = usePoints / 100;          // 100 pts = $1
  const couponDiscount = appliedCoupon?.discountAmount || 0;
  const totalDiscount = couponDiscount + pointsDiscount;
  const finalTotal = Math.max(0, subTotal - totalDiscount);

  const handleApplyCoupon = async (code) => {
    const targetCode = typeof code === 'string' ? code : couponInput;
    if (!targetCode || !targetCode.trim()) return;
    setCouponApplying(true);
    try {
      const res = await applyCouponApi(targetCode.trim(), subTotal);
      if (res?.EC === 0) {
        setAppliedCoupon({ code: res.DT.code, discountAmount: res.DT.discountAmount });
        notification.success({ message: `🎟️ Áp dụng thành công! Giảm $${res.DT.discountAmount.toFixed(2)}` });
      } else {
        notification.error({ message: res?.EM || 'Mã không hợp lệ' });
      }
    } catch (_) {
      notification.error({ message: 'Lỗi khi áp dụng mã' });
    }
    setCouponApplying(false);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
  };

  const handleTogglePoints = () => {
    if (!loyaltyInfo || loyaltyInfo.loyaltyPoints === 0) return;
    if (usePoints > 0) {
      setUsePoints(0);
    } else {
      // Use enough points to cover finalTotal (after coupon), or all available points
      const maxPointsNeeded = Math.ceil((subTotal - couponDiscount) * 100);
      setUsePoints(Math.min(loyaltyInfo.loyaltyPoints, maxPointsNeeded));
    }
  };

  const handlePlaceOrder = async (values) => {
    if (checkoutItems.length === 0) {
      notification.warning({ message: 'Giỏ hàng trống hoặc chưa chọn sản phẩm để thanh toán' });
      return;
    }
    setSubmitting(true);
    try {
      const res = await createOrderApi({
        shippingAddress: values.address,
        couponCode: appliedCoupon?.code || null,
        usePoints: usePoints || 0,
        productIds: selectedIds.length > 0 ? selectedIds : null
      });
      if (res?.EC === 0) {
        notification.success({
          message: '🎉 Đặt Hàng Thành Công!',
          description: `Tổng thanh toán: $${finalTotal.toFixed(2)}. Thanh toán COD khi nhận hàng.`
        });
        localStorage.removeItem('selected_checkout_items');
        dispatch(fetchCartSuccess([]));
        setOrderSuccess(true);
      } else {
        notification.error({ message: res?.EM || 'Không thể đặt hàng' });
      }
    } catch (_) {
      notification.error({ message: 'Đã có lỗi xảy ra khi đặt hàng' });
    } finally {
      setSubmitting(false);
    }
  };

  if (orderSuccess) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #ecfdf5 0%, #f0fdf4 50%, #f8fafc 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', maxWidth: '560px', padding: '60px 40px', background: 'white', borderRadius: '32px', boxShadow: '0 8px 40px rgba(0,0,0,0.06)' }}>
          <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'linear-gradient(135deg, #22c55e, #16a34a)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 28px', boxShadow: '0 8px 30px rgba(34,197,94,0.3)' }}>
            <CheckCircleOutlined style={{ fontSize: '48px', color: 'white' }} />
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: 800, color: '#1e293b', marginBottom: '12px' }}>Cảm Ơn Bạn Đã Đặt Hàng!</h1>
          {totalDiscount > 0 && (
            <div style={{ padding: '14px 24px', background: 'linear-gradient(135deg, #dcfce7, #d1fae5)', borderRadius: '16px', marginBottom: '20px' }}>
              <p style={{ fontSize: '16px', fontWeight: 700, color: '#166534', margin: 0 }}>
                🎉 Bạn đã tiết kiệm được <strong>${totalDiscount.toFixed(2)}</strong>!
              </p>
            </div>
          )}
          <p style={{ fontSize: '17px', color: '#64748b', marginBottom: '36px', lineHeight: 1.7 }}>
            Đơn hàng đã được tạo thành công. Thanh toán bằng <strong style={{ color: '#6366f1' }}>COD</strong> khi nhận hàng.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <Button type="primary" size="large" onClick={() => navigate('/orders')}
              style={{ height: '52px', padding: '0 32px', fontSize: '16px', fontWeight: 700, borderRadius: '14px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none' }}>
              Xem Đơn Hàng
            </Button>
            <Button size="large" icon={<ShoppingOutlined />} onClick={() => navigate('/')}
              style={{ height: '52px', padding: '0 32px', fontSize: '16px', fontWeight: 600, borderRadius: '14px' }}>
              Tiếp Tục Mua
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #f8fafc 0%, #eef2ff 50%, #f8fafc 100%)' }}>
      <div style={{ maxWidth: '82rem', margin: '0 auto', padding: '40px 2.5rem 60px' }}>
        {/* Page Title */}
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '36px', fontWeight: 800, color: '#1e293b', letterSpacing: '-0.5px' }}>💳 Thanh Toán</h1>
          <p style={{ fontSize: '16px', color: '#64748b', marginTop: '4px' }}>Hoàn tất thông tin để đặt hàng</p>
        </div>

        {/* Progress Steps */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '48px', background: 'white', borderRadius: '20px', padding: '24px 40px', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0' }}>
          {['Giỏ Hàng', 'Thanh Toán', 'Hoàn Tất'].map((step, i) => (
            <React.Fragment key={step}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: i <= 1 ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : '#e2e8f0', color: i <= 1 ? 'white' : '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '15px' }}>
                  {i === 0 ? '✓' : i + 1}
                </div>
                <span style={{ fontSize: '15px', fontWeight: 700, color: i <= 1 ? '#1e293b' : '#94a3b8' }}>{step}</span>
              </div>
              {i < 2 && <div style={{ width: '80px', height: '3px', background: i < 1 ? '#6366f1' : '#e2e8f0', borderRadius: '10px', margin: '0 16px' }} />}
            </React.Fragment>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 420px', gap: '32px', alignItems: 'start' }}>
          {/* Left: Form */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Shipping Address */}
            <div style={{ background: 'white', borderRadius: '24px', padding: '36px', boxShadow: '0 4px 24px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0' }}>
              <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <EnvironmentOutlined style={{ color: '#6366f1' }} /> Thông Tin Giao Hàng
              </h2>
              <p style={{ fontSize: '15px', color: '#64748b', marginBottom: '28px' }}>Vui lòng nhập đầy đủ địa chỉ nhận hàng</p>
              <Form form={form} layout="vertical" onFinish={handlePlaceOrder}>
                <Form.Item name="address" label={<span style={{ fontWeight: 600 }}>Địa chỉ giao hàng đầy đủ</span>}
                  rules={[{ required: true, message: 'Vui lòng nhập địa chỉ giao hàng!' }]}>
                  <Input.TextArea rows={4} placeholder="VD: 123 Nguyễn Văn Linh, Phường Tân Thuận, Quận 7, TP.HCM"
                    style={{ borderRadius: '14px', fontSize: '15px', padding: '14px 18px', border: '2px solid #e2e8f0' }} />
                </Form.Item>

                {/* Coupon Code */}
                <div style={{ marginBottom: '24px' }}>
                  <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#1e293b', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <TagOutlined style={{ color: '#6366f1' }} /> Mã Giảm Giá
                  </h3>
                  {appliedCoupon ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px', background: '#dcfce7', borderRadius: '14px', border: '1px solid #86efac' }}>
                      <span style={{ fontSize: '20px' }}>🎟️</span>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontWeight: 700, color: '#166534', margin: 0 }}>{appliedCoupon.code}</p>
                        <p style={{ fontSize: '14px', color: '#15803d', margin: 0 }}>Giảm ${appliedCoupon.discountAmount.toFixed(2)}</p>
                      </div>
                      <Button type="text" icon={<CloseCircleOutlined />} onClick={handleRemoveCoupon}
                        style={{ color: '#dc2626' }} />
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '12px', width: '100%' }}>
                      <Select
                        size="large"
                        showSearch
                        placeholder="Chọn hoặc nhập mã giảm giá..."
                        value={couponInput || undefined}
                        onChange={val => { setCouponInput(val); setSearchText(''); handleApplyCoupon(val); }}
                        onSearch={val => setSearchText(val)}
                        style={{ flex: 1, height: '48px' }}
                        styles={{ popup: { root: { minWidth: 320 } } }}
                        options={[
                          ...availableCoupons.map(c => ({
                            value: c.code,
                            label: (
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>{c.code}</span>
                                <span style={{ fontSize: '12px', color: '#6366f1' }}>
                                  {c.type === 'percent' ? `Giảm ${c.value}%` : `Giảm $${c.value}`} (Đơn từ ${c.minOrderAmount})
                                </span>
                              </div>
                            )
                          })),
                          ...(searchText && !availableCoupons.some(c => c.code.toUpperCase() === searchText.toUpperCase()) ? [{
                            value: searchText.toUpperCase(),
                            label: `🎟️ Dùng mã: "${searchText.toUpperCase()}"`
                          }] : [])
                        ]}
                        filterOption={(input, option) =>
                          String(option?.value ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                      />
                      <Button onClick={handleApplyCoupon} loading={couponApplying}
                        style={{ height: '48px', padding: '0 24px', borderRadius: '12px', fontWeight: 700, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white', border: 'none' }}>
                        Áp dụng
                      </Button>
                    </div>
                  )}
                </div>

                {/* Loyalty Points */}
                <div style={{ marginBottom: '32px' }}>
                  <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#1e293b', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <StarFilled style={{ color: '#f59e0b' }} /> Điểm Tích Lũy
                  </h3>
                  {pointsLoading ? <Spin size="small" /> : loyaltyInfo ? (
                    <div style={{ padding: '18px 20px', background: usePoints > 0 ? '#fef3c7' : '#f8fafc', borderRadius: '14px', border: `2px solid ${usePoints > 0 ? '#f59e0b' : '#e2e8f0'}`, transition: 'all 0.3s' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <p style={{ fontWeight: 700, color: '#1e293b', margin: 0 }}>
                            🏆 Bạn có <span style={{ color: '#f59e0b', fontSize: '18px' }}>{loyaltyInfo.loyaltyPoints}</span> điểm
                          </p>
                          <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0' }}>
                            ≈ ${loyaltyInfo.equivalentDollar.toFixed(2)} (100 điểm = $1)
                          </p>
                        </div>
                        {loyaltyInfo.loyaltyPoints > 0 && (
                          <Button onClick={handleTogglePoints}
                            style={{ borderRadius: '10px', fontWeight: 700, height: '40px', background: usePoints > 0 ? '#f59e0b' : 'white', color: usePoints > 0 ? 'white' : '#f59e0b', border: '2px solid #f59e0b' }}>
                            {usePoints > 0 ? '✓ Đang dùng' : 'Dùng điểm'}
                          </Button>
                        )}
                      </div>
                      {usePoints > 0 && (
                        <div style={{ marginTop: '12px', padding: '10px 16px', background: '#fde68a', borderRadius: '10px' }}>
                          <p style={{ fontSize: '14px', fontWeight: 700, color: '#78350f', margin: 0 }}>
                            Dùng {usePoints} điểm → Giảm ${pointsDiscount.toFixed(2)}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p style={{ color: '#94a3b8', fontSize: '14px' }}>Không thể tải điểm tích lũy</p>
                  )}
                </div>

                {/* Payment Method */}
                <div style={{ padding: '20px 24px', borderRadius: '16px', border: '2px solid #6366f1', background: '#eef2ff', display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '28px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>
                    💵
                  </div>
                  <div>
                    <p style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b', margin: 0 }}>Thanh toán khi nhận hàng (COD)</p>
                    <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>Thanh toán bằng tiền mặt khi nhận được hàng</p>
                  </div>
                  <div style={{ marginLeft: 'auto' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ color: 'white', fontSize: '14px', fontWeight: 700 }}>✓</span>
                    </div>
                  </div>
                </div>

                <Button type="primary" htmlType="submit" size="large" block loading={submitting}
                  disabled={checkoutItems?.length === 0}
                  style={{ height: '56px', fontSize: '17px', fontWeight: 700, borderRadius: '16px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', boxShadow: '0 8px 30px rgba(99,102,241,0.35)' }}>
                  Đặt Hàng Ngay — ${finalTotal.toFixed(2)}
                </Button>
              </Form>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div style={{ background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0', position: 'sticky', top: '180px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b', marginBottom: '24px' }}>Đơn Hàng Của Bạn</h2>
            <div style={{ maxHeight: '320px', overflowY: 'auto', paddingRight: '8px', marginBottom: '24px' }}>
              {checkoutItems?.map(item => (
                <div key={item.productId} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '14px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ width: '64px', height: '64px', borderRadius: '12px', overflow: 'hidden', flexShrink: 0, background: '#f1f5f9' }}>
                    <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '15px', fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{item.name}</p>
                    <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>SL: {item.quantity}</p>
                  </div>
                  <p style={{ fontSize: '16px', fontWeight: 700, color: '#6366f1', flexShrink: 0, margin: 0 }}>${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div style={{ borderTop: '2px solid #f1f5f9', paddingTop: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', color: '#64748b', marginBottom: '12px' }}>
                <span>Tạm tính</span>
                <span style={{ fontWeight: 600, color: '#334155' }}>${subTotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', color: '#64748b', marginBottom: '12px' }}>
                <span>Vận chuyển</span>
                <span style={{ fontWeight: 600, color: '#16a34a' }}>Miễn phí</span>
              </div>
              {couponDiscount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', color: '#16a34a', marginBottom: '12px' }}>
                  <span>🎟️ Mã giảm giá</span>
                  <span style={{ fontWeight: 700 }}>-${couponDiscount.toFixed(2)}</span>
                </div>
              )}
              {pointsDiscount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', color: '#d97706', marginBottom: '12px' }}>
                  <span>⭐ Điểm tích lũy ({usePoints} điểm)</span>
                  <span style={{ fontWeight: 700 }}>-${pointsDiscount.toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '24px', fontWeight: 800, color: '#1e293b', paddingTop: '16px', borderTop: '2px solid #f1f5f9' }}>
                <span>Tổng cộng</span>
                <span style={{ color: '#6366f1' }}>${finalTotal.toFixed(2)}</span>
              </div>
              {totalDiscount > 0 && (
                <div style={{ marginTop: '12px', padding: '12px 16px', background: '#dcfce7', borderRadius: '12px', textAlign: 'center' }}>
                  <span style={{ fontSize: '14px', fontWeight: 700, color: '#166534' }}>
                    🎉 Bạn tiết kiệm được ${totalDiscount.toFixed(2)}!
                  </span>
                </div>
              )}
            </div>

            <div style={{ marginTop: '20px', padding: '16px', background: '#f0fdf4', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <SafetyOutlined style={{ fontSize: '20px', color: '#16a34a' }} />
              <span style={{ fontSize: '14px', fontWeight: 600, color: '#166534' }}>Đảm bảo hàng chính hãng 100%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
