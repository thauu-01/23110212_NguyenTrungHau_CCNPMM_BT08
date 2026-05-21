import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Radio, notification, Card } from 'antd';
import { createOrderApi, getCartApi } from '../util/api';
import { fetchCartStart, fetchCartSuccess, fetchCartFailure } from '../store/slices/cartSlice';
import { CreditCardOutlined, EnvironmentOutlined, CheckCircleOutlined, SafetyOutlined, ShoppingOutlined } from '@ant-design/icons';
const CheckoutPage = () => {
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading } = useSelector((state) => state.cart);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    } else {
      loadCart();
    }
  }, [isAuthenticated]);
  const loadCart = async () => {
    try {
      dispatch(fetchCartStart());
      const res = await getCartApi();
      if (res && res.EC === 0) {
        dispatch(fetchCartSuccess(res.DT.items));
      } else {
        dispatch(fetchCartFailure("Could not load cart"));
      }
    } catch (error) {
      dispatch(fetchCartFailure(error.message));
    }
  };
  const handlePlaceOrder = async (values) => {
    if (items.length === 0) {
      notification.warning({ message: "Giỏ hàng trống" });
      return;
    }
    setSubmitting(true);
    try {
      const res = await createOrderApi({ shippingAddress: values.address });
      
      if (res && res.EC === 0) {
        notification.success({ 
          message: "Đặt Hàng Thành Công!",
          description: "Đơn hàng của bạn đã được đặt. Thanh toán khi nhận hàng (COD)."
        });
        dispatch(fetchCartSuccess([]));
        setOrderSuccess(true);
      } else {
        notification.error({ message: res?.EM || "Không thể đặt hàng" });
      }
    } catch (error) {
      notification.error({ message: "Đã có lỗi xảy ra khi đặt hàng" });
    } finally {
      setSubmitting(false);
    }
  };
  const subTotal = items?.reduce((acc, item) => acc + item.price * item.quantity, 0) || 0;
  if (orderSuccess) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #ecfdf5 0%, #f0fdf4 50%, #f8fafc 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', maxWidth: '560px', padding: '60px 40px', background: 'white', borderRadius: '32px', boxShadow: '0 8px 40px rgba(0,0,0,0.06)' }}>
          <div style={{ 
            width: '100px', height: '100px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #22c55e, #16a34a)', 
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 28px',
            boxShadow: '0 8px 30px rgba(34,197,94,0.3)'
          }}>
            <CheckCircleOutlined style={{ fontSize: '48px', color: 'white' }} />
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: 800, color: '#1e293b', marginBottom: '12px' }}>
            Cảm Ơn Bạn Đã Đặt Hàng!
          </h1>
          <p style={{ fontSize: '17px', color: '#64748b', marginBottom: '36px', lineHeight: 1.7 }}>
            Đơn hàng đã được tạo thành công. Bạn sẽ thanh toán bằng <strong style={{ color: '#6366f1' }}>COD (Nhận hàng trả tiền)</strong> khi nhận được hàng.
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
          <h1 style={{ fontSize: '36px', fontWeight: 800, color: '#1e293b', letterSpacing: '-0.5px' }}>
            💳 Thanh Toán
          </h1>
          <p style={{ fontSize: '16px', color: '#64748b', marginTop: '4px' }}>
            Hoàn tất thông tin để đặt hàng
          </p>
        </div>
        {/* Progress Steps */}
        <div style={{ 
          display: 'flex', alignItems: 'center', justifyContent: 'center', 
          gap: '0', marginBottom: '48px',
          background: 'white', borderRadius: '20px', padding: '24px 40px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0'
        }}>
          {['Giỏ Hàng', 'Thanh Toán', 'Hoàn Tất'].map((step, i) => (
            <React.Fragment key={step}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ 
                  width: '40px', height: '40px', borderRadius: '50%',
                  background: i <= 1 ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : '#e2e8f0',
                  color: i <= 1 ? 'white' : '#94a3b8',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: '15px'
                }}>
                  {i === 0 ? '✓' : i + 1}
                </div>
                <span style={{ fontSize: '15px', fontWeight: 700, color: i <= 1 ? '#1e293b' : '#94a3b8' }}>
                  {step}
                </span>
              </div>
              {i < 2 && <div style={{ width: '80px', height: '3px', background: i < 1 ? '#6366f1' : '#e2e8f0', borderRadius: '10px', margin: '0 16px' }} />}
            </React.Fragment>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '32px', alignItems: 'start' }}>
          {/* Form */}
          <div style={{ 
            background: 'white', borderRadius: '24px', padding: '36px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0'
          }}>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <EnvironmentOutlined style={{ color: '#6366f1' }} /> Thông Tin Giao Hàng
            </h2>
            <p style={{ fontSize: '15px', color: '#64748b', marginBottom: '28px' }}>
              Vui lòng nhập đầy đủ địa chỉ nhận hàng
            </p>
            <Form form={form} layout="vertical" onFinish={handlePlaceOrder} initialValues={{ paymentMethod: 'cod' }}>
              <Form.Item name="address" label="Địa chỉ giao hàng đầy đủ"
                rules={[{ required: true, message: 'Vui lòng nhập địa chỉ giao hàng!' }]}>
                <Input.TextArea rows={4} placeholder="VD: 123 Nguyễn Văn Linh, Phường Tân Thuận, Quận 7, TP.HCM" 
                  style={{ borderRadius: '14px', fontSize: '15px', padding: '14px 18px', border: '2px solid #e2e8f0' }} />
              </Form.Item>
              <div style={{ marginTop: '32px', marginBottom: '28px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1e293b', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CreditCardOutlined style={{ color: '#6366f1' }} /> Phương Thức Thanh Toán
                </h3>
                <div style={{ 
                  padding: '20px 24px', borderRadius: '16px',
                  border: '2px solid #6366f1', background: '#eef2ff',
                  display: 'flex', alignItems: 'center', gap: '16px'
                }}>
                  <div style={{ 
                    width: '48px', height: '48px', borderRadius: '12px',
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '24px'
                  }}>
                    💵
                  </div>
                  <div>
                    <p style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
                      Thanh toán khi nhận hàng (COD)
                    </p>
                    <p style={{ fontSize: '14px', color: '#64748b' }}>
                      Thanh toán bằng tiền mặt khi nhận được hàng
                    </p>
                  </div>
                  <div style={{ marginLeft: 'auto' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ color: 'white', fontSize: '14px', fontWeight: 700 }}>✓</span>
                    </div>
                  </div>
                </div>
              </div>
              <Button type="primary" htmlType="submit" size="large" block loading={submitting}
                disabled={items?.length === 0}
                style={{ 
                  height: '56px', fontSize: '17px', fontWeight: 700, borderRadius: '16px',
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none',
                  boxShadow: '0 8px 30px rgba(99,102,241,0.35)', marginTop: '8px'
                }}>
                Đặt Hàng Ngay
              </Button>
            </Form>
          </div>
          {/* Order Summary Sidebar */}
          <div style={{ 
            background: 'white', borderRadius: '24px', padding: '32px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0',
            position: 'sticky', top: '180px'
          }}>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b', marginBottom: '24px' }}>
              Đơn Hàng Của Bạn
            </h2>
            <div style={{ maxHeight: '320px', overflowY: 'auto', paddingRight: '8px', marginBottom: '24px' }}>
              {items?.map(item => (
                <div key={item.productId} style={{ 
                  display: 'flex', alignItems: 'center', gap: '16px', 
                  padding: '14px 0', borderBottom: '1px solid #f1f5f9'
                }}>
                  <div style={{ width: '64px', height: '64px', borderRadius: '12px', overflow: 'hidden', flexShrink: 0, background: '#f1f5f9' }}>
                    <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '15px', fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</p>
                    <p style={{ fontSize: '14px', color: '#64748b' }}>SL: {item.quantity}</p>
                  </div>
                  <p style={{ fontSize: '16px', fontWeight: 700, color: '#6366f1', flexShrink: 0 }}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
            <div style={{ borderTop: '2px solid #f1f5f9', paddingTop: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', color: '#64748b', marginBottom: '12px' }}>
                <span>Tạm tính</span><span style={{ fontWeight: 600, color: '#334155' }}>${subTotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', color: '#64748b', marginBottom: '16px' }}>
                <span>Vận chuyển</span><span style={{ fontWeight: 600, color: '#16a34a' }}>Miễn phí</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '24px', fontWeight: 800, color: '#1e293b', paddingTop: '16px', borderTop: '2px solid #f1f5f9' }}>
                <span>Tổng cộng</span><span style={{ color: '#6366f1' }}>${subTotal.toFixed(2)}</span>
              </div>
            </div>
            <div style={{ marginTop: '24px', padding: '16px', background: '#f0fdf4', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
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
