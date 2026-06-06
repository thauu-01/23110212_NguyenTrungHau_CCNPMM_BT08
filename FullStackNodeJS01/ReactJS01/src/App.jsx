import { Outlet } from 'react-router-dom';
import Header from './components/layout/header';
import Footer from './components/layout/footer';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Spin } from 'antd';
import { useAuthActions } from './store/hooks';
import ChatSupport from './components/chat/chatSupport';

function App() {
  const dispatch = useDispatch();
  const { getAccount } = useAuthActions();
  const { appLoading } = useSelector(state => state.auth);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        const result = await getAccount();
      } catch (error) {
        console.error('App initialization error:', error);
      }
    };
    initializeApp();
  }, [])

  return (
    appLoading === false ?
      <>
        <Header />
        <main className="relative" style={{ flex: 1, minHeight: 'calc(100vh - 200px)' }}>
          <Outlet />
        </main>
        <ChatSupport />
        <Footer />
      </>
      :
      <div style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)"
      }}>
        <Spin size="large" />
      </div>
  );
}

export default App;
