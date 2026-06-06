import React, { useState, useEffect, useRef } from 'react';
import { Button, Input, List, Avatar, Card } from 'antd';
import { MessageOutlined, CloseOutlined, SendOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import axios from '../../util/axios.customize';
import { socket, connectSocket } from '../../util/socket';

const ChatSupport = () => {
  // ── ALL HOOKS MUST BE CALLED UNCONDITIONALLY AT THE TOP ──
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  const isAdmin = user?.role?.toLowerCase() === 'admin';

  useEffect(() => {
    // Guard inside the hook — never return before hooks
    if (!isAuthenticated || isAdmin || !user?.id) return;

    // Connect socket with user role
    const s = connectSocket(user.id, 'user');
    if (!s) return;

    // Fetch message history
    const fetchHistory = async () => {
      try {
        const res = await axios.get('/v1/api/chat/history');
        if (res && res.EC === 0) {
          setMessages(res.DT || []);
        }
      } catch (err) {
        console.error('Error fetching chat history:', err);
      }
    };
    fetchHistory();

    // Listen for new messages
    const handleReceive = (msg) => {
      setMessages(prev => {
        // Avoid duplicates (server echoes back to sender)
        if (prev.some(m => String(m._id) === String(msg._id))) return prev;
        return [...prev, msg];
      });
    };
    s.on('receive_message', handleReceive);

    return () => {
      if (s) {
        s.off('receive_message', handleReceive);
      }
    };
  }, [isAuthenticated, isAdmin, user?.id]);

  useEffect(() => {
    // Scroll to bottom on new messages / when chat opens
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // ── EARLY RETURNS AFTER ALL HOOKS ──
  if (isAdmin || !isAuthenticated) return null;

  const handleSendMessage = () => {
    if (!inputValue.trim() || !socket) return;

    const messageData = {
      senderId: user.id,
      senderName: user.name || user.email,
      senderRole: 'user',
      receiverId: null, // broadcast to admins
      content: inputValue
    };

    socket.emit('send_message', messageData);
    setInputValue('');
  };

  return (
    <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 1000 }}>
      {/* Floating Action Button */}
      {!isOpen && (
        <Button
          type="primary"
          shape="circle"
          size="large"
          icon={<MessageOutlined style={{ fontSize: '24px' }} />}
          onClick={() => setIsOpen(true)}
          style={{
            width: '60px',
            height: '60px',
            background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
            border: 'none',
            boxShadow: '0 8px 30px rgba(79, 70, 229, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        />
      )}

      {/* Chat Window */}
      {isOpen && (
        <Card
          title={
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Avatar style={{ background: '#4ade80', size: 'small' }}>🎧</Avatar>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '14px', lineHeight: '1.2' }}>Hỗ Trợ Trực Tuyến</div>
                  <div style={{ fontSize: '11px', color: '#a7f3d0' }}>🟢 Đang hoạt động</div>
                </div>
              </div>
              <Button
                type="text"
                icon={<CloseOutlined style={{ color: 'white' }} />}
                onClick={() => setIsOpen(false)}
                style={{ padding: 0 }}
              />
            </div>
          }
          styles={{
            header: {
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              borderBottom: 'none',
              padding: '12px 20px'
            },
            body: { padding: 0 }
          }}
          style={{
            width: '360px',
            height: '480px',
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
            border: '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          {/* Messages Area */}
          <div style={{ flex: 1, padding: '20px', overflowY: 'auto', background: '#f8fafc', height: '350px' }}>
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', color: '#94a3b8', marginTop: '60px' }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>👋</div>
                <div style={{ fontSize: '13px' }}>Xin chào! Chúng tôi có thể giúp gì cho bạn?</div>
              </div>
            )}
            <List
              dataSource={messages}
              renderItem={(item) => {
                const isMe = item.senderRole === 'user';
                return (
                  <div style={{
                    display: 'flex',
                    justifyContent: isMe ? 'flex-end' : 'flex-start',
                    marginBottom: '12px'
                  }}>
                    <div style={{
                      maxWidth: '75%',
                      background: isMe ? '#4f46e5' : '#ffffff',
                      color: isMe ? '#ffffff' : '#1e293b',
                      padding: '10px 14px',
                      borderRadius: isMe ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      border: isMe ? 'none' : '1px solid #e2e8f0',
                      fontSize: '13.5px',
                      lineHeight: '1.4'
                    }}>
                      {item.content}
                    </div>
                  </div>
                );
              }}
            />
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div style={{ padding: '16px', background: '#ffffff', borderTop: '1px solid #f1f5f9', display: 'flex', gap: '10px' }}>
            <Input
              placeholder="Nhập tin nhắn..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onPressEnter={handleSendMessage}
              style={{ borderRadius: '20px', background: '#f1f5f9', border: 'none', padding: '8px 16px' }}
            />
            <Button
              type="primary"
              shape="circle"
              icon={<SendOutlined />}
              onClick={handleSendMessage}
              style={{
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            />
          </div>
        </Card>
      )}
    </div>
  );
};

export default ChatSupport;
