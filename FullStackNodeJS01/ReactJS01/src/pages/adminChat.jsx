import React, { useState, useEffect, useRef } from 'react';
import { Layout, Menu, Input, List, Avatar, Button, Card, Typography } from 'antd';
import { SendOutlined, UserOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from '../util/axios.customize';
import { socket, connectSocket } from '../util/socket';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

const AdminChat = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const [chatUsers, setChatUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  // Redirect if not admin
  useEffect(() => {
    if (isAuthenticated && user?.role?.toLowerCase() !== 'admin') {
      navigate('/');
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    if (!isAuthenticated || user?.role?.toLowerCase() !== 'admin' || !user?.id) return;

    // Connect socket with admin role
    const s = connectSocket(user.id, user.role?.toLowerCase());
    if (!s) return;

    // Fetch active chat users list
    const fetchChatUsers = async () => {
      try {
        const res = await axios.get('/v1/api/chat/users');
        if (res && res.EC === 0) {
          setChatUsers(res.DT || []);
          if (res.DT && res.DT.length > 0) {
            setSelectedUser(res.DT[0]);
          }
        }
      } catch (err) {
        console.error('Error fetching chat users:', err);
      }
    };
    fetchChatUsers();

    // Listen for messages directed to admin pool
    s.on('receive_message_admin', (msg) => {
      // Update the chat users list snippets
      setChatUsers(prev => {
        const userId = msg.senderRole === 'user' ? String(msg.sender) : String(msg.receiver);
        const exists = prev.find(u => String(u.userId) === userId);

        if (exists) {
          return prev.map(u => String(u.userId) === userId ? {
            ...u,
            lastMessage: msg.content,
            lastMessageAt: msg.createdAt
          } : u).sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt));
        } else {
          const newUser = {
            userId,
            name: msg.senderName,
            email: '',
            lastMessage: msg.content,
            lastMessageAt: msg.createdAt
          };
          // Auto-select this user if no one is selected yet
          setSelectedUser(sel => sel || newUser);
          return [newUser, ...prev];
        }
      });
    });

    return () => {
      if (s) {
        s.off('receive_message_admin');
      }
    };
  }, [isAuthenticated, user?.id]);

  // Fetch chat history and listen for live messages when selected user changes
  useEffect(() => {
    if (!isAuthenticated || !selectedUser) return;

    const fetchHistory = async () => {
      try {
        const res = await axios.get(`/v1/api/chat/history?userId=${selectedUser.userId}`);
        if (res && res.EC === 0) {
          setMessages(res.DT || []);
        }
      } catch (err) {
        console.error('Error fetching history:', err);
      }
    };
    fetchHistory();

    if (!socket) return;

    const handleReceiveMessage = (msg) => {
      const isForSelected = 
        (msg.senderRole === 'user' && String(msg.sender) === String(selectedUser.userId)) ||
        (msg.senderRole === 'admin' && String(msg.receiver) === String(selectedUser.userId));
      if (isForSelected) {
        setMessages(prev => {
          // Avoid duplicates
          if (prev.some(m => String(m._id) === String(msg._id))) return prev;
          return [...prev, msg];
        });
      }
    };

    socket.on('receive_message', handleReceiveMessage);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
    };
  }, [selectedUser, isAuthenticated]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputValue.trim() || !socket || !selectedUser) return;

    const messageData = {
      senderId: user.id,
      senderName: user.name || user.email,
      senderRole: 'admin',
      receiverId: selectedUser.userId,
      content: inputValue
    };

    socket.emit('send_message', messageData);
    setInputValue('');
  };

  return (
    <Layout style={{ height: '100vh', background: '#f8fafc' }}>
      <Header style={{ background: '#ffffff', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', padding: '0 24px' }}>
        <Button 
          type="text" 
          icon={<ArrowLeftOutlined />} 
          onClick={() => navigate('/admin')} 
          style={{ marginRight: '16px' }}
        />
        <Title level={4} style={{ margin: 0, fontWeight: 800 }}>🛡️ Trung Tâm Hỗ Trợ Khách Hàng Real-time</Title>
      </Header>
      
      <Layout>
        {/* Active Chats Sidebar */}
        <Sider width={320} style={{ background: '#ffffff', borderRight: '1px solid #f1f5f9' }}>
          <div style={{ padding: '16px', borderBottom: '1px solid #f1f5f9' }}>
            <Title level={5} style={{ margin: 0, color: '#64748b' }}>Cuộc hội thoại</Title>
          </div>
          <List
            itemLayout="horizontal"
            dataSource={chatUsers}
            style={{ overflowY: 'auto', height: 'calc(100vh - 120px)' }}
            renderItem={(item) => (
              <List.Item
                onClick={() => setSelectedUser(item)}
                style={{
                  padding: '16px 20px',
                  cursor: 'pointer',
                  background: selectedUser?.userId === item.userId ? '#f1f5f9' : 'transparent',
                  borderBottom: '1px solid #f8fafc',
                  transition: 'background 0.2s'
                }}
              >
                <List.Item.Meta
                  avatar={<Avatar icon={<UserOutlined />} style={{ background: '#4f46e5' }} />}
                  title={<span style={{ fontWeight: 700, color: '#1e293b' }}>{item.name}</span>}
                  description={
                    <div>
                      <Text ellipsis style={{ maxWidth: '180px', display: 'block', fontSize: '12.5px', color: '#64748b' }}>
                        {item.lastMessage}
                      </Text>
                      <Text style={{ fontSize: '10.5px', color: '#94a3b8' }}>
                        {new Date(item.lastMessageAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        </Sider>

        {/* Chat Feed Panel */}
        <Content style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 64px)' }}>
          {selectedUser ? (
            <>
              {/* Header Info */}
              <div style={{ padding: '16px 24px', background: '#ffffff', borderBottom: '1px solid #f1f5f9' }}>
                <Text style={{ fontWeight: 800, fontSize: '15px', color: '#1e293b' }}>{selectedUser.name}</Text>
                <br />
                <Text style={{ fontSize: '12px', color: '#64748b' }}>{selectedUser.email || 'Khách vãng lai'}</Text>
              </div>

              {/* Message History */}
              <div style={{ flex: 1, padding: '24px', overflowY: 'auto', background: '#f8fafc' }}>
                <List
                  dataSource={messages}
                  renderItem={(item) => {
                    const isMe = item.senderRole === 'admin';
                    return (
                      <div style={{
                        display: 'flex',
                        justifyContent: isMe ? 'flex-end' : 'flex-start',
                        marginBottom: '16px'
                      }}>
                        <div style={{
                          maxWidth: '65%',
                          background: isMe ? '#4f46e5' : '#ffffff',
                          color: isMe ? '#ffffff' : '#1e293b',
                          padding: '12px 16px',
                          borderRadius: isMe ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                          boxShadow: '0 2px 12px rgba(0,0,0,0.03)',
                          border: isMe ? 'none' : '1px solid #e2e8f0',
                          fontSize: '14px',
                          lineHeight: '1.45'
                        }}>
                          {item.content}
                        </div>
                      </div>
                    );
                  }}
                />
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div style={{ padding: '20px 24px', background: '#ffffff', borderTop: '1px solid #f1f5f9', display: 'flex', gap: '12px' }}>
                <Input
                  placeholder="Nhập phản hồi..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onPressEnter={handleSendMessage}
                  style={{ borderRadius: '24px', padding: '10px 20px', border: '1px solid #e2e8f0' }}
                />
                <Button
                  type="primary"
                  shape="circle"
                  icon={<SendOutlined />}
                  onClick={handleSendMessage}
                  style={{
                    width: '46px',
                    height: '46px',
                    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                />
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, background: '#f8fafc' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>💬</div>
              <Title level={4} style={{ color: '#64748b' }}>Chưa chọn cuộc hội thoại nào</Title>
              <Text style={{ color: '#94a3b8' }}>Chọn một người dùng ở danh sách bên trái để bắt đầu chat hỗ trợ.</Text>
            </div>
          )}
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminChat;
