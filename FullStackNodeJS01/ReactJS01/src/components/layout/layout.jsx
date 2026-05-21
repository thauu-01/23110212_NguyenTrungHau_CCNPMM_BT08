import { Outlet } from 'react-router-dom';
import Header from './header';
import axios from '../../util/axios.customize';

const LayoutPage = () => {
  return (
    <>
      <Header />
      <Outlet />
    </>
  );
};
export default LayoutPage;
