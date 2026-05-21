import React, { useState } from 'react';
import { Button, Col, Divider, Form, Input, Row, notification } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useAuthActions } from '../store/hooks';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuthActions();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    const { name, email, password } = values;
    setLoading(true);

    try {
      const result = await register(name, email, password);

      if (result.success) {
        notification.success({
          message: "CREATE USER",
          description: "Success"
        });
        navigate("/login");
      } else {
        notification.error({
          message: "CREATE USER",
          description: result.message
        })
      }
    } catch (error) {
      notification.error({
        message: "CREATE USER",
        description: error.message
      })
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <Row justify={"center"} style={{ marginTop: "30px" }}>
        <Col xs={{ span: 24 }} md={{ span: 16 }} lg={{ span: 8 }}>
          <fieldset style={{
            padding: "15px",
            margin: "5px",
            border: "1px solid #ccc",
            borderRadius: "5px"
          }}>
            <legend>Đăng Ký Tài Khoản</legend>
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
                label="Name"
                name="name"
                rules={[
                  {
                    required: true,
                    message: 'Please input your name!',
                  },
                ]}
              >
                <Input />
              </Form.Item>

              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading}>
                  Submit
                </Button>
              </Form.Item>
            </Form>
            <Link to={"/"}><ArrowLeftOutlined /> Quay lại trang chủ</Link>
            <Divider />
            <div style={{ textAlign: "center" }}>
              Đã có tài khoản? <Link to={"/login"}>Đăng nhập</Link>
            </div>
          </fieldset>
        </Col>
      </Row>
    </div>
  )
};
export default RegisterPage;
