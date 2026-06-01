import React, { useState } from 'react';
import { Button, Col, Divider, Form, Input, Row, notification } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useAuthActions } from '../store/hooks';
import { useDispatch } from 'react-redux';

const LoginPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { login } = useAuthActions();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    const { email, password } = values;
    setLoading(true);

    try {
      const result = await login(email, password);
      
      if (result.success) {
        notification.success({
          message: "Đăng nhập thành công!",
          description: result.user?.role === 'admin' ? 'Chào mừng Admin!' : 'Chào mừng trở lại!'
        });
        if (result.user?.role === 'admin') {
          navigate("/admin");
        } else {
          navigate("/");
        }
      } else {
        notification.error({
          message: "LOGIN USER",
          description: result.message
        })
      }
    } catch (error) {
      notification.error({
        message: "LOGIN USER",
        description: error.message
      })
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "30px" }}>
      <Row justify={"center"} style={{ marginTop: "30px" }}>
        <Col xs={{ span: 24 }} md={{ span: 16 }} lg={{ span: 8 }}>
          <fieldset style={{
            padding: "15px",
            margin: "5px",
            border: "1px solid #ccc",
            borderRadius: "5px"
          }}>
            <legend>Đăng Nhập</legend>
            <Form
              name="basic"
              onFinish={onFinish}
              autoComplete="off"
              layout='vertical'
            >
              <Form.Item
                label="Email"
                name="email"
                rules={[
                  {
                    required: true,
                    message: 'Please input your email!',
                  },
                ]}
              >
                <Input />
              </Form.Item>

              <Form.Item
                label="Password"
                name="password"
                rules={[
                  {
                    required: true,
                    message: 'Please input your password!',
                  },
                ]}
              >
                <Input.Password />
              </Form.Item>

              <Form.Item
              >
                <Button type="primary" htmlType="submit" loading={loading}>
                  Login
                </Button>
              </Form.Item>
            </Form>
            <Link to={"/"}><ArrowLeftOutlined /> Quay lại trang chủ</Link>
            <Divider />
            <div style={{ textAlign: "center" }}>
              Chưa có tài khoản? <Link to={"/register"}>Đăng ký tại đây</Link>
            </div>
          </fieldset>
        </Col>
      </Row>
    </div>
  )
};
export default LoginPage;
