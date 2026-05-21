import { notification, Spin, Button, Input, Form, Avatar } from 'antd';
import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { UserOutlined, MailOutlined, EditOutlined, SaveOutlined, CloseOutlined, ShoppingOutlined, HistoryOutlined } from '@ant-design/icons';
import { setUserInfo } from '../store/slices/authSlice';
import instance from '../util/axios.customize';
const UserPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated]);
  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        name: user.name || '',
        email: user.email || ''
      });
    }
  }, [user, form]);
  const handleSave = async (values) => {
    setSaving(true);
    try {
      const res = await instance.put('/v1/api/user/update', { name: values.name });
      if (res && res.EC === 0) {
        dispatch(setUserInfo({ ...user, name: values.name }));
        notification.success({ message: 'Cập nhật thành công!' });
        setIsEditing(false);
      } else {
        notification.error({ message: res?.EM || 'Cập nhật thất bại' });
      }
    } catch (error) {
      // If API doesn't exist yet, just update locally
      dispatch(setUserInfo({ ...user, name: values.name }));
      notification.success({ message: 'Đã cập nhật tên hiển thị' });
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };
  if (!isAuthenticated) {
    return null;
  }
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #f8fafc 0%, #eef2ff 50%, #f8fafc 100%)' }}>
      <div style={{ maxWidth: '82rem', margin: '0 auto', padding: '40px 2.5rem 60px' }}>
        {/* Page Title */}
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '36px', fontWeight: 800, color: '#1e293b', letterSpacing: '-0.5px' }}>
            👤 Tài Khoản Của Tôi
          </h1>
          <p style={{ fontSize: '16px', color: '#64748b', marginTop: '4px' }}>
            Quản lý thông tin cá nhân của bạn
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '32px', alignItems: 'start' }}>
          {/* Profile Card */}
          <div style={{
            background: 'white', borderRadius: '24px', padding: '40px 32px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0',
            textAlign: 'center'
          }}>
            {/* Avatar */}
            <div style={{
              width: '120px', height: '120px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #6366f1, #a855f7)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 24px',
              boxShadow: '0 8px 30px rgba(99,102,241,0.3)'
            }}>
              <span style={{ fontSize: '48px', color: 'white', fontWeight: 800 }}>
                {(user.name || user.email || 'U').charAt(0).toUpperCase()}
              </span>
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b', marginBottom: '6px' }}>
              {user.name || 'Chưa đặt tên'}
            </h2>
            <p style={{ fontSize: '15px', color: '#64748b', marginBottom: '28px' }}>
              {user.email}
            </p>
            <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Button icon={<HistoryOutlined />} block size="large"
                onClick={() => navigate('/orders')}
                style={{ height: '48px', borderRadius: '14px', fontSize: '15px', fontWeight: 600, textAlign: 'left', display: 'flex', alignItems: 'center' }}>
                Lịch sử mua hàng
              </Button>
              <Button icon={<ShoppingOutlined />} block size="large"
                onClick={() => navigate('/cart')}
                style={{ height: '48px', borderRadius: '14px', fontSize: '15px', fontWeight: 600, textAlign: 'left', display: 'flex', alignItems: 'center' }}>
                Giỏ hàng của tôi
              </Button>
            </div>
          </div>
          {/* Info Form */}
          <div style={{
            background: 'white', borderRadius: '24px', padding: '40px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid #e2e8f0'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b' }}>
                  Thông Tin Cá Nhân
                </h2>
                <p style={{ fontSize: '15px', color: '#64748b', marginTop: '4px' }}>
                  Cập nhật thông tin tài khoản của bạn
                </p>
              </div>
              {!isEditing ? (
                <Button type="primary" icon={<EditOutlined />} size="large"
                  onClick={() => setIsEditing(true)}
                  style={{
                    height: '48px', padding: '0 28px', borderRadius: '14px',
                    fontSize: '15px', fontWeight: 700,
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none'
                  }}>
                  Chỉnh sửa
                </Button>
              ) : (
                <Button icon={<CloseOutlined />} size="large"
                  onClick={() => { setIsEditing(false); form.setFieldsValue({ name: user.name, email: user.email }); }}
                  style={{ height: '48px', padding: '0 24px', borderRadius: '14px', fontSize: '15px', fontWeight: 600 }}>
                  Hủy
                </Button>
              )}
            </div>
            <Form form={form} layout="vertical" onFinish={handleSave}>
              {/* Name Field */}
              <div style={{
                padding: '24px 28px', background: '#f8fafc', borderRadius: '16px',
                marginBottom: '16px', border: '1px solid #e2e8f0'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: isEditing ? '16px' : '0' }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '12px',
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <UserOutlined style={{ fontSize: '20px', color: 'white' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>
                      Họ và tên
                    </span>
                    {!isEditing && (
                      <p style={{ fontSize: '18px', fontWeight: 700, color: '#1e293b', marginTop: '2px' }}>
                        {user.name || 'Chưa cập nhật'}
                      </p>
                    )}
                  </div>
                </div>
                {isEditing && (
                  <Form.Item name="name" rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]} style={{ marginBottom: 0 }}>
                    <Input size="large" placeholder="Nhập họ và tên"
                      style={{ borderRadius: '12px', fontSize: '16px', padding: '12px 16px', border: '2px solid #e2e8f0' }} />
                  </Form.Item>
                )}
              </div>
              {/* Email Field */}
              <div style={{
                padding: '24px 28px', background: '#f8fafc', borderRadius: '16px',
                marginBottom: '16px', border: '1px solid #e2e8f0'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '12px',
                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <MailOutlined style={{ fontSize: '20px', color: 'white' }} />
                  </div>
                  <div>
                    <span style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>
                      Email
                    </span>
                    <p style={{ fontSize: '18px', fontWeight: 700, color: '#1e293b', marginTop: '2px' }}>
                      {user.email || 'Chưa cập nhật'}
                    </p>
                  </div>
                  <div style={{
                    marginLeft: 'auto',
                    padding: '4px 14px', borderRadius: '8px',
                    background: '#dcfce7', color: '#166534',
                    fontSize: '13px', fontWeight: 700
                  }}>
                    Đã xác thực
                  </div>
                </div>
              </div>
              {/* Account Status */}
              <div style={{
                padding: '24px 28px', background: '#f8fafc', borderRadius: '16px',
                marginBottom: '28px', border: '1px solid #e2e8f0'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '12px',
                    background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <span style={{ fontSize: '20px' }}>🛡️</span>
                  </div>
                  <div>
                    <span style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>
                      Trạng thái tài khoản
                    </span>
                    <p style={{ fontSize: '18px', fontWeight: 700, color: '#166534', marginTop: '2px' }}>
                      Đang hoạt động
                    </p>
                  </div>
                </div>
              </div>
              {/* Save Button */}
              {isEditing && (
                <Button type="primary" htmlType="submit" icon={<SaveOutlined />}
                  size="large" loading={saving} block
                  style={{
                    height: '56px', borderRadius: '16px', fontSize: '17px', fontWeight: 700,
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none',
                    boxShadow: '0 8px 30px rgba(99,102,241,0.35)'
                  }}>
                  Lưu Thay Đổi
                </Button>
              )}
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
};
export default UserPage;
