import React, { useEffect, useState } from 'react';
import { Tag, Button, Modal, notification, Popconfirm, Spin, Empty } from 'antd';
import { getOrderHistoryApi, cancelOrderApi } from '../util/api';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ClockCircleOutlined, CheckCircleOutlined, ShoppingOutlined, CarOutlined, GiftOutlined, CloseCircleOutlined, EyeOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
const getStatusConfig = (status, requestedCancel) => {
  if (status === 3 && requestedCancel) return { color: '#f59e0b', bg: '#fef3c7', text: 'Yêu cầu hủy', icon: <ClockCircleOutlined /> };
  const configs = {
    1: { color: '#3b82f6', bg: '#dbeafe', text: 'Đơn mới', icon: <ClockCircleOutlined /> },
    2: { color: '#6366f1', bg: '#e0e7ff', text: 'Đã xác nhận', icon: <CheckCircleOutlined /> },
    3: { color: '#f59e0b', bg: '#fef3c7', text: 'Đang chuẩn bị', icon: <ShoppingOutlined /> },
    4: { color: '#8b5cf6', bg: '#ede9fe', text: 'Đang giao', icon: <CarOutlined /> },
    5: { color: '#22c55e', bg: '#dcfce7', text: 'Đã giao', icon: <GiftOutlined /> },
    6: { color: '#ef4444', bg: '#fee2e2', text: 'Đã hủy', icon: <CloseCircleOutlined /> }
  };
  return configs[status] || configs[1];
};
const OrderHistoryPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  
  const { isAuthenticated } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    } else {
      fetchOrders();
    }
  }, [isAuthenticated]);
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await getOrderHistoryApi();
      if (res && res.EC === 0) {
        setOrders(res.DT);
      }
    } catch (error) {
      console.error(error);
      notification.error({ message: "Không thể tải lịch sử đơn hàng" });
    }
    setLoading(false);
  };
  const handleCancelOrder = async (orderId) => {
    try {
      const res = await cancelOrderApi(orderId);
      if (res && res.EC === 0) {
        notification.success({ message: "Xử lý hủy đơn hàng thành công" });
        fetchOrders();
        setIsModalVisible(false);
      } else {
        notification.error({ message: res?.EM || "Không thể hủy đơn hàng" });
      }
    } catch (error) {
      notification.error({ message: "Lỗi khi hủy đơn hàng" });
    }
  };
  const canCancel = (record) => {
    if (record.status >= 4 || record.status === 6) return false;
    const now = dayjs();
    const orderTime = dayjs(record.createdAt);
    const diffMinutes = now.diff(orderTime, 'minute');
    return diffMinutes <= 30;
  };
  const statusSteps = [
    { label: 'Đơn mới', icon: '📋' },
    { label: 'Xác nhận', icon: '✅' },
    { label: 'Chuẩn bị', icon: '📦' },
    { label: 'Giao hàng', icon: '🚚' },
    { label: 'Hoàn tất', icon: '🎉' }
  ];
  if (loading) {
    return <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Spin size="large" /></div>;
  }
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #f8fafc 0%, #eef2ff 50%, #f8fafc 100%)' }}>
      <div style={{ maxWidth: '82rem', margin: '0 auto', padding: '40px 2.5rem 60px' }}>
        {/* Page Title */}
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '36px', fontWeight: 800, color: '#1e293b', letterSpacing: '-0.5px' }}>
            📦 Lịch Sử Đơn Hàng
          </h1>
          <p style={{ fontSize: '16px', color: '#64748b', marginTop: '4px' }}>
            Theo dõi tất cả đơn hàng của bạn
          </p>
        </div>
        {orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 40px', background: 'white', borderRadius: '24px', boxShadow: '0 4px 24px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '72px', marginBottom: '24px' }}>📭</div>
            <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#1e293b', marginBottom: '12px' }}>Chưa có đơn hàng nào</h2>
            <p style={{ fontSize: '16px', color: '#64748b', marginBottom: '32px' }}>Bắt đầu mua sắm để tạo đơn hàng đầu tiên!</p>
            <Button type="primary" size="large" onClick={() => navigate('/')}
              style={{ height: '52px', padding: '0 36px', fontSize: '16px', fontWeight: 700, borderRadius: '14px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none' }}>
              Mua Sắm Ngay
            </Button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {orders.map((order, index) => {
              const statusConfig = getStatusConfig(order.status, order.cancellationRequested);
              return (
                <div key={order._id} style={{ 
                  background: 'white', borderRadius: '20px', overflow: 'hidden',
                  boxShadow: '0 2px 16px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0',
                  transition: 'all 0.3s',
                  animation: `fadeIn 0.4s ease-out ${index * 0.08}s both`
                }}>
                  {/* Order Header */}
                  <div style={{ 
                    padding: '24px 32px', 
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    borderBottom: '1px solid #f1f5f9',
                    background: '#fafbfc'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                      <div>
                        <span style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Mã đơn hàng</span>
                        <p style={{ fontSize: '17px', fontWeight: 700, color: '#1e293b', fontFamily: 'monospace', marginTop: '2px' }}>
                          #{order._id.substring(order._id.length - 8).toUpperCase()}
                        </p>
                      </div>
                      <div style={{ width: '1px', height: '36px', background: '#e2e8f0' }} />
                      <div>
                        <span style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Ngày đặt</span>
                        <p style={{ fontSize: '15px', fontWeight: 600, color: '#475569', marginTop: '2px' }}>
                          {dayjs(order.createdAt).format('DD/MM/YYYY - HH:mm')}
                        </p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ 
                        padding: '8px 20px', borderRadius: '30px',
                        background: statusConfig.bg, color: statusConfig.color,
                        fontSize: '14px', fontWeight: 700,
                        display: 'flex', alignItems: 'center', gap: '8px'
                      }}>
                        {statusConfig.icon} {statusConfig.text}
                      </div>
                      <span style={{ fontSize: '22px', fontWeight: 800, color: '#6366f1' }}>
                        ${order.totalAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  {/* Order Items Preview */}
                  <div style={{ padding: '20px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      {order.items?.slice(0, 4).map((item, i) => (
                        <div key={i} style={{ 
                          width: '56px', height: '56px', borderRadius: '12px', overflow: 'hidden',
                          background: '#f1f5f9', border: '2px solid #e2e8f0'
                        }}>
                          <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                      ))}
                      {order.items?.length > 4 && (
                        <div style={{ 
                          width: '56px', height: '56px', borderRadius: '12px',
                          background: '#f1f5f9', border: '2px solid #e2e8f0',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '14px', fontWeight: 700, color: '#64748b'
                        }}>
                          +{order.items.length - 4}
                        </div>
                      )}
                      <span style={{ fontSize: '15px', color: '#64748b', marginLeft: '8px' }}>
                        {order.items?.length} sản phẩm
                      </span>
                    </div>
                    <Button type="primary" ghost icon={<EyeOutlined />}
                      onClick={() => { setSelectedOrder(order); setIsModalVisible(true); }}
                      style={{ height: '44px', padding: '0 24px', fontSize: '15px', fontWeight: 600, borderRadius: '12px' }}>
                      Xem Chi Tiết
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {/* Order Detail Modal */}
        <Modal
          title={null}
          open={isModalVisible}
          onCancel={() => setIsModalVisible(false)}
          footer={null}
          width={720}
          style={{ top: 40 }}
        >
          {selectedOrder && (
            <div>
              <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#1e293b' }}>
                  Chi Tiết Đơn Hàng
                </h2>
                <p style={{ fontSize: '15px', color: '#64748b', fontFamily: 'monospace' }}>
                  #{selectedOrder._id.substring(selectedOrder._id.length - 8).toUpperCase()}
                </p>
              </div>
              {/* Status Progress */}
              {selectedOrder.status !== 6 && (
                <div style={{ 
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '28px 20px', background: '#fafbfc', borderRadius: '16px',
                  marginBottom: '28px'
                }}>
                  {statusSteps.map((step, i) => (
                    <React.Fragment key={i}>
                      <div style={{ textAlign: 'center', flex: '0 0 auto' }}>
                        <div style={{ 
                          width: '48px', height: '48px', borderRadius: '50%', margin: '0 auto 8px',
                          background: i < selectedOrder.status ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : '#e2e8f0',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '22px',
                          boxShadow: i < selectedOrder.status ? '0 4px 12px rgba(99,102,241,0.3)' : 'none'
                        }}>
                          {i < selectedOrder.status ? '✓' : step.icon}
                        </div>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: i < selectedOrder.status ? '#6366f1' : '#94a3b8' }}>
                          {step.label}
                        </span>
                      </div>
                      {i < 4 && <div style={{ flex: 1, height: '3px', background: i < selectedOrder.status - 1 ? '#6366f1' : '#e2e8f0', borderRadius: '10px', margin: '0 4px', marginBottom: '24px' }} />}
                    </React.Fragment>
                  ))}
                </div>
              )}
              {selectedOrder.status === 6 && (
                <div style={{ textAlign: 'center', padding: '20px', background: '#fee2e2', borderRadius: '14px', marginBottom: '24px', fontSize: '16px', fontWeight: 700, color: '#dc2626' }}>
                  ❌ Đơn hàng này đã bị hủy
                </div>
              )}
              {selectedOrder.status === 3 && selectedOrder.cancellationRequested && (
                <div style={{ textAlign: 'center', padding: '20px', background: '#fef3c7', borderRadius: '14px', marginBottom: '24px', fontSize: '16px', fontWeight: 700, color: '#d97706' }}>
                  ⏳ Yêu cầu hủy đơn đang chờ shop xác nhận
                </div>
              )}
              {/* Shipping Info */}
              <div style={{ padding: '20px 24px', background: '#f8fafc', borderRadius: '14px', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b', marginBottom: '12px' }}>📍 Thông Tin Giao Hàng</h3>
                <p style={{ fontSize: '15px', color: '#475569', marginBottom: '6px' }}>{selectedOrder.shippingAddress}</p>
                <p style={{ fontSize: '15px', color: '#475569' }}>Thanh toán: <strong style={{ color: '#6366f1' }}>{selectedOrder.paymentMethod}</strong></p>
              </div>
              {/* Items */}
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b', marginBottom: '16px' }}>🛍️ Sản Phẩm</h3>
              <div style={{ maxHeight: '260px', overflowY: 'auto', marginBottom: '24px' }}>
                {selectedOrder.items?.map(item => (
                  <div key={item.productId} style={{ 
                    display: 'flex', alignItems: 'center', gap: '16px',
                    padding: '14px 0', borderBottom: '1px solid #f1f5f9'
                  }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '12px', overflow: 'hidden', flexShrink: 0, background: '#f1f5f9' }}>
                      <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '15px', fontWeight: 600, color: '#1e293b' }}>{item.name}</p>
                      <p style={{ fontSize: '14px', color: '#64748b' }}>SL: {item.quantity} × ${item.price.toFixed(2)}</p>
                    </div>
                    <p style={{ fontSize: '16px', fontWeight: 700, color: '#6366f1' }}>${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              {/* Footer */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '20px', borderTop: '2px solid #f1f5f9' }}>
                <div>
                  {canCancel(selectedOrder) && (
                    <Popconfirm title="Hủy đơn hàng" description="Bạn có chắc muốn hủy đơn hàng này?"
                      onConfirm={() => handleCancelOrder(selectedOrder._id)} okText="Hủy đơn" cancelText="Không">
                      <Button danger size="large"
                        style={{ height: '48px', padding: '0 28px', fontSize: '15px', fontWeight: 700, borderRadius: '12px' }}>
                        {selectedOrder.status === 3 ? "Gửi Yêu Cầu Hủy" : "Hủy Đơn Hàng"}
                      </Button>
                    </Popconfirm>
                  )}
                  {!canCancel(selectedOrder) && selectedOrder.status < 4 && selectedOrder.status !== 6 && (
                    <span style={{ fontSize: '14px', color: '#94a3b8', fontStyle: 'italic' }}>Đã quá thời gian hủy đơn (30 phút)</span>
                  )}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '14px', color: '#64748b' }}>Tổng cộng</span>
                  <p style={{ fontSize: '28px', fontWeight: 800, color: '#6366f1' }}>${selectedOrder.totalAmount.toFixed(2)}</p>
                </div>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </div>
  );
};
export default OrderHistoryPage;