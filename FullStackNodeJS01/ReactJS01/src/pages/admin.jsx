import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  notification, Button, Input, Modal, Form, Select, InputNumber,
  Table, Tag, Popconfirm, DatePicker, Switch
} from 'antd';
import {
  ShoppingOutlined, GiftOutlined, ShoppingCartOutlined,
  PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined,
  DashboardOutlined, ReloadOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import {
  adminGetProductsApi, adminCreateProductApi, adminUpdateProductApi, adminDeleteProductApi,
  adminGetOrdersApi, adminUpdateOrderStatusApi,
  adminGetCouponsApi, adminCreateCouponApi, adminToggleCouponApi,
  adminGetUsersApi
} from '../util/api';

const STATUS_CONFIG = {
  1: { label: 'Đơn mới', color: 'blue' },
  2: { label: 'Đã xác nhận', color: 'geekblue' },
  3: { label: 'Đang chuẩn bị', color: 'gold' },
  4: { label: 'Đang giao', color: 'purple' },
  5: { label: 'Đã giao', color: 'green' },
  6: { label: 'Đã hủy', color: 'red' },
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
      title: 'Ảnh',
      dataIndex: 'images',
      key: 'img',
      width: 120,
      render: imgs => (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'nowrap', overflowX: 'auto', maxWidth: 110 }}>
          {Array.isArray(imgs) && imgs.length > 0 ? (
            imgs.map((url, idx) => (
              <img
                key={idx}
                src={url}
                alt=""
                style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }}
              />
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
        dataSource={products}
        columns={columns}
        rowKey="_id"
        loading={loading}
        scroll={{ x: 900 }}
        pagination={{ current: page, total, pageSize: 10, onChange: p => { setPage(p); fetchProducts(p, search); }, showTotal: t => `Tổng ${t} sản phẩm` }}
        style={{ borderRadius: 16, overflow: 'hidden' }}
      />

      <Modal
        open={modalOpen}
        title={editingProduct ? '✏️ Chỉnh sửa sản phẩm' : '➕ Thêm sản phẩm mới'}
        onCancel={() => setModalOpen(false)} footer={null} width={640}
      >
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

      <Modal open={modalOpen} title="🎟️ Tạo mã khuyến mãi mới" onCancel={() => { setModalOpen(false); form.resetFields(); setScope('all'); }} footer={null} width={560}>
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

          {/* Scope selector */}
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
// QUẢN LÝ ĐƠN HÀNG
// ─────────────────────────────────────────────────────────────────────────────
const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState(null);
  const [loading, setLoading] = useState(false);
  const [detailOrder, setDetailOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async (p = page, s = statusFilter) => {
    setLoading(true);
    const params = { page: p, limit: 15 };
    if (s) params.status = s;
    const res = await adminGetOrdersApi(params);
    if (res?.EC === 0) { setOrders(res.DT.orders); setTotal(res.DT.total); }
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    const res = await adminUpdateOrderStatusApi(orderId, newStatus);
    if (res?.EC === 0) { notification.success({ message: `Đã cập nhật trạng thái: ${STATUS_CONFIG[newStatus].label}` }); fetchOrders(); }
    else notification.error({ message: res?.EM || 'Không thể cập nhật trạng thái' });
    setUpdatingId(null);
  };

  const columns = [
    { title: 'Mã đơn', dataIndex: '_id', key: '_id', render: id => <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 13 }}>#{id.substring(id.length - 8).toUpperCase()}</span>, width: 120 },
    { title: 'Khách hàng', dataIndex: 'userId', key: 'user', render: u => <div><p style={{ margin: 0, fontWeight: 600 }}>{u?.name || 'N/A'}</p><p style={{ margin: 0, fontSize: 12, color: '#94a3b8' }}>{u?.email}</p></div> },
    { title: 'Ngày đặt', dataIndex: 'createdAt', key: 'date', render: d => dayjs(d).format('DD/MM/YYYY HH:mm'), width: 140 },
    { title: 'Tổng tiền', dataIndex: 'totalAmount', key: 'amount', render: a => <span style={{ fontWeight: 700, color: '#6366f1' }}>${a?.toFixed(2)}</span>, width: 110 },
    { title: 'Trạng thái', dataIndex: 'status', key: 'status', width: 130, render: s => <Tag color={STATUS_CONFIG[s]?.color}>{STATUS_CONFIG[s]?.label}</Tag> },
    {
      title: 'Cập nhật trạng thái', key: 'update', width: 200, render: (_, r) => (
        <Select
          value={r.status}
          loading={updatingId === r._id}
          onChange={val => handleStatusUpdate(r._id, val)}
          style={{ width: 175 }}
          options={Object.entries(STATUS_CONFIG).map(([k, v]) => ({ value: parseInt(k), label: v.label }))}
        />
      )
    },
    {
      title: 'Chi tiết', key: 'detail', width: 90, render: (_, r) => (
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
            options={[{ value: undefined, label: 'Tất cả' }, ...Object.entries(STATUS_CONFIG).map(([k, v]) => ({ value: parseInt(k), label: v.label }))]}
          />
          <Button icon={<ReloadOutlined />} onClick={() => fetchOrders()} />
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 12, marginBottom: 24 }}>
        {Object.entries(STATUS_CONFIG).map(([k, v]) => {
          const count = orders.filter(o => o.status === parseInt(k)).length;
          return (
            <div key={k} onClick={() => { const sv = parseInt(k); setStatusFilter(statusFilter === sv ? null : sv); fetchOrders(1, statusFilter === sv ? null : sv); }}
              style={{ padding: '14px 12px', background: 'white', borderRadius: 14, textAlign: 'center', cursor: 'pointer', border: `2px solid ${statusFilter === parseInt(k) ? '#6366f1' : '#f1f5f9'}`, transition: 'all 0.2s', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#1e293b' }}>{count}</div>
              <Tag color={v.color} style={{ margin: '4px 0 0', fontSize: 11 }}>{v.label}</Tag>
            </div>
          );
        })}
      </div>

      <Table dataSource={orders} columns={columns} rowKey="_id" loading={loading}
        scroll={{ x: 1000 }}
        pagination={{ current: page, total, pageSize: 15, onChange: p => { setPage(p); fetchOrders(p, statusFilter); } }}
        style={{ borderRadius: 16, overflow: 'hidden' }} />

      {/* Order Detail Modal */}
      <Modal open={!!detailOrder} title="📋 Chi tiết đơn hàng" onCancel={() => setDetailOrder(null)} footer={null} width={560}>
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
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN ADMIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
const MENU_ITEMS = [
  { key: 'products', label: 'Quản lý sản phẩm', icon: <ShoppingOutlined />, component: ProductManagement },
  { key: 'coupons', label: 'Quản lý khuyến mãi', icon: <GiftOutlined />, component: CouponManagement },
  { key: 'orders', label: 'Quản lý đơn hàng', icon: <ShoppingCartOutlined />, component: OrderManagement },
];

const AdminPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const [activeMenu, setActiveMenu] = useState('products');

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    if (user?.role?.toLowerCase() !== 'admin') { navigate('/'); notification.error({ message: 'Bạn không có quyền truy cập trang Admin' }); }
  }, [isAuthenticated, user]);

  if (!isAuthenticated || user?.role?.toLowerCase() !== 'admin') return null;

  const ActiveComponent = MENU_ITEMS.find(m => m.key === activeMenu)?.component || null;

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
            <div key={item.key} onClick={() => setActiveMenu(item.key)}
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
        <div style={{ background: 'white', padding: '18px 32px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <DashboardOutlined style={{ color: '#6366f1', fontSize: 20 }} />
            <span style={{ fontWeight: 700, fontSize: 16, color: '#1e293b' }}>
              {MENU_ITEMS.find(m => m.key === activeMenu)?.label}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ padding: '6px 16px', background: '#dcfce7', borderRadius: 20, fontSize: 13, fontWeight: 700, color: '#166534' }}>
              <span style={{ width: 8, height: 8, background: '#22c55e', borderRadius: '50%', display: 'inline-block', marginRight: 6 }} />
              Admin
            </div>
          </div>
        </div>

        {/* Page content */}
        <div style={{ padding: '32px 32px' }}>
          {ActiveComponent && <ActiveComponent />}
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
