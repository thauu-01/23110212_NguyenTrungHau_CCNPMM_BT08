import instance from './axios.customize';

const createUserApi = (name, email, password) => {
  return instance.post("/v1/api/register", { name, email, password });
};

const loginApi = (email, password) => {
  return instance.post("/v1/api/login", { email, password });
};

const getUserApi = () => instance.get("/v1/api/user");

// Product APIs
const getAllProductsApi    = (params) => instance.get("/v1/api/products", { params });
const getProductByIdApi   = (id) => instance.get(`/v1/api/products/${id}`);
const searchAndFilterProductsApi = (params) => instance.get("/v1/api/products/search", { params });
const getProductsByCategoryApi   = (category, params) => instance.get(`/v1/api/products/category/${category}`, { params });
const getTopProductsApi          = () => instance.get("/v1/api/products/top");
const getNewProductsApi          = () => instance.get("/v1/api/products/new");
const getBestSellerProductsApi   = () => instance.get("/v1/api/products/best-seller");
const getPromotionProductsApi    = () => instance.get("/v1/api/products/promotion");
const trackProductViewApi        = (id) => instance.post(`/v1/api/products/${id}/view`);
const getSimilarProductsApi      = (id) => instance.get(`/v1/api/products/${id}/similar`);
const toggleWishlistApi          = (id) => instance.post(`/v1/api/products/${id}/wishlist`);
const checkWishlistApi           = (id) => instance.get(`/v1/api/products/${id}/wishlist-check`);
const getWishlistApi             = () => instance.get("/v1/api/wishlist");
const getViewedProductsApi       = () => instance.get("/v1/api/viewed-products");

// Cart APIs
const getCartApi        = () => instance.get("/v1/api/cart");
const addToCartApi      = (data) => instance.post("/v1/api/cart", data);
const updateCartItemApi = (productId, quantity) => instance.put(`/v1/api/cart/${productId}`, { quantity });
const removeFromCartApi = (productId) => instance.delete(`/v1/api/cart/${productId}`);
const clearCartApi      = () => instance.delete("/v1/api/cart");

// Order APIs
const createOrderApi      = (data) => instance.post("/v1/api/orders", data);
const getOrderHistoryApi  = () => instance.get("/v1/api/orders");
const getOrderByIdApi     = (id) => instance.get(`/v1/api/orders/${id}`);
const cancelOrderApi      = (id, reason) => instance.put(`/v1/api/orders/${id}/cancel`, { reason });
const updateOrderStatusApi = (id, status) => instance.put(`/v1/api/orders/${id}/status`, { status });

// Review APIs
const createReviewApi       = (data) => instance.post("/v1/api/reviews", data);
const getProductReviewsApi  = (productId, params) => instance.get(`/v1/api/reviews/product/${productId}`, { params });
const getUserReviewsApi     = () => instance.get("/v1/api/reviews/me");

// Coupon APIs
const applyCouponApi    = (code, orderAmount) => instance.post("/v1/api/coupons/apply", { code, orderAmount });
const getUserCouponsApi = () => instance.get("/v1/api/coupons");
const createCouponApi   = (data) => instance.post("/v1/api/coupons", data);
const getAllCouponsApi   = () => instance.get("/v1/api/coupons/all");

// Loyalty Points APIs
const getLoyaltyPointsApi = () => instance.get("/v1/api/loyalty-points");

// Notification APIs
const getNotificationsApi = () => instance.get("/v1/api/notifications");
const markNotificationReadApi = (id) => instance.put(`/v1/api/notifications/${id}/read`);
const markAllNotificationsReadApi = () => instance.put("/v1/api/notifications/read-all");

// Admin APIs
const adminGetProductsApi     = (params) => instance.get('/v1/api/admin/products', { params });
const adminCreateProductApi   = (data) => instance.post('/v1/api/admin/products', data);
const adminUpdateProductApi   = (id, data) => instance.put(`/v1/api/admin/products/${id}`, data);
const adminDeleteProductApi   = (id) => instance.delete(`/v1/api/admin/products/${id}`);

const adminGetOrdersApi       = (params) => instance.get('/v1/api/admin/orders', { params });
const adminUpdateOrderStatusApi = (id, status) => instance.put(`/v1/api/admin/orders/${id}/status`, { status });
const adminApproveCancelApi   = (id) => instance.put(`/v1/api/admin/orders/${id}/approve-cancel`);
const adminRejectCancelApi    = (id, rejectReason) => instance.put(`/v1/api/admin/orders/${id}/reject-cancel`, { rejectReason });

const adminGetNotificationsApi = () => instance.get('/v1/api/admin/notifications');
const adminMarkAllNotificationsReadApi = () => instance.put('/v1/api/admin/notifications/read-all');
const adminGetStatsApi        = () => instance.get('/v1/api/admin/stats');

const adminGetCouponsApi      = () => instance.get('/v1/api/admin/coupons');
const adminCreateCouponApi    = (data) => instance.post('/v1/api/admin/coupons', data);
const adminToggleCouponApi    = (id) => instance.put(`/v1/api/admin/coupons/${id}/toggle`);

const adminGetUsersApi        = () => instance.get('/v1/api/admin/users');

// Admin Analytics APIs
const adminGetRevenueStatsApi  = (params) => instance.get('/v1/api/admin/analytics/revenue',      { params });
const adminGetCashflowApi      = (params) => instance.get('/v1/api/admin/analytics/cashflow',     { params });
const adminGetNewCustomersApi  = (params) => instance.get('/v1/api/admin/analytics/customers',    { params });
const adminGetTopProductsApi   = (params) => instance.get('/v1/api/admin/analytics/top-products', { params });

export {
  createUserApi, loginApi, getUserApi,
  getAllProductsApi, getProductByIdApi, searchAndFilterProductsApi,
  getProductsByCategoryApi, getTopProductsApi, getNewProductsApi,
  getBestSellerProductsApi, getPromotionProductsApi,
  trackProductViewApi, getSimilarProductsApi,
  toggleWishlistApi, checkWishlistApi, getWishlistApi, getViewedProductsApi,
  getCartApi, addToCartApi, updateCartItemApi, removeFromCartApi, clearCartApi,
  createOrderApi, getOrderHistoryApi, getOrderByIdApi, cancelOrderApi, updateOrderStatusApi,
  createReviewApi, getProductReviewsApi, getUserReviewsApi,
  applyCouponApi, getUserCouponsApi, createCouponApi, getAllCouponsApi,
  getLoyaltyPointsApi, getNotificationsApi, markNotificationReadApi, markAllNotificationsReadApi,
  adminGetProductsApi, adminCreateProductApi, adminUpdateProductApi, adminDeleteProductApi,
  adminGetOrdersApi, adminUpdateOrderStatusApi, adminApproveCancelApi, adminRejectCancelApi,
  adminGetNotificationsApi, adminMarkAllNotificationsReadApi, adminGetStatsApi,
  adminGetCouponsApi, adminCreateCouponApi, adminToggleCouponApi,
  adminGetUsersApi,
  adminGetRevenueStatsApi, adminGetCashflowApi, adminGetNewCustomersApi, adminGetTopProductsApi,
};
