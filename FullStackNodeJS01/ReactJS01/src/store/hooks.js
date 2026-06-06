import { useDispatch } from 'react-redux';
import {
  loginStart,
  loginSuccess,
  loginFailure,
  registerStart,
  registerSuccess,
  registerFailure,
  logout as logoutAction,
  setAppLoading,
  setUserInfo,
  getAccountStart,
  getAccountSuccess,
  getAccountFailure
} from '../store/slices/authSlice';
import {
  fetchProductsStart,
  fetchProductsSuccess,
  fetchProductsFailure,
  fetchNewProductsStart,
  fetchNewProductsSuccess,
  fetchNewProductsFailure,
  fetchBestSellerStart,
  fetchBestSellerSuccess,
  fetchBestSellerFailure,
  fetchPromotionStart,
  fetchPromotionSuccess,
  fetchPromotionFailure,
  fetchProductByIdStart,
  fetchProductByIdSuccess,
  fetchProductByIdFailure,
  searchProductsStart,
  searchProductsSuccess,
  searchProductsFailure,
  fetchCategoryProductsStart,
  fetchCategoryProductsSuccess,
  fetchCategoryProductsFailure
} from '../store/slices/productSlice';
import {
  loginApi,
  createUserApi,
  getUserApi,
  getAllProductsApi,
  getNewProductsApi,
  getBestSellerProductsApi,
  getPromotionProductsApi,
  getProductByIdApi,
  searchAndFilterProductsApi,
  getProductsByCategoryApi,
  getTopProductsApi
} from '../util/api';
import axios, { setAccessToken } from '../util/axios.customize';

// Auth Hooks
export const useAuthActions = () => {
  const dispatch = useDispatch();

  const login = async (email, password) => {
    try {
      dispatch(loginStart());
      const res = await loginApi(email, password);
      
      if (res && res.EC === 0) {
        setAccessToken(res.access_token);
        dispatch(loginSuccess({
          user: {
            id: res?.user?.id ?? '',
            email: res?.user?.email ?? '',
            name: res?.user?.name ?? '',
            role: res?.user?.role ?? ''
          },
          access_token: res.access_token
        }));
        return { success: true, message: 'Login successful', user: { id: res?.user?.id, email: res?.user?.email, name: res?.user?.name, role: res?.user?.role } };
      } else {
        dispatch(loginFailure(res?.EM ?? 'Login failed'));
        return { success: false, message: res?.EM ?? 'Login failed' };
      }
    } catch (error) {
      dispatch(loginFailure(error?.response?.data?.EM || error?.message || 'Login failed'));
      return { success: false, message: error?.response?.data?.EM || error?.message || 'Login failed' };
    }
  };

  const register = async (name, email, password) => {
    try {
      dispatch(registerStart());
      const res = await createUserApi(name, email, password);
      
      if (res && res.EC === 0) {
        dispatch(registerSuccess());
        return { success: true, message: 'Registration successful' };
      } else {
        dispatch(registerFailure(res?.EM ?? 'Registration failed'));
        return { success: false, message: res?.EM ?? 'Registration failed' };
      }
    } catch (error) {
      dispatch(registerFailure(error?.response?.data?.EM || error?.message || 'Registration failed'));
      return { success: false, message: error?.response?.data?.EM || error?.message || 'Registration failed' };
    }
  };

  const getUser = async () => {
    try {
      const res = await getUserApi();
      if (res?.EC === 0 && res?.DT) {
        return { success: true, message: 'Success', user: res.DT };
      } else {
        return { success: false, message: res?.EM || 'Failed to fetch user', user: null };
      }
    } catch (error) {
      const errorMsg = error?.response?.data?.EM || error?.message || 'Failed to fetch user';
      return { success: false, message: errorMsg, user: null };
    }
  };

  const getAccount = async () => {
    try {
      dispatch(getAccountStart());
      const res = await axios.get('/v1/api/account');
      if (res && res.email) {
        dispatch(getAccountSuccess({
          id: res.id ?? '',
          email: res.email,
          name: res.name,
          role: res.role
        }));
        return { success: true, user: { id: res.id, email: res.email, name: res.name, role: res.role } };
      } else {
        dispatch(getAccountFailure());
        return { success: false, user: null };
      }
    } catch (error) {
      // Silently handle 401 errors (user not logged in)
      if (error.response?.status === 401) {
        dispatch(getAccountFailure());
        return { success: false, user: null };
      }
      // Log other errors but don't crash
      console.error('Error fetching account:', error.message);
      dispatch(getAccountFailure());
      return { success: false, user: null };
    }
  };

  const logout = async () => {
    try {
      await axios.post('/v1/api/logout');
    } catch (error) {
      console.error('Logout error:', error.message);
    } finally {
      setAccessToken(null);
      dispatch(logoutAction());
    }
  };

  return { login, register, getUser, getAccount, logout };
};

// Product Hooks
export const useProductActions = () => {
  const dispatch = useDispatch();

  const fetchAllProducts = async (page = 1, limit = 6) => {
    try {
      dispatch(fetchProductsStart());
      const res = await getAllProductsApi({ page, limit });
      
      if (res && res.DT) {
        dispatch(fetchProductsSuccess(res.DT));
        return res.DT;
      } else {
        dispatch(fetchProductsFailure('Failed to fetch products'));
        return [];
      }
    } catch (error) {
      const errorMsg = error?.response?.data?.message || error?.message || 'Failed to fetch products';
      dispatch(fetchProductsFailure(errorMsg));
      return [];
    }
  };

  const fetchNewProducts = async () => {
    try {
      dispatch(fetchNewProductsStart());
      const res = await getNewProductsApi();
      
      if (res && res.DT) {
        dispatch(fetchNewProductsSuccess(res.DT));
        return res.DT;
      } else {
        dispatch(fetchNewProductsFailure('Failed to fetch new products'));
        return [];
      }
    } catch (error) {
      const errorMsg = error?.response?.data?.message || error?.message || 'Failed to fetch new products';
      dispatch(fetchNewProductsFailure(errorMsg));
      return [];
    }
  };

  const fetchBestSellers = async () => {
    try {
      dispatch(fetchBestSellerStart());
      const res = await getBestSellerProductsApi();
      
      if (res && res.DT) {
        dispatch(fetchBestSellerSuccess(res.DT));
        return res.DT;
      } else {
        dispatch(fetchBestSellerFailure('Failed to fetch best sellers'));
        return [];
      }
    } catch (error) {
      const errorMsg = error?.response?.data?.message || error?.message || 'Failed to fetch best sellers';
      dispatch(fetchBestSellerFailure(errorMsg));
      return [];
    }
  };

  const fetchPromotions = async () => {
    try {
      dispatch(fetchPromotionStart());
      const res = await getPromotionProductsApi();
      
      if (res && res.DT) {
        dispatch(fetchPromotionSuccess(res.DT));
        return res.DT;
      } else {
        dispatch(fetchPromotionFailure('Failed to fetch promotions'));
        return [];
      }
    } catch (error) {
      const errorMsg = error?.response?.data?.message || error?.message || 'Failed to fetch promotions';
      dispatch(fetchPromotionFailure(errorMsg));
      return [];
    }
  };

  const fetchProductById = async (id) => {
    try {
      dispatch(fetchProductByIdStart());
      const res = await getProductByIdApi(id);
      
      if (res && res.DT) {
        dispatch(fetchProductByIdSuccess(res.DT));
        return res.DT;
      } else {
        dispatch(fetchProductByIdFailure('Failed to fetch product'));
        return null;
      }
    } catch (error) {
      const errorMsg = error?.response?.data?.message || error?.message || 'Failed to fetch product';
      dispatch(fetchProductByIdFailure(errorMsg));
      return null;
    }
  };

  const searchProducts = async (params) => {
    try {
      dispatch(searchProductsStart());
      const res = await searchAndFilterProductsApi(params);
      
      if (res && res.DT) {
        dispatch(searchProductsSuccess(res.DT));
        return res.DT;
      } else {
        dispatch(searchProductsFailure('Failed to search products'));
        return [];
      }
    } catch (error) {
      const errorMsg = error?.response?.data?.message || error?.message || 'Failed to search products';
      dispatch(searchProductsFailure(errorMsg));
      return [];
    }
  };

  const fetchProductsByCategory = async (category, page = 1, limit = 4) => {
    try {
      dispatch(fetchCategoryProductsStart());
      const res = await getProductsByCategoryApi(category, { page, limit });
      
      if (res && res.DT) {
        const productsList = res.DT.products || res.DT;
        dispatch(fetchCategoryProductsSuccess(productsList));
        return res.DT;
      } else {
        dispatch(fetchCategoryProductsFailure('Failed to fetch category products'));
        return null;
      }
    } catch (error) {
      const errorMsg = error?.response?.data?.message || error?.message || 'Failed to fetch category products';
      dispatch(fetchCategoryProductsFailure(errorMsg));
      return null;
    }
  };

  const fetchTopProducts = async () => {
    try {
      const res = await getTopProductsApi();
      if (res && res.DT) {
        return res.DT;
      }
      return null;
    } catch (error) {
      console.error('Error fetching top products:', error.message);
      return null;
    }
  };

  return {
    fetchAllProducts,
    fetchNewProducts,
    fetchBestSellers,
    fetchPromotions,
    fetchProductById,
    searchProducts,
    fetchProductsByCategory,
    fetchTopProducts
  };
};
