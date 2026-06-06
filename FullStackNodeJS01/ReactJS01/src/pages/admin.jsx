import { useState, useEffect, useRef, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  notification, Button, Input, Modal, Form, Select, InputNumber,
  Table, Tag, Popconfirm, DatePicker, Switch, Badge, Tooltip, Empty, Spin
} from 'antd';
import {
  ShoppingOutlined, GiftOutlined, ShoppingCartOutlined,
  PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined,
  DashboardOutlined, ReloadOutlined, BellOutlined, CheckOutlined,
  CloseOutlined, ExclamationCircleOutlined, ClockCircleOutlined,
  BarChartOutlined, RiseOutlined, TeamOutlined, DollarOutlined, FireOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/vi';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, Legend,
  ResponsiveContainer
} from 'recharts';
import {
  adminGetProductsApi, adminCreateProductApi, adminUpdateProductApi, adminDeleteProductApi,
  adminGetOrdersApi, adminUpdateOrderStatusApi, adminApproveCancelApi, adminRejectCancelApi,
  adminGetCouponsApi, adminCreateCouponApi, adminToggleCouponApi,
  adminGetUsersApi,
  adminGetNotificationsApi, adminMarkAllNotificationsReadApi, adminGetStatsApi,
  adminGetRevenueStatsApi, adminGetCashflowApi, adminGetNewCustomersApi, adminGetTopProductsApi
} from '../util/api';

dayjs.extend(relativeTime);
dayjs.locale('vi');

const STATUS_CONFIG = {
  1: { label: 'Đơn mới',        color: 'blue'    },
  2: { label: 'Đã xác nhận',    color: 'geekblue'},
  3: { label: 'Đang chuẩn bị',  color: 'gold'    },
  4: { label: 'Đang giao',      color: 'purple'  },
  5: { label: 'Đã giao',        color: 'green'   },
  6: { label: 'Đã hủy',         color: 'red'     },
  7: { label: 'Yêu cầu hủy',    color: 'orange'  },
  8: { label: 'Từ chối hủy',    color: 'volcano' },
};

// ─────────────────────────────────────────────────────────────────────────────
// NOTIFICATION BELL (top-bar component)
// ─────────────────────────────────────────────────────────────────────────────
const AdminNotificationBell = ({ onCancelRequestClick }) => {
  const [notifs, setNotifs]         = useState([]);
  const [unread, setUnread]         = useState(0);
  const [open, setOpen]             = useState(false);
  const [loading, setLoading]       = useState(false);
  const [stats, setStats]           = useState(null);
  const panelRef                    = useRef(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const [nr, sr] = await Promise.all([adminGetNotificationsApi(), adminGetStatsApi()]);
      if (nr?.EC === 0) {
        setNotifs(nr.DT.notifications || []);
        setUnread(nr.DT.unreadCount || 0);
      }
      if (sr?.EC === 0) setStats(sr.DT);
    } catch (_) {}
    setLoading(false);
  }, []);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  // Poll every 30 s
  useEffect(() => {
    const id = setInterval(fetchNotifications, 30000);
    return () => clearInterval(id);
  }, [fetchNotifications]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMarkAllRead = async () => {
    await adminMarkAllNotificationsReadApi();
    setUnread(0);
    setNotifs(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const typeIcon = (type) => {
    if (type === 'order')       return '🛍️';
    if (type === 'cancellation') return '⚠️';
    if (type === 'review')      return '⭐';
    return '🔔';
  };

  const typeColor = (type) => {
    if (type === 'order')       return '#6366f1';
    if (type === 'cancellation') return '#f59e0b';
    if (type === 'review')      return '#22c55e';
    return '#64748b';
  };

  return (
    <div ref={panelRef} style={{ position: 'relative' }}>
      <Tooltip title="Thông báo Admin">
        <Badge count={unread} size="small" offset={[-2, 2]}>
          <button
            id="admin-notification-bell"
            onClick={() => { setOpen(o => !o); if (!open) fetchNotifications(); }}
            style={{
              width: 42, height: 42, borderRadius: '50%', border: 'none', cursor: 'pointer',
              background: open ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : '#f1f5f9',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.25s', boxShadow: open ? '0 4px 16px rgba(99,102,241,0.35)' : 'none'
            }}
          >
            <BellOutlined style={{ fontSize: 18, color: open ? 'white' : '#475569' }} />
          </button>
        </Badge>
      </Tooltip>

      {open && (
        <div style={{
          position: 'absolute', right: 0, top: 52, width: 400, maxHeight: 560,
          background: 'white', borderRadius: 20, boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
          border: '1px solid #e2e8f0', zIndex: 1000, overflow: 'hidden',
          animation: 'slideDown 0.2s ease-out'
        }}>
          {/* Header */}
          <div style={{ padding: '20px 20px 14px', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>
                🔔 Thông báo
                {unread > 0 && (
                  <span style={{ marginLeft: 8, background: '#ef4444', color: 'white', fontSize: 11, fontWeight: 700, borderRadius: 20, padding: '2px 8px' }}>
                    {unread} mới
                  </span>
                )}
              </h3>
              {unread > 0 && (
                <button onClick={handleMarkAllRead} style={{ border: 'none', background: 'none', color: '#6366f1', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                  Đánh dấu đã đọc
                </button>
              )}
            </div>

            {/* Quick Stats */}
            {stats && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {[
                  { label: 'Đơn hàng mới',   value: stats.newOrders,        color: '#6366f1', bg: '#eef2ff', icon: '🛍️' },
                  { label: 'Yêu cầu hủy',    value: stats.cancelRequests,   color: '#f59e0b', bg: '#fef3c7', icon: '⚠️' },
                  { label: 'Đánh giá mới',   value: stats.newReviews,       color: '#22c55e', bg: '#dcfce7', icon: '⭐' },
                ].map(s => (
                  <div key={s.label} style={{ padding: '10px 12px', background: s.bg, borderRadius: 12, textAlign: 'center', cursor: s.label === 'Yêu cầu hủy' ? 'pointer' : 'default' }}
                    onClick={() => { if (s.label === 'Yêu cầu hủy' && s.value > 0) { setOpen(false); onCancelRequestClick?.(); } }}>
                    <div style={{ fontSize: 18 }}>{s.icon}</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value ?? 0}</div>
                    <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, lineHeight: 1.2 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notification list */}
          <div style={{ maxHeight: 320, overflowY: 'auto' }}>
            {loading ? (
              <div style={{ padding: 40, textAlign: 'center' }}><Spin /></div>
            ) : notifs.length === 0 ? (
              <Empty description="Chưa có thông báo" style={{ padding: '40px 20px' }} />
            ) : (
              notifs.map(n => (
                <div key={n._id} style={{
                  padding: '14px 20px', borderBottom: '1px solid #f8fafc',
                  background: n.isRead ? 'transparent' : '#fafbff',
                  display: 'flex', gap: 12, alignItems: 'flex-start',
                  transition: 'background 0.2s'
                }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
                    background: `${typeColor(n.type)}18`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18
                  }}>
                    {typeIcon(n.type)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: n.isRead ? 500 : 700, color: '#1e293b', lineHeight: 1.4 }}>
                        {n.title}
                      </p>
                      {!n.isRead && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#6366f1', flexShrink: 0, marginTop: 4 }} />}
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: 12, color: '#64748b', lineHeight: 1.4 }}>{n.message}</p>
                    <p style={{ margin: '4px 0 0', fontSize: 11, color: '#94a3b8' }}>{dayjs(n.createdAt).fromNow()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// QUẢN LÝ SẢN PHẨM
// ─────────────────────────────────────────────────────────────────────────────
const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form] = Form.useForm();

  const fetchProducts = async (p = page, s = search) => {
    setLoading(true);
    const res = await adminGetProductsApi({ page: p, limit: 10, search: s });
    if (res?.EC === 0) { setProducts(res.DT.products); setTotal(res.DT.total); }
    setLoading(false);
  };

  useEffect(() => { fetchProducts(); }, []);

  const openCreate = () => { setEditingProduct(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (p) => { setEditingProduct(p); form.setFieldsValue({ ...p, images: p.images?.join(',') }); setModalOpen(true); };

  const handleSubmit = async (values) => {
    const data = { ...values, images: values.images ? values.images.split(',').map(s => s.trim()).filter(Boolean) : [] };
    let res;
    if (editingProduct) {
      res = await adminUpdateProductApi(editingProduct._id, data);
    } else {
      res = await adminCreateProductApi(data);
    }
    if (res?.EC === 0) {
      notification.success({ message: res.EM });
      setModalOpen(false);
      fetchProducts();
    } else {
      notification.error({ message: res?.EM || 'Lỗi xảy ra' });
    }
  };

  const handleDelete = async (id) => {
    const res = await adminDeleteProductApi(id);
    if (res?.EC === 0) { notification.success({ message: 'Đã xóa sản phẩm' }); fetchProducts(); }
    else notification.error({ message: res?.EM || 'Không thể xóa' });
  };

  const columns = [
    {
      title: 'Ảnh', dataIndex: 'images', key: 'img', width: 120,
      render: imgs => (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'nowrap', overflowX: 'auto', maxWidth: 110 }}>
          {Array.isArray(imgs) && imgs.length > 0 ? (
            imgs.map((url, idx) => (
              <img key={idx} src={url} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }} />
            ))
          ) : (
            <div style={{ width: 40, height: 40, background: '#f1f5f9', borderRadius: 6 }} />
          )}
        </div>
      )
    },
    { title: 'Tên sản phẩm', dataIndex: 'name', key: 'name', ellipsis: true },
    { title: 'Giá', dataIndex: 'price', key: 'price', render: v => `$${v}`, width: 90 },
    { title: 'Giá KM', dataIndex: 'salePrice', key: 'salePrice', render: v => v ? `$${v}` : '-', width: 90 },
    { title: 'Hãng', dataIndex: 'brand', key: 'brand', width: 90 },
    { title: 'Danh mục', dataIndex: 'category', key: 'category', width: 110 },
    { title: 'Tồn kho', dataIndex: 'stock', key: 'stock', width: 85, render: v => <Tag color={v > 0 ? 'green' : 'red'}>{v}</Tag> },
    { title: 'Đã bán', dataIndex: 'sold', key: 'sold', width: 80 },
    {
      title: 'Trạng thái', key: 'flags', width: 140, render: (_, r) => (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {r.isNew && <Tag color="blue" style={{ fontSize: 10 }}>Mới</Tag>}
          {r.isBestSeller && <Tag color="red" style={{ fontSize: 10 }}>Bán chạy</Tag>}
          {r.isPromotion && <Tag color="green" style={{ fontSize: 10 }}>Giảm giá</Tag>}
        </div>
      )
    },
    {
      title: 'Thao tác', key: 'action', width: 120, render: (_, r) => (
        <div style={{ display: 'flex', gap: 8 }}>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(r)} />
          <Popconfirm title="Xóa sản phẩm này?" onConfirm={() => handleDelete(r._id)} okText="Xóa" cancelText="Hủy">
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </div>
      )
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', margin: 0 }}>📦 Quản Lý Sản Phẩm</h2>
          <p style={{ color: '#64748b', marginTop: 4 }}>Thêm, sửa, xóa sản phẩm trong hệ thống</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <Input placeholder="Tìm tên, hãng..." prefix={<SearchOutlined />} value={search}
            onChange={e => setSearch(e.target.value)} onPressEnter={() => { setPage(1); fetchProducts(1, search); }}
            style={{ width: 240, borderRadius: 10 }} />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}
            style={{ borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', fontWeight: 700 }}>
            Thêm sản phẩm
          </Button>
        </div>
      </div>

      <Table
        dataSource={products} columns={columns} rowKey="_id" loading={loading} scroll={{ x: 900 }}
        pagination={{ current: page, total, pageSize: 10, onChange: p => { setPage(p); fetchProducts(p, search); }, showTotal: t => `Tổng ${t} sản phẩm` }}
        style={{ borderRadius: 16, overflow: 'hidden' }}
      />

      <Modal open={modalOpen} title={editingProduct ? '✏️ Chỉnh sửa sản phẩm' : '➕ Thêm sản phẩm mới'}
        onCancel={() => setModalOpen(false)} footer={null} width={640}>
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="name" label="Tên sản phẩm" rules={[{ required: true }]}>
              <Input placeholder="Nike Air Max 90..." />
            </Form.Item>
            <Form.Item name="brand" label="Thương hiệu" rules={[{ required: true }]}>
              <Select options={[{ value: 'Nike', label: 'Nike' }, { value: 'Adidas', label: 'Adidas' }]} placeholder="Chọn hãng" />
            </Form.Item>
            <Form.Item name="price" label="Giá gốc ($)" rules={[{ required: true }]}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="salePrice" label="Giá khuyến mãi ($)">
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="category" label="Danh mục" rules={[{ required: true }]}>
              <Select options={[{ value: 'Running', label: 'Running' }, { value: 'Basketball', label: 'Basketball' }, { value: 'Casual', label: 'Casual' }, { value: 'Training', label: 'Training' }]} placeholder="Chọn danh mục" />
            </Form.Item>
            <Form.Item name="stock" label="Số lượng tồn kho">
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </div>
          <Form.Item name="description" label="Mô tả">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="images" label="Link ảnh (nhiều ảnh cách nhau bằng dấu phẩy)">
            <Input.TextArea rows={2} placeholder="https://..., https://..." />
          </Form.Item>
          <div style={{ display: 'flex', gap: 24 }}>
            <Form.Item name="isNew" valuePropName="checked" label="Sản phẩm mới">
              <Switch />
            </Form.Item>
            <Form.Item name="isBestSeller" valuePropName="checked" label="Bán chạy">
              <Switch />
            </Form.Item>
            <Form.Item name="isPromotion" valuePropName="checked" label="Đang giảm giá">
              <Switch />
            </Form.Item>
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <Button onClick={() => setModalOpen(false)}>Hủy</Button>
            <Button type="primary" htmlType="submit"
              style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none' }}>
              {editingProduct ? 'Cập nhật' : 'Tạo sản phẩm'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// QUẢN LÝ KHUYẾN MÃI
// ─────────────────────────────────────────────────────────────────────────────
const CouponManagement = () => {
  const [coupons, setCoupons] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [scope, setScope] = useState('all');

  const fetchData = async () => {
    setLoading(true);
    const [cr, ur] = await Promise.all([adminGetCouponsApi(), adminGetUsersApi()]);
    if (cr?.EC === 0) setCoupons(cr.DT);
    if (ur?.EC === 0) setUsers(ur.DT);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async (values) => {
    const data = {
      ...values,
      expiryDate: values.expiryDate.toISOString(),
      scope,
      userIds: scope === 'specific' ? values.userIds : undefined
    };
    const res = await adminCreateCouponApi(data);
    if (res?.EC === 0) {
      notification.success({ message: res.EM });
      setModalOpen(false); form.resetFields();
      fetchData();
    } else {
      notification.error({ message: res?.EM || 'Lỗi' });
    }
  };

  const handleToggle = async (id) => {
    const res = await adminToggleCouponApi(id);
    if (res?.EC === 0) { notification.success({ message: res.EM }); fetchData(); }
  };

  const columns = [
    { title: 'Mã', dataIndex: 'code', key: 'code', render: c => <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#4338ca', background: '#eef2ff', padding: '3px 10px', borderRadius: 6 }}>{c}</span> },
    { title: 'Loại', dataIndex: 'type', key: 'type', render: t => <Tag color={t === 'percent' ? 'blue' : 'green'}>{t === 'percent' ? 'Phần trăm' : 'Cố định'}</Tag>, width: 120 },
    { title: 'Giá trị', key: 'val', width: 100, render: (_, r) => r.type === 'percent' ? `${r.value}%` : `$${r.value}` },
    { title: 'Phạm vi', dataIndex: 'userId', key: 'scope', width: 120, render: uid => uid ? <Tag color="purple">Cá nhân</Tag> : <Tag color="cyan">Toàn bộ</Tag> },
    { title: 'Người dùng', dataIndex: 'userId', key: 'user', render: uid => uid ? <span style={{ fontSize: 13 }}>{uid.name || uid.email || 'Người dùng cụ thể'}</span> : <span style={{ color: '#94a3b8' }}>Tất cả</span> },
    { title: 'HSD', dataIndex: 'expiryDate', key: 'exp', render: d => dayjs(d).format('DD/MM/YYYY'), width: 110 },
    { title: 'Đã dùng', key: 'used', width: 100, render: (_, r) => `${r.usedCount}/${r.usageLimit}` },
    { title: 'Trạng thái', key: 'status', width: 110, render: (_, r) => <Switch checked={r.isActive} onChange={() => handleToggle(r._id)} checkedChildren="Bật" unCheckedChildren="Tắt" /> },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', margin: 0 }}>🎟️ Quản Lý Khuyến Mãi</h2>
          <p style={{ color: '#64748b', marginTop: 4 }}>Tạo và quản lý mã giảm giá cho người dùng</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}
          style={{ borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', fontWeight: 700 }}>
          Tạo mã khuyến mãi
        </Button>
      </div>

      <Table dataSource={coupons} columns={columns} rowKey="_id" loading={loading}
        scroll={{ x: 800 }} pagination={{ pageSize: 10 }} style={{ borderRadius: 16, overflow: 'hidden' }} />

      <Modal open={modalOpen} title="🎟️ Tạo mã khuyến mãi mới"
        onCancel={() => { setModalOpen(false); form.resetFields(); setScope('all'); }} footer={null} width={560}>
        <Form form={form} layout="vertical" onFinish={handleCreate} style={{ marginTop: 16 }}>
          <Form.Item name="code" label="Mã khuyến mãi" rules={[{ required: true }]}>
            <Input placeholder="SUMMER25" style={{ textTransform: 'uppercase' }} />
          </Form.Item>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="type" label="Loại giảm giá" rules={[{ required: true }]}>
              <Select options={[{ value: 'percent', label: 'Phần trăm (%)' }, { value: 'fixed', label: 'Cố định ($)' }]} placeholder="Chọn loại" />
            </Form.Item>
            <Form.Item name="value" label="Giá trị giảm" rules={[{ required: true }]}>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="minOrderAmount" label="Đơn tối thiểu ($)">
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="maxDiscount" label="Giảm tối đa ($)">
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="usageLimit" label="Số lần sử dụng">
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="expiryDate" label="Hạn sử dụng" rules={[{ required: true }]}>
              <DatePicker style={{ width: '100%' }} disabledDate={d => d && d < dayjs().startOf('day')} />
            </Form.Item>
          </div>

          <Form.Item label="Phạm vi áp dụng">
            <div style={{ display: 'flex', gap: 12 }}>
              {[{ val: 'all', label: '🌍 Toàn bộ người dùng' }, { val: 'specific', label: '👤 Người dùng cụ thể' }].map(s => (
                <div key={s.val} onClick={() => setScope(s.val)}
                  style={{ flex: 1, padding: '14px 16px', borderRadius: 12, cursor: 'pointer', border: `2px solid ${scope === s.val ? '#6366f1' : '#e2e8f0'}`, background: scope === s.val ? '#eef2ff' : 'white', fontWeight: 600, color: scope === s.val ? '#4338ca' : '#64748b', textAlign: 'center', transition: 'all 0.2s' }}>
                  {s.label}
                </div>
              ))}
            </div>
          </Form.Item>

          {scope === 'specific' && (
            <Form.Item name="userIds" label="Chọn người dùng" rules={[{ required: true, message: 'Chọn ít nhất 1 người dùng' }]}>
              <Select mode="multiple" placeholder="Tìm và chọn người dùng..."
                options={users.map(u => ({ value: u._id, label: `${u.name || 'No name'} — ${u.email}` }))}
                filterOption={(input, opt) => opt.label.toLowerCase().includes(input.toLowerCase())}
                style={{ width: '100%' }} />
            </Form.Item>
          )}

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
            <Button onClick={() => { setModalOpen(false); form.resetFields(); setScope('all'); }}>Hủy</Button>
            <Button type="primary" htmlType="submit"
              style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none' }}>
              Tạo mã khuyến mãi
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// QUẢN LÝ ĐƠN HÀNG (with cancel approval workflow)
// ─────────────────────────────────────────────────────────────────────────────
const OrderManagement = ({ defaultFilter }) => {
  const [orders, setOrders]           = useState([]);
  const [total, setTotal]             = useState(0);
  const [page, setPage]               = useState(1);
  const [statusFilter, setStatusFilter] = useState(defaultFilter ?? undefined);
  const [loading, setLoading]         = useState(false);
  const [detailOrder, setDetailOrder] = useState(null);
  const [updatingId, setUpdatingId]   = useState(null);

  // Reject cancel modal
  const [rejectModal, setRejectModal] = useState({ open: false, orderId: null });
  const [rejectReason, setRejectReason] = useState('');
  const [rejectLoading, setRejectLoading] = useState(false);

  useEffect(() => {
    if (defaultFilter !== undefined) {
      setStatusFilter(defaultFilter);
      fetchOrders(1, defaultFilter);
    }
  }, [defaultFilter]);

  const fetchOrders = async (p = page, s = statusFilter) => {
    setLoading(true);
    const params = { page: p, limit: 15 };
    if (s !== undefined && s !== null) params.status = s;
    const res = await adminGetOrdersApi(params);
    if (res?.EC === 0) { setOrders(res.DT.orders); setTotal(res.DT.total); }
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    const res = await adminUpdateOrderStatusApi(orderId, newStatus);
    if (res?.EC === 0) { notification.success({ message: `Đã cập nhật: ${STATUS_CONFIG[newStatus].label}` }); fetchOrders(); }
    else notification.error({ message: res?.EM || 'Không thể cập nhật trạng thái' });
    setUpdatingId(null);
  };

  const handleApproveCancel = async (orderId) => {
    setUpdatingId(orderId);
    const res = await adminApproveCancelApi(orderId);
    if (res?.EC === 0) {
      notification.success({ message: '✅ Đã duyệt hủy đơn hàng. Thông báo đã gửi đến khách hàng.' });
      fetchOrders();
    } else {
      notification.error({ message: res?.EM || 'Không thể duyệt hủy' });
    }
    setUpdatingId(null);
  };

  const openRejectModal = (orderId) => {
    setRejectReason('');
    setRejectModal({ open: true, orderId });
  };

  const handleRejectCancel = async () => {
    if (!rejectReason.trim()) return notification.warning({ message: 'Vui lòng nhập lý do từ chối hủy đơn' });
    setRejectLoading(true);
    const res = await adminRejectCancelApi(rejectModal.orderId, rejectReason.trim());
    if (res?.EC === 0) {
      notification.success({ message: '❌ Đã từ chối yêu cầu hủy. Thông báo đã gửi đến khách hàng.' });
      setRejectModal({ open: false, orderId: null });
      fetchOrders();
    } else {
      notification.error({ message: res?.EM || 'Không thể từ chối hủy' });
    }
    setRejectLoading(false);
  };

  const columns = [
    { title: 'Mã đơn', dataIndex: '_id', key: '_id', render: id => <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 13 }}>#{id.substring(id.length - 8).toUpperCase()}</span>, width: 120 },
    { title: 'Khách hàng', dataIndex: 'userId', key: 'user', render: u => <div><p style={{ margin: 0, fontWeight: 600 }}>{u?.name || 'N/A'}</p><p style={{ margin: 0, fontSize: 12, color: '#94a3b8' }}>{u?.email}</p></div> },
    { title: 'Ngày đặt', dataIndex: 'createdAt', key: 'date', render: d => dayjs(d).format('DD/MM/YYYY HH:mm'), width: 140 },
    { title: 'Tổng tiền', dataIndex: 'totalAmount', key: 'amount', render: a => <span style={{ fontWeight: 700, color: '#6366f1' }}>${a?.toFixed(2)}</span>, width: 110 },
    {
      title: 'Trạng thái', dataIndex: 'status', key: 'status', width: 140,
      render: (s, r) => (
        <div>
          <Tag color={STATUS_CONFIG[s]?.color}>{STATUS_CONFIG[s]?.label}</Tag>
          {s === 7 && r.cancellationReason && (
            <Tooltip title={`Lý do hủy: ${r.cancellationReason}`}>
              <ExclamationCircleOutlined style={{ color: '#f59e0b', marginLeft: 4, cursor: 'pointer' }} />
            </Tooltip>
          )}
        </div>
      )
    },
    {
      title: 'Thao tác', key: 'action', width: 280,
      render: (_, r) => {
        if (r.status === 7) {
          // Cancel request pending — show Approve / Reject buttons
          return (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Tooltip title={r.cancellationReason ? `Lý do: "${r.cancellationReason}"` : 'Không có lý do'}>
                <Button
                  size="small"
                  icon={<ClockCircleOutlined />}
                  style={{ background: '#fef3c7', border: '1px solid #f59e0b', color: '#92400e', borderRadius: 8, fontSize: 12 }}
                  onClick={() => setDetailOrder(r)}
                >
                  Xem lý do
                </Button>
              </Tooltip>
              <Popconfirm
                title="Duyệt hủy đơn hàng?"
                description="Đơn hàng sẽ bị hủy và thông báo sẽ được gửi đến khách hàng."
                onConfirm={() => handleApproveCancel(r._id)}
                okText="Duyệt hủy" cancelText="Không"
                okButtonProps={{ danger: false, style: { background: '#22c55e', border: 'none' } }}
              >
                <Button
                  size="small"
                  icon={<CheckOutlined />}
                  loading={updatingId === r._id}
                  style={{ background: '#dcfce7', border: '1px solid #22c55e', color: '#166534', borderRadius: 8, fontSize: 12 }}
                >
                  Duyệt hủy
                </Button>
              </Popconfirm>
              <Button
                size="small"
                icon={<CloseOutlined />}
                onClick={() => openRejectModal(r._id)}
                style={{ background: '#fee2e2', border: '1px solid #ef4444', color: '#dc2626', borderRadius: 8, fontSize: 12 }}
              >
                Từ chối
              </Button>
            </div>
          );
        }
        // Normal orders — status dropdown
        return (
          <Select
            value={r.status}
            loading={updatingId === r._id}
            onChange={val => handleStatusUpdate(r._id, val)}
            style={{ width: 175 }}
            options={Object.entries(STATUS_CONFIG)
              .filter(([k]) => ![7, 8].includes(parseInt(k)))
              .map(([k, v]) => ({ value: parseInt(k), label: v.label }))}
          />
        );
      }
    },
    {
      title: 'Chi tiết', key: 'detail', width: 80,
      render: (_, r) => (
        <Button size="small" onClick={() => setDetailOrder(r)} style={{ borderRadius: 8 }}>Xem</Button>
      )
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', margin: 0 }}>🚚 Quản Lý Đơn Hàng</h2>
          <p style={{ color: '#64748b', marginTop: 4 }}>Theo dõi và cập nhật trạng thái đơn hàng của khách</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <Select allowClear placeholder="Lọc theo trạng thái" style={{ width: 200 }}
            value={statusFilter}
            onChange={val => { setStatusFilter(val); setPage(1); fetchOrders(1, val); }}
            options={[
              { value: undefined, label: 'Tất cả' },
              ...Object.entries(STATUS_CONFIG).map(([k, v]) => ({ value: parseInt(k), label: v.label }))
            ]}
          />
          <Button icon={<ReloadOutlined />} onClick={() => fetchOrders()} />
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8,1fr)', gap: 10, marginBottom: 24 }}>
        {Object.entries(STATUS_CONFIG).map(([k, v]) => {
          const count = orders.filter(o => o.status === parseInt(k)).length;
          const isActive = statusFilter === parseInt(k);
          return (
            <div key={k}
              onClick={() => { const sv = parseInt(k); const next = isActive ? undefined : sv; setStatusFilter(next); fetchOrders(1, next); }}
              style={{ padding: '12px 8px', background: 'white', borderRadius: 12, textAlign: 'center', cursor: 'pointer', border: `2px solid ${isActive ? '#6366f1' : '#f1f5f9'}`, transition: 'all 0.2s', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#1e293b' }}>{count}</div>
              <Tag color={v.color} style={{ margin: '4px 0 0', fontSize: 10 }}>{v.label}</Tag>
            </div>
          );
        })}
      </div>

      <Table dataSource={orders} columns={columns} rowKey="_id" loading={loading}
        scroll={{ x: 1100 }}
        pagination={{ current: page, total, pageSize: 15, onChange: p => { setPage(p); fetchOrders(p, statusFilter); } }}
        style={{ borderRadius: 16, overflow: 'hidden' }}
        rowClassName={r => r.status === 7 ? 'cancel-request-row' : ''}
      />

      {/* Order Detail Modal */}
      <Modal open={!!detailOrder} title="📋 Chi tiết đơn hàng" onCancel={() => setDetailOrder(null)} footer={null} width={580}>
        {detailOrder && (
          <div style={{ marginTop: 12 }}>
            <div style={{ padding: '16px 20px', background: '#f8fafc', borderRadius: 12, marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontWeight: 700 }}>Mã đơn:</span>
                <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>#{detailOrder._id.substring(detailOrder._id.length - 8).toUpperCase()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontWeight: 700 }}>Khách hàng:</span>
                <span>{detailOrder.userId?.name} — {detailOrder.userId?.email}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontWeight: 700 }}>Địa chỉ giao:</span>
                <span style={{ textAlign: 'right', maxWidth: '60%' }}>{detailOrder.shippingAddress}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 700 }}>Trạng thái:</span>
                <Tag color={STATUS_CONFIG[detailOrder.status]?.color}>{STATUS_CONFIG[detailOrder.status]?.label}</Tag>
              </div>
            </div>

            {/* Cancel info */}
            {detailOrder.status === 7 && detailOrder.cancellationReason && (
              <div style={{ padding: '14px 18px', background: '#fef3c7', borderRadius: 12, marginBottom: 16, border: '1px solid #fcd34d' }}>
                <p style={{ margin: 0, fontWeight: 700, color: '#92400e', marginBottom: 6 }}>⚠️ Lý do yêu cầu hủy của khách:</p>
                <p style={{ margin: 0, color: '#78350f', fontStyle: 'italic' }}>"{detailOrder.cancellationReason}"</p>
                <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                  <Popconfirm title="Xác nhận duyệt hủy?" onConfirm={() => { handleApproveCancel(detailOrder._id); setDetailOrder(null); }} okText="Duyệt" cancelText="Không" okButtonProps={{ style: { background: '#22c55e', border: 'none' } }}>
                    <Button icon={<CheckOutlined />} style={{ background: '#dcfce7', border: '1px solid #22c55e', color: '#166534', borderRadius: 10, fontWeight: 700 }}>Duyệt hủy</Button>
                  </Popconfirm>
                  <Button icon={<CloseOutlined />} danger onClick={() => { openRejectModal(detailOrder._id); setDetailOrder(null); }}
                    style={{ borderRadius: 10, fontWeight: 700 }}>Từ chối hủy</Button>
                </div>
              </div>
            )}

            {detailOrder.status === 8 && detailOrder.cancellationRejectReason && (
              <div style={{ padding: '14px 18px', background: '#fee2e2', borderRadius: 12, marginBottom: 16, border: '1px solid #fca5a5' }}>
                <p style={{ margin: 0, fontWeight: 700, color: '#dc2626', marginBottom: 6 }}>❌ Lý do từ chối hủy:</p>
                <p style={{ margin: 0, color: '#991b1b', fontStyle: 'italic' }}>"{detailOrder.cancellationRejectReason}"</p>
              </div>
            )}

            <h4 style={{ marginBottom: 12 }}>Sản phẩm đặt:</h4>
            {detailOrder.items?.map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                <img src={item.image} alt={item.name} style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover', background: '#f1f5f9' }} />
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 600 }}>{item.name}</p>
                  <p style={{ margin: 0, color: '#64748b', fontSize: 13 }}>SL: {item.quantity} × ${item.price}</p>
                </div>
                <span style={{ fontWeight: 700, color: '#6366f1' }}>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, padding: '12px 0', borderTop: '2px solid #f1f5f9' }}>
              <span style={{ fontWeight: 700, fontSize: 16 }}>Tổng cộng:</span>
              <span style={{ fontWeight: 800, fontSize: 20, color: '#6366f1' }}>${detailOrder.totalAmount?.toFixed(2)}</span>
            </div>
          </div>
        )}
      </Modal>

      {/* Reject Cancel Modal */}
      <Modal
        open={rejectModal.open}
        title={<span>❌ Từ chối yêu cầu hủy đơn hàng</span>}
        onCancel={() => setRejectModal({ open: false, orderId: null })}
        footer={null}
        width={480}
      >
        <div style={{ marginTop: 16 }}>
          <p style={{ color: '#64748b', marginBottom: 16 }}>
            Vui lòng nhập lý do từ chối yêu cầu hủy đơn hàng. Lý do này sẽ được gửi đến khách hàng.
          </p>
          <Input.TextArea
            rows={4}
            placeholder="Ví dụ: Đơn hàng đang trong quá trình vận chuyển, không thể hủy lúc này..."
            value={rejectReason}
            onChange={e => setRejectReason(e.target.value)}
            style={{ borderRadius: 12, marginBottom: 20, fontSize: 14 }}
          />
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <Button onClick={() => setRejectModal({ open: false, orderId: null })}>Hủy bỏ</Button>
            <Button
              danger type="primary"
              loading={rejectLoading}
              onClick={handleRejectCancel}
              icon={<CloseOutlined />}
              style={{ borderRadius: 10, fontWeight: 700 }}
            >
              Xác nhận từ chối hủy
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────
const fmt = (n) => `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const PERIOD_MONTHS = ['T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12'];

const formatPeriodLabel = (id, period) => {
  if (!id) return '';
  if (period === 'day')   return `${id.day}/${id.month}`;
  if (period === 'week')  return `Tuần ${id.week}/${id.year}`;
  if (period === 'month') return `${PERIOD_MONTHS[(id.month || 1) - 1]}/${id.year}`;
  return `${id.year}`;
};

const CASHFLOW_COLORS = {
  received:   '#22c55e',
  delivering: '#6366f1',
  processing: '#f59e0b',
  cancelled:  '#ef4444',
};

const KPI_CARD = ({ icon, label, value, sub, color, bg }) => (
  <div style={{
    background: 'white', borderRadius: 20, padding: '22px 24px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9',
    display: 'flex', alignItems: 'center', gap: 18, flex: 1, minWidth: 180
  }}>
    <div style={{
      width: 52, height: 52, borderRadius: 14,
      background: bg || '#eef2ff',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 24, flexShrink: 0
    }}>{icon}</div>
    <div>
      <p style={{ margin: 0, fontSize: 12, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</p>
      <p style={{ margin: '4px 0 2px', fontSize: 22, fontWeight: 800, color: color || '#1e293b' }}>{value}</p>
      {sub && <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>{sub}</p>}
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// STATS DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
const StatsDashboard = () => {
  const [revPeriod,   setRevPeriod]   = useState('month');
  const [custPeriod,  setCustPeriod]  = useState('month');
  const [dateRange,   setDateRange]   = useState([null, null]);
  const [cfDateRange, setCfDateRange] = useState([null, null]);

  const [revData,     setRevData]     = useState(null);
  const [cfData,      setCfData]      = useState(null);
  const [custData,    setCustData]    = useState(null);
  const [topData,     setTopData]     = useState(null);

  const [revLoading,  setRevLoading]  = useState(false);
  const [cfLoading,   setCfLoading]   = useState(false);
  const [custLoading, setCustLoading] = useState(false);
  const [topLoading,  setTopLoading]  = useState(false);

  const [statusTab,   setStatusTab]   = useState(null);
  const [cfTab,       setCfTab]       = useState('delivered');

  const loadRevenue = useCallback(async (period = revPeriod, range = dateRange) => {
    setRevLoading(true);
    const params = { period };
    if (range[0] && range[1]) {
      params.startDate = range[0].format('YYYY-MM-DD');
      params.endDate   = range[1].format('YYYY-MM-DD');
    }
    const res = await adminGetRevenueStatsApi(params);
    if (res?.EC === 0) setRevData(res.DT);
    setRevLoading(false);
  }, []);

  const loadCashflow = useCallback(async (range = cfDateRange) => {
    setCfLoading(true);
    const params = {};
    if (range[0] && range[1]) {
      params.startDate = range[0].format('YYYY-MM-DD');
      params.endDate   = range[1].format('YYYY-MM-DD');
    }
    const res = await adminGetCashflowApi(params);
    if (res?.EC === 0) setCfData(res.DT);
    setCfLoading(false);
  }, []);

  const loadCustomers = useCallback(async (period = custPeriod) => {
    setCustLoading(true);
    const res = await adminGetNewCustomersApi({ period });
    if (res?.EC === 0) setCustData(res.DT);
    setCustLoading(false);
  }, []);

  const loadTopProducts = useCallback(async () => {
    setTopLoading(true);
    const res = await adminGetTopProductsApi({ limit: 10 });
    if (res?.EC === 0) setTopData(res.DT);
    setTopLoading(false);
  }, []);

  useEffect(() => {
    loadRevenue();
    loadCashflow();
    loadCustomers();
    loadTopProducts();
  }, []);

  // ── Revenue chart data ──
  const revenueChartData = (revData?.revenueByPeriod || []).map(d => ({
    label: formatPeriodLabel(d._id, revData?.period),
    revenue: parseFloat((d.revenue || 0).toFixed(2)),
    orders: d.orderCount,
    avg: parseFloat((d.avgOrderValue || 0).toFixed(2)),
  }));

  // ── Orders by status table ──
  const statusTableData = (revData?.ordersByStatus || []).map(s => ({
    key: s._id,
    status: s._id,
    count: s.count,
    amount: s.totalAmount,
  }));

  // ── Cashflow pie ──
  const cfSummary = cfData?.summary || {};
  const cashflowPie = [
    { name: 'Đã nhận (Ví)', value: cfSummary.received?.amount || 0, color: CASHFLOW_COLORS.received },
    { name: 'Đang giao', value: cfSummary.delivering?.amount || 0, color: CASHFLOW_COLORS.delivering },
    { name: 'Đang xử lý', value: cfSummary.processing?.amount || 0, color: CASHFLOW_COLORS.processing },
    { name: 'Đã hủy', value: cfSummary.cancelled?.amount || 0, color: CASHFLOW_COLORS.cancelled },
  ].filter(x => x.value > 0);

  // ── Customer chart data ──
  const custChartData = (custData?.customersByPeriod || []).map(d => ({
    label: formatPeriodLabel(d._id, custData?.period),
    customers: d.count,
  }));

  // ── Top products chart ──
  const topChartData = (topData?.topProducts || []).map((p, i) => ({
    name: (p.product?.name || p.name || 'N/A').substring(0, 22),
    sold: p.totalSold,
    revenue: parseFloat((p.totalRevenue || 0).toFixed(2)),
    rank: i + 1,
    image: p.product?.images?.[0] || p.image,
  }));

  const statusTableColumns = [
    {
      title: 'Trạng thái', dataIndex: 'status', key: 'status',
      render: s => <Tag color={STATUS_CONFIG[s]?.color}>{STATUS_CONFIG[s]?.label || `#${s}`}</Tag>
    },
    { title: 'Số đơn', dataIndex: 'count', key: 'count', render: v => <strong>{v}</strong> },
    { title: 'Tổng tiền', dataIndex: 'amount', key: 'amount', render: v => <span style={{ color: '#6366f1', fontWeight: 700 }}>{fmt(v)}</span> },
  ];

  const cfOrderColumns = [
    { title: 'Mã đơn', dataIndex: '_id', key: '_id', render: id => <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>#{id.slice(-8).toUpperCase()}</span> },
    { title: 'Khách hàng', dataIndex: 'userId', key: 'user', render: u => <div><p style={{ margin: 0, fontWeight: 600 }}>{u?.name}</p><p style={{ margin: 0, fontSize: 11, color: '#94a3b8' }}>{u?.email}</p></div> },
    { title: 'Ngày', dataIndex: 'createdAt', key: 'date', render: d => dayjs(d).format('DD/MM/YY HH:mm'), width: 120 },
    { title: 'Tổng tiền', dataIndex: 'totalAmount', key: 'amount', render: v => <span style={{ fontWeight: 700, color: '#6366f1' }}>{fmt(v)}</span> },
  ];

  const topProductColumns = [
    { title: '#', key: 'rank', width: 42, render: (_, __, i) => <span style={{ fontWeight: 800, color: i === 0 ? '#f59e0b' : i === 1 ? '#94a3b8' : i === 2 ? '#b45309' : '#64748b' }}>{i + 1}</span> },
    {
      title: 'Sản phẩm', key: 'product',
      render: (_, r) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src={r.image || r.product?.images?.[0]} alt="" style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'cover', background: '#f1f5f9' }} />
          <div>
            <p style={{ margin: 0, fontWeight: 600, fontSize: 13 }}>{r.product?.name || r.name}</p>
            <p style={{ margin: 0, fontSize: 11, color: '#94a3b8' }}>{r.product?.brand} · {r.product?.category}</p>
          </div>
        </div>
      )
    },
    { title: 'Đã bán', dataIndex: 'totalSold', key: 'sold', render: v => <Tag color="blue">{v} sp</Tag>, width: 80 },
    { title: 'Doanh thu', dataIndex: 'totalRevenue', key: 'rev', render: v => <span style={{ fontWeight: 700, color: '#22c55e' }}>{fmt(v)}</span>, width: 110 },
    { title: 'Số đơn', dataIndex: 'orderCount', key: 'orders', width: 80 },
    { title: 'Giá TB', dataIndex: 'avgPrice', key: 'avg', render: v => `$${Number(v || 0).toFixed(2)}`, width: 90 },
  ];

  return (
    <div>
      {/* Title */}
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: '#1e293b', margin: 0 }}>📊 Thống kê & Phân tích</h2>
        <p style={{ color: '#64748b', marginTop: 4 }}>Doanh thu, dòng tiền, khách hàng, sản phẩm bán chạy</p>
      </div>

      {/* ── KPI CARDS ── */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 28 }}>
        <KPI_CARD icon="💰" label="Doanh thu hôm nay" value={fmt(revData?.summary?.todayRevenue)} sub={`${revData?.summary?.todayOrders || 0} đơn`} color="#6366f1" bg="#eef2ff" />
        <KPI_CARD icon="📅" label="Doanh thu tháng này" value={fmt(revData?.summary?.monthRevenue)} sub={`${revData?.summary?.monthOrders || 0} đơn`} color="#0ea5e9" bg="#f0f9ff" />
        <KPI_CARD icon="✅" label="Đã nhận vào ví" value={fmt(cfData?.summary?.received?.amount)} sub={`${cfData?.summary?.received?.count || 0} đơn đã giao`} color="#22c55e" bg="#f0fdf4" />
        <KPI_CARD icon="🚚" label="Đang giao (chờ thu)" value={fmt(cfData?.summary?.delivering?.amount)} sub={`${cfData?.summary?.delivering?.count || 0} đơn`} color="#f59e0b" bg="#fffbeb" />
        <KPI_CARD icon="👥" label="Tổng khách hàng" value={custData?.summary?.totalCustomers?.toLocaleString() || '—'} sub={`+${custData?.summary?.newMonth || 0} tháng này`} color="#8b5cf6" bg="#f5f3ff" />
      </div>

      {/* ── REVENUE CHART ── */}
      <div style={{ background: 'white', borderRadius: 20, padding: 28, marginBottom: 24, boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h3 style={{ fontSize: 17, fontWeight: 800, color: '#1e293b', margin: 0 }}>📈 Doanh Thu Theo Thời Gian</h3>
            <p style={{ color: '#64748b', fontSize: 13, margin: '4px 0 0' }}>Tổng doanh thu (không gồm đơn hủy)</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <DatePicker.RangePicker
              value={dateRange}
              onChange={r => { setDateRange(r || [null, null]); loadRevenue(revPeriod, r || [null, null]); }}
              style={{ borderRadius: 10 }}
              allowClear
            />
            {['day', 'week', 'month', 'year'].map(p => (
              <button key={p} onClick={() => { setRevPeriod(p); loadRevenue(p, dateRange); }}
                style={{
                  padding: '7px 16px', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 13,
                  background: revPeriod === p ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : '#f1f5f9',
                  color: revPeriod === p ? 'white' : '#475569',
                  transition: 'all 0.2s'
                }}>
                {p === 'day' ? 'Ngày' : p === 'week' ? 'Tuần' : p === 'month' ? 'Tháng' : 'Năm'}
              </button>
            ))}
            <Button icon={<ReloadOutlined />} onClick={() => loadRevenue()} size="small" style={{ borderRadius: 8 }} />
          </div>
        </div>
        {revLoading ? <div style={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Spin size="large" /></div> : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={revenueChartData} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <RTooltip formatter={(v, name) => [name === 'revenue' ? fmt(v) : v, name === 'revenue' ? 'Doanh thu' : 'Đơn hàng']} labelStyle={{ fontWeight: 700 }} />
              <Legend formatter={v => v === 'revenue' ? 'Doanh thu' : 'Số đơn'} />
              <Bar dataKey="revenue" fill="url(#revGrad)" radius={[6,6,0,0]} />
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#a78bfa" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ── ORDERS BY STATUS TABLE ── */}
      <div style={{ background: 'white', borderRadius: 20, padding: 28, marginBottom: 24, boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
        <h3 style={{ fontSize: 17, fontWeight: 800, color: '#1e293b', marginBottom: 6 }}>📋 Đơn Hàng Theo Trạng Thái</h3>
        <p style={{ color: '#64748b', fontSize: 13, marginBottom: 16 }}>Tổng số đơn & doanh thu theo từng trạng thái trong khoảng thời gian đã chọn</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
          {statusTableData.map(row => (
            <div key={row.status} onClick={() => setStatusTab(statusTab === row.status ? null : row.status)}
              style={{
                padding: '10px 16px', borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s',
                border: `2px solid ${statusTab === row.status ? '#6366f1' : '#e2e8f0'}`,
                background: statusTab === row.status ? '#eef2ff' : '#f8fafc',
                textAlign: 'center', minWidth: 100
              }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#1e293b' }}>{row.count}</div>
              <Tag color={STATUS_CONFIG[row.status]?.color} style={{ marginTop: 4, fontSize: 11 }}>{STATUS_CONFIG[row.status]?.label}</Tag>
              <div style={{ fontSize: 12, color: '#6366f1', fontWeight: 700, marginTop: 4 }}>{fmt(row.amount)}</div>
            </div>
          ))}
        </div>
        <Table
          dataSource={statusTab ? statusTableData.filter(r => r.status === statusTab) : statusTableData}
          columns={statusTableColumns} rowKey="status" pagination={false}
          style={{ borderRadius: 12, overflow: 'hidden' }}
          size="small"
        />
      </div>

      {/* ── CASHFLOW ── */}
      <div style={{ background: 'white', borderRadius: 20, padding: 28, marginBottom: 24, boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h3 style={{ fontSize: 17, fontWeight: 800, color: '#1e293b', margin: 0 }}>💸 Quản Lý Dòng Tiền</h3>
            <p style={{ color: '#64748b', fontSize: 13, margin: '4px 0 0' }}>Đơn đang giao → chờ thu | Đơn đã giao → tiền vào ví</p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <DatePicker.RangePicker
              value={cfDateRange}
              onChange={r => { setCfDateRange(r || [null, null]); loadCashflow(r || [null, null]); }}
              style={{ borderRadius: 10 }}
              allowClear
              placeholder={['Từ ngày', 'Đến ngày']}
            />
            <Button icon={<ReloadOutlined />} onClick={() => loadCashflow()} size="small" style={{ borderRadius: 8 }} />
          </div>
        </div>

        {cfLoading ? <div style={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Spin size="large" /></div> : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 24, alignItems: 'center' }}>
            {/* Pie Chart */}
            <div>
              {cashflowPie.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={cashflowPie} cx="50%" cy="50%" innerRadius={55} outerRadius={90}
                      dataKey="value" paddingAngle={3} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {cashflowPie.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <RTooltip formatter={v => fmt(v)} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <Empty description="Không có dữ liệu" />}
            </div>
            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                { key: 'received',   icon: '✅', label: 'Đã nhận (Ví)', color: '#22c55e', bg: '#f0fdf4' },
                { key: 'delivering', icon: '🚚', label: 'Đang giao',    color: '#6366f1', bg: '#eef2ff' },
                { key: 'processing', icon: '⏳', label: 'Đang xử lý',  color: '#f59e0b', bg: '#fffbeb' },
                { key: 'cancelled',  icon: '❌', label: 'Đã hủy',      color: '#ef4444', bg: '#fef2f2' },
              ].map(item => (
                <div key={item.key} style={{ padding: '16px 18px', background: item.bg, borderRadius: 14, border: `1.5px solid ${item.color}20` }}>
                  <div style={{ fontSize: 20 }}>{item.icon}</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: item.color, marginTop: 4 }}>
                    {fmt(cfSummary[item.key]?.amount)}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>{item.label}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{cfSummary[item.key]?.count || 0} đơn</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Cashflow order tabs */}
        <div style={{ marginTop: 24 }}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
            {[{ k: 'delivered', label: `✅ Đã giao (${cfData?.deliveredOrders?.length || 0})` }, { k: 'delivering', label: `🚚 Đang giao (${cfData?.deliveringOrders?.length || 0})` }].map(t => (
              <button key={t.k} onClick={() => setCfTab(t.k)}
                style={{
                  padding: '8px 18px', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 13,
                  background: cfTab === t.k ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : '#f1f5f9',
                  color: cfTab === t.k ? 'white' : '#475569', transition: 'all 0.2s'
                }}>{t.label}</button>
            ))}
          </div>
          <Table
            dataSource={cfTab === 'delivered' ? cfData?.deliveredOrders : cfData?.deliveringOrders}
            columns={cfOrderColumns} rowKey="_id" size="small"
            pagination={{ pageSize: 8, showSizeChanger: false }}
            style={{ borderRadius: 12, overflow: 'hidden' }}
            loading={cfLoading}
          />
        </div>
      </div>

      {/* ── CUSTOMERS & TOP PRODUCTS (side by side) ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
        {/* Customer Chart */}
        <div style={{ background: 'white', borderRadius: 20, padding: 28, boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: 17, fontWeight: 800, color: '#1e293b', margin: 0 }}>👥 Khách Hàng Mới</h3>
              <p style={{ color: '#64748b', fontSize: 13, margin: '4px 0 0' }}>Tổng: <strong>{custData?.summary?.totalCustomers?.toLocaleString()}</strong> khách</p>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {['day', 'month', 'year'].map(p => (
                <button key={p} onClick={() => { setCustPeriod(p); loadCustomers(p); }}
                  style={{
                    padding: '5px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 12,
                    background: custPeriod === p ? '#6366f1' : '#f1f5f9',
                    color: custPeriod === p ? 'white' : '#475569'
                  }}>
                  {p === 'day' ? 'Ngày' : p === 'month' ? 'Tháng' : 'Năm'}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
            {[{ label: 'Hôm nay', v: custData?.summary?.newToday }, { label: 'Tháng này', v: custData?.summary?.newMonth }].map(x => (
              <div key={x.label} style={{ flex: 1, padding: '10px 14px', background: '#f8fafc', borderRadius: 12, textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#8b5cf6' }}>+{x.v || 0}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>{x.label}</div>
              </div>
            ))}
          </div>
          {custLoading ? <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Spin /></div> : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={custChartData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                <defs>
                  <linearGradient id="custGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
                <RTooltip formatter={v => [v, 'Khách mới']} />
                <Area type="monotone" dataKey="customers" stroke="#8b5cf6" strokeWidth={2.5} fill="url(#custGrad)" dot={{ r: 4, fill: '#8b5cf6' }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Top 5 preview in pie */}
        <div style={{ background: 'white', borderRadius: 20, padding: 28, boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontSize: 17, fontWeight: 800, color: '#1e293b', marginBottom: 4 }}>🏆 Top 5 Doanh Thu SP</h3>
          <p style={{ color: '#64748b', fontSize: 13, marginBottom: 14 }}>Top sản phẩm đóng góp doanh thu nhiều nhất</p>
          {topLoading ? <div style={{ height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Spin /></div> : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={topChartData.slice(0, 5).map((p, i) => ({ ...p, fill: ['#6366f1','#8b5cf6','#a78bfa','#22c55e','#0ea5e9'][i] }))}
                  cx="50%" cy="50%" outerRadius={100} dataKey="revenue"
                  label={({ name, percent }) => `${name.substring(0,14)}… ${(percent*100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {topChartData.slice(0,5).map((_, i) => (
                    <Cell key={i} fill={['#6366f1','#8b5cf6','#a78bfa','#22c55e','#0ea5e9'][i]} />
                  ))}
                </Pie>
                <RTooltip formatter={v => fmt(v)} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ── TOP 10 PRODUCTS FULL ── */}
      <div style={{ background: 'white', borderRadius: 20, padding: 28, marginBottom: 24, boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
        <h3 style={{ fontSize: 17, fontWeight: 800, color: '#1e293b', marginBottom: 4 }}>🔥 Top 10 Sản Phẩm Bán Chạy</h3>
        <p style={{ color: '#64748b', fontSize: 13, marginBottom: 20 }}>Xếp hạng theo số lượng bán ra (không gồm đơn hủy)</p>

        {/* Bar chart */}
        {topLoading ? <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Spin size="large" /></div> : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topChartData} layout="vertical" margin={{ left: 10, right: 30, top: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis type="category" dataKey="name" width={160} tick={{ fontSize: 12, fill: '#475569' }} />
              <RTooltip formatter={(v, name) => [name === 'sold' ? `${v} sp` : fmt(v), name === 'sold' ? 'Đã bán' : 'Doanh thu']} />
              <Legend formatter={v => v === 'sold' ? 'Số lượng bán' : 'Doanh thu ($)'} />
              <Bar dataKey="sold" fill="#6366f1" radius={[0,6,6,0]} />
            </BarChart>
          </ResponsiveContainer>
        )}

        {/* Table */}
        <div style={{ marginTop: 20 }}>
          <Table
            dataSource={topData?.topProducts || []}
            columns={topProductColumns} rowKey="_id" loading={topLoading}
            pagination={false} size="small"
            style={{ borderRadius: 12, overflow: 'hidden' }}
          />
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN ADMIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
const MENU_ITEMS = [
  { key: 'stats',    label: 'Thống kê & Phân tích', icon: <BarChartOutlined />, component: StatsDashboard },
  { key: 'products', label: 'Quản lý sản phẩm',     icon: <ShoppingOutlined />, component: ProductManagement },
  { key: 'coupons',  label: 'Quản lý khuyến mãi',   icon: <GiftOutlined />,      component: CouponManagement },
  { key: 'orders',   label: 'Quản lý đơn hàng',     icon: <ShoppingCartOutlined />, component: OrderManagement },
  { key: 'chat',     label: 'Hỗ trợ khách hàng',    icon: <TeamOutlined />,      action: 'navigate_chat' },
];

const AdminPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const [activeMenu, setActiveMenu]         = useState('stats');
  const [orderDefaultFilter, setOrderDefaultFilter] = useState(undefined);

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    if (user?.role?.toLowerCase() !== 'admin') {
      navigate('/');
      notification.error({ message: 'Bạn không có quyền truy cập trang Admin' });
    }
  }, [isAuthenticated, user]);

  if (!isAuthenticated || user?.role?.toLowerCase() !== 'admin') return null;

  const handleCancelRequestClick = () => {
    setActiveMenu('orders');
    setOrderDefaultFilter(7);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f1f5f9' }}>
      {/* Sidebar */}
      <div style={{
        width: 260, background: 'linear-gradient(180deg,#1e1b4b 0%,#312e81 60%,#4338ca 100%)',
        flexShrink: 0, display: 'flex', flexDirection: 'column',
        boxShadow: '4px 0 20px rgba(0,0,0,0.15)'
      }}>
        {/* Logo */}
        <div style={{ padding: '28px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <div style={{ width: 40, height: 40, background: 'rgba(255,255,255,0.15)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>👟</div>
            <div>
              <h2 style={{ color: 'white', fontWeight: 800, fontSize: 16, margin: 0, letterSpacing: '-0.3px' }}>ShoeShop</h2>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, margin: 0, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Admin Panel</p>
            </div>
          </div>
          <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.1)', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#a78bfa,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'white', flexShrink: 0 }}>
              {(user.name || user.email || 'A').charAt(0).toUpperCase()}
            </div>
            <div>
              <p style={{ color: 'white', fontWeight: 700, margin: 0, fontSize: 13 }}>{user.name || 'Admin'}</p>
              <p style={{ color: 'rgba(255,255,255,0.5)', margin: 0, fontSize: 11 }}>{user.email}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ padding: '20px 16px', flex: 1 }}>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', margin: '0 8px 12px' }}>Danh mục</p>
          {MENU_ITEMS.map(item => (
            <div key={item.key} onClick={() => {
              if (item.action === 'navigate_chat') {
                navigate('/admin/chat');
              } else {
                setActiveMenu(item.key);
                if (item.key !== 'orders') setOrderDefaultFilter(undefined);
              }
            }}
              style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '13px 16px',
                borderRadius: 12, marginBottom: 6, cursor: 'pointer', transition: 'all 0.2s',
                background: activeMenu === item.key ? 'rgba(255,255,255,0.15)' : 'transparent',
                borderLeft: activeMenu === item.key ? '3px solid #a78bfa' : '3px solid transparent',
                color: activeMenu === item.key ? 'white' : 'rgba(255,255,255,0.6)',
                fontWeight: activeMenu === item.key ? 700 : 500
              }}
              onMouseEnter={e => { if (activeMenu !== item.key) e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; }}
              onMouseLeave={e => { if (activeMenu !== item.key) e.currentTarget.style.background = 'transparent'; }}
            >
              <span style={{ fontSize: 17 }}>{item.icon}</span>
              <span style={{ fontSize: 14 }}>{item.label}</span>
              {activeMenu === item.key && <div style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: '#a78bfa' }} />}
            </div>
          ))}
        </nav>

        {/* Back button */}
        <div style={{ padding: '16px 16px 24px' }}>
          <Button block onClick={() => navigate('/')}
            style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', borderRadius: 12, height: 42, fontWeight: 600 }}>
            ← Về trang chủ
          </Button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {/* Top bar */}
        <div style={{ background: 'white', padding: '18px 32px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 0 #e2e8f0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <DashboardOutlined style={{ color: '#6366f1', fontSize: 20 }} />
            <span style={{ fontWeight: 700, fontSize: 16, color: '#1e293b' }}>
              {MENU_ITEMS.find(m => m.key === activeMenu)?.label}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {/* Admin status badge */}
            <div style={{ padding: '6px 16px', background: '#dcfce7', borderRadius: 20, fontSize: 13, fontWeight: 700, color: '#166534' }}>
              <span style={{ width: 8, height: 8, background: '#22c55e', borderRadius: '50%', display: 'inline-block', marginRight: 6 }} />
              Admin
            </div>
            {/* Notification Bell */}
            <AdminNotificationBell onCancelRequestClick={handleCancelRequestClick} />
          </div>
        </div>

        {/* Page content */}
        <div style={{ padding: '32px 32px' }}>
          <style>{`
            @keyframes slideDown {
              from { opacity: 0; transform: translateY(-8px); }
              to   { opacity: 1; transform: translateY(0); }
            }
            .cancel-request-row td { background: #fffbeb !important; }
            .cancel-request-row:hover td { background: #fef3c7 !important; }
          `}</style>

          {activeMenu === 'stats'    && <StatsDashboard />}
          {activeMenu === 'products' && <ProductManagement />}
          {activeMenu === 'coupons'  && <CouponManagement  />}
          {activeMenu === 'orders'   && <OrderManagement defaultFilter={orderDefaultFilter} />}
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
