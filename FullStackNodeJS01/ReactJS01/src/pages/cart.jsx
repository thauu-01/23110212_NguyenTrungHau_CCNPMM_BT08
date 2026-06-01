import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Button, InputNumber, notification, Popconfirm, Spin, Checkbox } from 'antd';
import { DeleteOutlined, ShoppingOutlined, ArrowLeftOutlined, MinusOutlined, PlusOutlined } from '@ant-design/icons';
import { getCartApi, updateCartItemApi, removeFromCartApi } from '../util/api';
import { fetchCartSuccess, fetchCartStart, fetchCartFailure } from '../store/slices/cartSlice';
const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading } = useSelector((state) => state.cart);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [selectedProductIds, setSelectedProductIds] = useState([]);

  useEffect(() => {
    if (isAuthenticated) {
      loadCart();
    } else {
      navigate('/login');
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (items) {
      // Pre-select all items in cart by default
      setSelectedProductIds(items.map(item => item.productId));
    }
  }, [items]);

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
  const handleUpdateQuantity = async (productId, quantity) => {
    try {
      const res = await updateCartItemApi(productId, quantity);
      if (res && res.EC === 0) {
        loadCart();
      } else {
        notification.error({ message: "Không thể cập nhật số lượng" });
      }
    } catch (error) {
      notification.error({ message: "Lỗi cập nhật số lượng" });
    }
  };
  const handleRemove = async (productId) => {
    try {
      const res = await removeFromCartApi(productId);
      if (res && res.EC === 0) {
        notification.success({ message: "Đã xóa sản phẩm khỏi giỏ hàng" });
        loadCart();
      } else {
        notification.error({ message: "Không thể xóa sản phẩm" });
      }
    } catch (error) {
      notification.error({ message: "Lỗi xóa sản phẩm" });
    }
  };

  const handleToggleSelect = (productId) => {
    setSelectedProductIds(prev => 
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  const handleToggleSelectAll = (checked) => {
    setSelectedProductIds(checked ? items.map(item => item.productId) : []);
  };

  const handleProceedCheckout = () => {
    if (selectedProductIds.length === 0) {
      notification.warning({ message: 'Vui lòng chọn ít nhất một sản phẩm để thanh toán' });
      return;
    }
    localStorage.setItem('selected_checkout_items', JSON.stringify(selectedProductIds));
    navigate('/checkout');
  };

  const selectedItems = items?.filter(item => selectedProductIds.includes(item.productId)) || [];
  const subTotal = selectedItems.reduce((acc, item) => acc + item.price * item.quantity, 0) || 0;
  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #f8fafc 0%, #eef2ff 50%, #f8fafc 100%)' }}>
      <div style={{ maxWidth: '82rem', margin: '0 auto', padding: '40px 2.5rem 60px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '40px' }}>
          <div>
            <Button 
              type="text" 
              icon={<ArrowLeftOutlined />} 
              onClick={() => navigate('/')}
              style={{ fontSize: '15px', color: '#6366f1', fontWeight: 600, marginBottom: '8px', padding: '4px 0' }}
            >
              Tiếp tục mua sắm
            </Button>
            <h1 style={{ fontSize: '36px', fontWeight: 800, color: '#1e293b', letterSpacing: '-0.5px' }}>
              🛒 Giỏ Hàng
            </h1>
            <p style={{ fontSize: '16px', color: '#64748b', marginTop: '4px' }}>
              {items?.length || 0} sản phẩm trong giỏ hàng
            </p>
          </div>
        </div>
        {items && items.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '32px', alignItems: 'start' }}>
            {/* Cart Items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{
                background: 'white',
                borderRadius: '16px',
                padding: '14px 28px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                border: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <Checkbox
                  checked={items.length > 0 && selectedProductIds.length === items.length}
                  indeterminate={selectedProductIds.length > 0 && selectedProductIds.length < items.length}
                  onChange={e => handleToggleSelectAll(e.target.checked)}
                >
                  <span style={{ fontWeight: 600, fontSize: '15px', color: '#475569' }}>Chọn tất cả ({items.length} sản phẩm)</span>
                </Checkbox>
              </div>

              {items.map((item, index) => (
                <div key={item.productId} style={{ 
                  background: 'white', 
                  borderRadius: '20px', 
                  padding: '24px 28px',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                  border: '1px solid #e2e8f0',
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '24px',
                  transition: 'all 0.3s',
                  animation: `fadeIn 0.4s ease-out ${index * 0.1}s both`
                }}>
                  <Checkbox 
                    checked={selectedProductIds.includes(item.productId)}
                    onChange={() => handleToggleSelect(item.productId)}
                  />
                  {/* Image */}
                  <div style={{ 
                    width: '120px', height: '120px', 
                    borderRadius: '16px', 
                    overflow: 'hidden', 
                    flexShrink: 0,
                    background: 'linear-gradient(135deg, #f1f5f9, #e2e8f0)'
                  }}>
                    <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  {/* Info */}
                  <div style={{ flex: 1 }}>
                    <Link to={`/product/${item.productId}`} style={{ 
                      fontSize: '18px', fontWeight: 700, color: '#1e293b', 
                      textDecoration: 'none', display: 'block', marginBottom: '6px'
                    }}>
                      {item.name}
                    </Link>
                    <p style={{ fontSize: '22px', fontWeight: 800, color: '#6366f1' }}>
                      ${item.price.toFixed(2)}
                    </p>
                  </div>
                  {/* Quantity Controls */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                    <Button 
                      size="small" 
                      icon={<MinusOutlined />}
                      onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      style={{ 
                        width: '40px', height: '40px', borderRadius: '12px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}
                    />
                    <span style={{ 
                      fontSize: '18px', fontWeight: 700, color: '#1e293b', 
                      minWidth: '40px', textAlign: 'center' 
                    }}>
                      {item.quantity}
                    </span>
                    <Button 
                      size="small" 
                      icon={<PlusOutlined />}
                      onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                      style={{ 
                        width: '40px', height: '40px', borderRadius: '12px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}
                    />
                  </div>
                  {/* Item Total */}
                  <div style={{ textAlign: 'right', minWidth: '100px', flexShrink: 0 }}>
                    <p style={{ fontSize: '20px', fontWeight: 800, color: '#1e293b' }}>
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                  {/* Remove */}
                  <Popconfirm
                    title="Xóa sản phẩm"
                    description="Bạn có chắc muốn xóa sản phẩm này?"
                    onConfirm={() => handleRemove(item.productId)}
                    okText="Xóa"
                    cancelText="Hủy"
                  >
                    <Button 
                      type="text" 
                      danger 
                      icon={<DeleteOutlined style={{ fontSize: '18px' }} />}
                      style={{ 
                        width: '44px', height: '44px', borderRadius: '12px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}
                    />
                  </Popconfirm>
                </div>
              ))}
            </div>
            {/* Order Summary */}
            <div style={{ 
              background: 'white', 
              borderRadius: '24px', 
              padding: '32px',
              boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
              border: '1px solid #e2e8f0',
              position: 'sticky',
              top: '180px'
            }}>
              <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b', marginBottom: '28px' }}>
                Tóm Tắt Đơn Hàng
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', color: '#64748b' }}>
                  <span>Tạm tính ({selectedItems.length} sản phẩm)</span>
                  <span style={{ fontWeight: 600, color: '#334155' }}>${subTotal.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', color: '#64748b' }}>
                  <span>Phí vận chuyển</span>
                  <span style={{ fontWeight: 600, color: '#16a34a' }}>Miễn phí</span>
                </div>
              </div>
              <div style={{ borderTop: '2px solid #f1f5f9', paddingTop: '20px', marginBottom: '28px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '22px', fontWeight: 800, color: '#1e293b' }}>
                  <span>Tổng cộng</span>
                  <span style={{ color: '#6366f1' }}>${subTotal.toFixed(2)}</span>
                </div>
              </div>
              <Button
                type="primary"
                size="large"
                block
                onClick={handleProceedCheckout}
                style={{ 
                  height: '56px', fontSize: '17px', fontWeight: 700,
                  borderRadius: '16px',
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  border: 'none',
                  boxShadow: '0 8px 30px rgba(99,102,241,0.35)'
                }}
              >
                Tiến Hành Thanh Toán →
              </Button>
              <div style={{ 
                marginTop: '20px', padding: '16px', 
                background: '#fef3c7', borderRadius: '12px',
                textAlign: 'center', fontSize: '14px', fontWeight: 600, color: '#92400e'
              }}>
                🔒 Thanh toán an toàn & bảo mật
              </div>
            </div>
          </div>
        ) : (
          <div style={{ 
            textAlign: 'center', padding: '80px 40px', 
            background: 'white', borderRadius: '24px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.04)',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ fontSize: '72px', marginBottom: '24px' }}>🛒</div>
            <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#1e293b', marginBottom: '12px' }}>
              Giỏ hàng trống
            </h2>
            <p style={{ fontSize: '16px', color: '#64748b', marginBottom: '32px' }}>
              Hãy khám phá các sản phẩm tuyệt vời của chúng tôi!
            </p>
            <Button 
              type="primary" size="large" 
              icon={<ShoppingOutlined />}
              onClick={() => navigate('/')}
              style={{ 
                height: '52px', padding: '0 36px', fontSize: '16px', fontWeight: 700,
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                border: 'none'
              }}
            >
              Khám Phá Ngay
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
export default CartPage;
