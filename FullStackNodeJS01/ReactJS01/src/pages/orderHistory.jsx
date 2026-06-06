import React, { useEffect, useState } from 'react';
import { Tag, Button, Modal, notification, Popconfirm, Spin, Empty, Rate, Input } from 'antd';
import { getOrderHistoryApi, cancelOrderApi, createReviewApi, getUserReviewsApi } from '../util/api';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  ClockCircleOutlined, CheckCircleOutlined, ShoppingOutlined, CarOutlined,
  GiftOutlined, CloseCircleOutlined, EyeOutlined, StarOutlined, StarFilled
} from '@ant-design/icons';
import dayjs from 'dayjs';

const getStatusConfig = (status) => {
  const configs = {
    1: { color: '#3b82f6', bg: '#dbeafe', text: 'Đơn mới',         icon: <ClockCircleOutlined /> },
    2: { color: '#6366f1', bg: '#e0e7ff', text: 'Đã xác nhận',     icon: <CheckCircleOutlined /> },
    3: { color: '#f59e0b', bg: '#fef3c7', text: 'Đang chuẩn bị',   icon: <ShoppingOutlined /> },
    4: { color: '#8b5cf6', bg: '#ede9fe', text: 'Đang giao',        icon: <CarOutlined /> },
    5: { color: '#22c55e', bg: '#dcfce7', text: 'Đã giao',          icon: <GiftOutlined /> },
    6: { color: '#ef4444', bg: '#fee2e2', text: 'Đã hủy',           icon: <CloseCircleOutlined /> },
    7: { color: '#f59e0b', bg: '#fef3c7', text: 'Chờ duyệt hủy',   icon: <ClockCircleOutlined /> },
    8: { color: '#dc2626', bg: '#fee2e2', text: 'Từ chối hủy',      icon: <CloseCircleOutlined /> },
  };
  return configs[status] || configs[1];
};

const OrderHistoryPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  // Review state
  const [reviewModal, setReviewModal] = useState({ open: false, orderId: null, productId: null, productName: '' });
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [myReviews, setMyReviews] = useState([]); // list of { orderId+productId already reviewed }

  // Cancellation state
  const [cancelModal, setCancelModal] = useState({ open: false, orderId: null });
  const [cancelReason, setCancelReason] = useState('');

  const { isAuthenticated } = useSelector(s => s.auth);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    } else {
      fetchOrders();
      fetchMyReviews();
    }
  }, [isAuthenticated]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await getOrderHistoryApi();
      if (res?.EC === 0) setOrders(res.DT);
    } catch (e) {
      notification.error({ message: 'Không thể tải lịch sử đơn hàng' });
    }
    setLoading(false);
  };

  const fetchMyReviews = async () => {
    try {
      const res = await getUserReviewsApi();
      if (res?.EC === 0) setMyReviews(res.DT || []);
    } catch (_) {}
  };

  const isReviewed = (orderId, productId) =>
    myReviews.some(r => String(r.orderId) === String(orderId) && String(r.productId?._id || r.productId) === String(productId));

  const openCancelModal = (orderId) => {
    setCancelReason('');
    setCancelModal({ open: true, orderId });
  };

  const handleCancelSubmit = async () => {
    if (!cancelReason.trim()) return notification.warning({ message: 'Vui lòng nhập lý do hủy đơn hàng' });
    try {
      const res = await cancelOrderApi(cancelModal.orderId, cancelReason.trim());
      if (res?.EC === 0) {
        notification.success({ message: 'Đã gửi yêu cầu hủy đơn hàng thành công' });
        fetchOrders();
        setCancelModal({ open: false, orderId: null });
        setIsModalVisible(false);
      } else {
        notification.error({ message: res?.EM || 'Không thể hủy đơn hàng' });
      }
    } catch (_) {
      notification.error({ message: 'Lỗi khi hủy đơn hàng' });
    }
  };

  const openReviewModal = (order, item) => {
    setReviewRating(5);
    setReviewComment('');
    setReviewModal({ open: true, orderId: order._id, productId: item.productId, productName: item.name });
  };

  const handleSubmitReview = async () => {
    if (!reviewRating) return notification.warning({ message: 'Vui lòng chọn số sao' });
    setReviewSubmitting(true);
    try {
      const res = await createReviewApi({
        orderId: reviewModal.orderId,
        productId: reviewModal.productId,
        rating: reviewRating,
        comment: reviewComment
      });
      if (res?.EC === 0) {
        const reward = res.DT?.reward;
        setReviewModal({ open: false, orderId: null, productId: null, productName: '' });
        fetchMyReviews();

        // Show reward notification
        if (reward?.type === 'points') {
          notification.success({
            message: '🎉 Đánh giá thành công!',
            description: (
              <div>
                <p>Cảm ơn bạn đã đánh giá!</p>
                <p style={{ color: '#6366f1', fontWeight: 700 }}>🏆 {reward.message}</p>
              </div>
            ),
            duration: 6
          });
        } else if (reward?.type === 'coupon') {
          notification.success({
            message: '🎉 Đánh giá thành công!',
            description: (
              <div>
                <p>Cảm ơn bạn đã đánh giá!</p>
                <p style={{ color: '#6366f1', fontWeight: 700 }}>🎟️ {reward.message}</p>
                <p style={{ fontSize: '12px', color: '#64748b' }}>Mã đã lưu trong kho coupon của bạn</p>
              </div>
            ),
            duration: 8
          });
        } else {
          notification.success({ message: 'Đánh giá thành công!' });
        }
      } else {
        notification.error({ message: res?.EM || 'Không thể gửi đánh giá' });
      }
    } catch (_) {
      notification.error({ message: 'Lỗi khi gửi đánh giá' });
    }
    setReviewSubmitting(false);
  };

  const canCancel = (record) => {
    if (!record) return false;
    const blocked = [5, 6, 7, 8];
    return !blocked.includes(record.status);
  };

  const statusSteps = [
    { label: 'Đơn mới', icon: '📋' },
    { label: 'Xác nhận', icon: '✅' },
    { label: 'Chuẩn bị', icon: '📦' },
    { label: 'Giao hàng', icon: '🚚' },
    { label: 'Hoàn tất', icon: '🎉' }
  ];

  if (loading) return <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Spin size="large" /></div>;

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #f8fafc 0%, #eef2ff 50%, #f8fafc 100%)' }}>
      <div style={{ maxWidth: '82rem', margin: '0 auto', padding: '40px 2.5rem 60px' }}>
        {/* Page Title */}
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '36px', fontWeight: 800, color: '#1e293b', letterSpacing: '-0.5px' }}>📦 Lịch Sử Đơn Hàng</h1>
          <p style={{ fontSize: '16px', color: '#64748b', marginTop: '4px' }}>Theo dõi tất cả đơn hàng của bạn</p>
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
              const statusConfig = getStatusConfig(order.status);
              return (
                <div key={order._id} style={{ background: 'white', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0', animation: `fadeIn 0.4s ease-out ${index * 0.08}s both` }}>
                  {/* Order Header */}
                  <div style={{ padding: '24px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', background: '#fafbfc' }}>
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
                      <div style={{ padding: '8px 20px', borderRadius: '30px', background: statusConfig.bg, color: statusConfig.color, fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {statusConfig.icon} {statusConfig.text}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        {order.discountAmount > 0 && (
                          <div style={{ fontSize: '12px', color: '#22c55e', fontWeight: 600 }}>
                            Giảm ${order.discountAmount.toFixed(2)}
                          </div>
                        )}
                        <span style={{ fontSize: '22px', fontWeight: 800, color: '#6366f1' }}>
                          ${order.totalAmount.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Order Items + Actions */}
                  <div style={{ padding: '20px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      {order.items?.slice(0, 4).map((item, i) => (
                        <div key={i} style={{ width: '56px', height: '56px', borderRadius: '12px', overflow: 'hidden', background: '#f1f5f9', border: '2px solid #e2e8f0' }}>
                          <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                      ))}
                      {order.items?.length > 4 && (
                        <div style={{ width: '56px', height: '56px', borderRadius: '12px', background: '#f1f5f9', border: '2px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 700, color: '#64748b' }}>
                          +{order.items.length - 4}
                        </div>
                      )}
                      <span style={{ fontSize: '15px', color: '#64748b', marginLeft: '8px' }}>{order.items?.length} sản phẩm</span>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      {/* Review button for delivered orders */}
                      {order.status === 5 && order.items?.some(item => !isReviewed(order._id, item.productId)) && (
                        <Button
                          icon={<StarOutlined />}
                          onClick={() => { setSelectedOrder(order); setIsModalVisible(true); }}
                          style={{ height: '44px', padding: '0 20px', fontSize: '14px', fontWeight: 600, borderRadius: '12px', background: 'linear-gradient(135deg, #fef3c7, #fde68a)', border: '1px solid #f59e0b', color: '#92400e' }}>
                          Đánh Giá
                        </Button>
                      )}
                      <Button type="primary" ghost icon={<EyeOutlined />}
                        onClick={() => { setSelectedOrder(order); setIsModalVisible(true); }}
                        style={{ height: '44px', padding: '0 24px', fontSize: '15px', fontWeight: 600, borderRadius: '12px' }}>
                        Xem Chi Tiết
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Order Detail Modal */}
        <Modal title={null} open={isModalVisible} onCancel={() => setIsModalVisible(false)} footer={null} width={720} style={{ top: 40 }}>
          {selectedOrder && (
            <div>
              <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#1e293b' }}>Chi Tiết Đơn Hàng</h2>
                <p style={{ fontSize: '15px', color: '#64748b', fontFamily: 'monospace' }}>
                  #{selectedOrder._id.substring(selectedOrder._id.length - 8).toUpperCase()}
                </p>
              </div>

              {/* Discount Info */}
              {selectedOrder.discountAmount > 0 && (
                <div style={{ padding: '14px 20px', background: '#dcfce7', borderRadius: '12px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#166534', fontWeight: 600 }}>
                    🎟️ {selectedOrder.couponCode ? `Mã: ${selectedOrder.couponCode}` : ''}
                    {selectedOrder.pointsUsed > 0 ? ` + ${selectedOrder.pointsUsed} điểm` : ''}
                  </span>
                  <span style={{ color: '#166534', fontWeight: 800 }}>-${selectedOrder.discountAmount.toFixed(2)}</span>
                </div>
              )}

              {/* Status Progress */}
              {![6, 7, 8].includes(selectedOrder.status) && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '28px 20px', background: '#fafbfc', borderRadius: '16px', marginBottom: '28px' }}>
                  {statusSteps.map((step, i) => (
                    <React.Fragment key={i}>
                      <div style={{ textAlign: 'center', flex: '0 0 auto' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '50%', margin: '0 auto 8px', background: i < selectedOrder.status ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', boxShadow: i < selectedOrder.status ? '0 4px 12px rgba(99,102,241,0.3)' : 'none' }}>
                          {i < selectedOrder.status ? '✓' : step.icon}
                        </div>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: i < selectedOrder.status ? '#6366f1' : '#94a3b8' }}>{step.label}</span>
                      </div>
                      {i < 4 && <div style={{ flex: 1, height: '3px', background: i < selectedOrder.status - 1 ? '#6366f1' : '#e2e8f0', borderRadius: '10px', margin: '0 4px', marginBottom: '24px' }} />}
                    </React.Fragment>
                  ))}
                </div>
              )}

              {selectedOrder.status === 6 && (
                <div style={{ textAlign: 'center', padding: '20px', background: '#fee2e2', borderRadius: '14px', marginBottom: '24px', fontSize: '16px', fontWeight: 700, color: '#dc2626' }}>
                  ❌ Đơn hàng này đã bị hủy {selectedOrder.cancellationReason ? `(Lý do: "${selectedOrder.cancellationReason}")` : ''}
                </div>
              )}

              {selectedOrder.status === 7 && (
                <div style={{ textAlign: 'center', padding: '20px', background: '#fef3c7', borderRadius: '14px', marginBottom: '24px', fontSize: '16px', fontWeight: 700, color: '#d97706' }}>
                  ⏳ Đang chờ duyệt hủy đơn hàng. Lý do: "{selectedOrder.cancellationReason}"
                </div>
              )}

              {selectedOrder.status === 8 && (
                <div style={{ textAlign: 'center', padding: '20px', background: '#fee2e2', borderRadius: '14px', marginBottom: '24px', fontSize: '16px', fontWeight: 700, color: '#dc2626' }}>
                  ❌ Yêu cầu hủy đơn hàng bị từ chối. Lý do: "{selectedOrder.cancellationRejectReason}"
                </div>
              )}

              {/* Shipping Info */}
              <div style={{ padding: '20px 24px', background: '#f8fafc', borderRadius: '14px', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b', marginBottom: '12px' }}>📍 Thông Tin Giao Hàng</h3>
                <p style={{ fontSize: '15px', color: '#475569', marginBottom: '6px' }}>{selectedOrder.shippingAddress}</p>
                <p style={{ fontSize: '15px', color: '#475569' }}>Thanh toán: <strong style={{ color: '#6366f1' }}>{selectedOrder.paymentMethod}</strong></p>
              </div>

              {/* Items with Review Buttons */}
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b', marginBottom: '16px' }}>🛍️ Sản Phẩm</h3>
              <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '24px' }}>
                {selectedOrder.items?.map(item => (
                  <div key={item.productId} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '14px 0', borderBottom: '1px solid #f1f5f9' }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '12px', overflow: 'hidden', flexShrink: 0, background: '#f1f5f9' }}>
                      <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '15px', fontWeight: 600, color: '#1e293b', marginBottom: '2px' }}>{item.name}</p>
                      <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>SL: {item.quantity} × ${item.price.toFixed(2)}</p>
                    </div>
                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                      <p style={{ fontSize: '16px', fontWeight: 700, color: '#6366f1', margin: 0 }}>${(item.price * item.quantity).toFixed(2)}</p>
                      {selectedOrder.status === 5 && (
                        isReviewed(selectedOrder._id, item.productId) ? (
                          <span style={{ fontSize: '12px', color: '#22c55e', fontWeight: 600 }}>✓ Đã đánh giá</span>
                        ) : (
                          <Button size="small" icon={<StarFilled style={{ color: '#f59e0b' }} />}
                            onClick={() => { setIsModalVisible(false); openReviewModal(selectedOrder, item); }}
                            style={{ fontSize: '12px', borderRadius: '8px', background: '#fef3c7', border: '1px solid #f59e0b', color: '#92400e', height: '28px' }}>
                            Đánh giá
                          </Button>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '20px', borderTop: '2px solid #f1f5f9' }}>
                <div>
                  {canCancel(selectedOrder) && (
                    <Button danger size="large" onClick={() => openCancelModal(selectedOrder._id)}
                      style={{ height: '48px', padding: '0 28px', fontSize: '15px', fontWeight: 700, borderRadius: '12px' }}>
                      Yêu Cầu Hủy Đơn Hàng
                    </Button>
                  )}
                </div>
                <div style={{ textAlign: 'right' }}>
                  {selectedOrder.discountAmount > 0 && (
                    <div style={{ fontSize: '14px', color: '#64748b' }}>
                      Gốc: <span style={{ textDecoration: 'line-through' }}>${(selectedOrder.originalAmount || selectedOrder.totalAmount + selectedOrder.discountAmount).toFixed(2)}</span>
                    </div>
                  )}
                  <span style={{ fontSize: '14px', color: '#64748b' }}>Tổng cộng</span>
                  <p style={{ fontSize: '28px', fontWeight: 800, color: '#6366f1' }}>${selectedOrder.totalAmount.toFixed(2)}</p>
                </div>
              </div>
            </div>
          )}
        </Modal>

        {/* Review Modal */}
        <Modal
          title={null}
          open={reviewModal.open}
          onCancel={() => setReviewModal({ open: false, orderId: null, productId: null, productName: '' })}
          footer={null}
          width={480}
          style={{ top: 80 }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '8px' }}>⭐</div>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b', marginBottom: '4px' }}>Đánh Giá Sản Phẩm</h2>
            <p style={{ fontSize: '15px', color: '#64748b', marginBottom: '28px' }}>{reviewModal.productName}</p>

            {/* Star Rating */}
            <div style={{ marginBottom: '24px' }}>
              <p style={{ fontSize: '15px', fontWeight: 600, color: '#1e293b', marginBottom: '12px' }}>Bạn cảm thấy thế nào?</p>
              <Rate
                value={reviewRating}
                onChange={setReviewRating}
                style={{ fontSize: '36px' }}
              />
              <p style={{ marginTop: '8px', color: '#94a3b8', fontSize: '14px' }}>
                {['', 'Rất tệ', 'Tệ', 'Bình thường', 'Tốt', 'Xuất sắc'][reviewRating]}
              </p>
            </div>

            {/* Comment */}
            <div style={{ marginBottom: '28px' }}>
              <p style={{ fontSize: '15px', fontWeight: 600, color: '#1e293b', marginBottom: '12px', textAlign: 'left' }}>Nhận xét của bạn</p>
              <Input.TextArea
                rows={4}
                placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm này..."
                value={reviewComment}
                onChange={e => setReviewComment(e.target.value)}
                style={{ borderRadius: '12px', fontSize: '15px' }}
              />
            </div>

            {/* Reward hint */}
            <div style={{ padding: '14px 20px', background: 'linear-gradient(135deg, #eef2ff, #f0fdf4)', borderRadius: '12px', marginBottom: '24px', border: '1px solid #e0e7ff' }}>
              <p style={{ fontSize: '13px', color: '#6366f1', fontWeight: 600, margin: 0 }}>
                🎁 Sau khi đánh giá, bạn sẽ nhận được phần thưởng: <strong>50 điểm tích lũy</strong> hoặc <strong>mã giảm giá 10%</strong>!
              </p>
            </div>

            <Button
              type="primary" block size="large"
              loading={reviewSubmitting}
              onClick={handleSubmitReview}
              disabled={!reviewRating}
              style={{ height: '52px', fontSize: '16px', fontWeight: 700, borderRadius: '14px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', boxShadow: '0 8px 24px rgba(99,102,241,0.3)' }}>
              Gửi Đánh Giá
            </Button>
          </div>
        </Modal>

        {/* Cancel Reason Modal */}
        <Modal
          title={null}
          open={cancelModal.open}
          onCancel={() => setCancelModal({ open: false, orderId: null })}
          footer={null}
          width={480}
          style={{ top: 80 }}
        >
          <div style={{ textAlign: 'center', paddingBottom: 8 }}>
            <div style={{ fontSize: '48px', marginBottom: '8px' }}>⚠️</div>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b', marginBottom: '4px' }}>Yêu Cầu Hủy Đơn Hàng</h2>
            <p style={{ fontSize: '15px', color: '#64748b', marginBottom: '28px' }}>
              Vui lòng cho chúng tôi biết lý do bạn muốn hủy đơn hàng này.
            </p>

            <div style={{ marginBottom: '28px', textAlign: 'left' }}>
              <p style={{ fontSize: '15px', fontWeight: 600, color: '#1e293b', marginBottom: '12px' }}>Lý do hủy đơn</p>
              <Input.TextArea
                rows={4}
                placeholder="Ví dụ: Tôi muốn đổi size, tôi đặt nhầm sản phẩm..."
                value={cancelReason}
                onChange={e => setCancelReason(e.target.value)}
                style={{ borderRadius: '12px', fontSize: '15px' }}
              />
            </div>

            <div style={{ padding: '14px 20px', background: '#fef3c7', borderRadius: '12px', marginBottom: '24px', border: '1px solid #fcd34d', textAlign: 'left' }}>
              <p style={{ fontSize: '13px', color: '#92400e', fontWeight: 600, margin: 0 }}>
                ℹ️ Yêu cầu hủy sẽ được gửi đến admin để xét duyệt. Bạn sẽ nhận thông báo kết quả sớm nhất.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <Button block size="large" onClick={() => setCancelModal({ open: false, orderId: null })}
                style={{ height: '52px', fontSize: '15px', fontWeight: 600, borderRadius: '14px' }}>
                Không hủy
              </Button>
              <Button
                type="primary" danger block size="large"
                onClick={handleCancelSubmit}
                disabled={!cancelReason.trim()}
                style={{ height: '52px', fontSize: '15px', fontWeight: 700, borderRadius: '14px' }}>
                Gửi Yêu Cầu Hủy
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default OrderHistoryPage;