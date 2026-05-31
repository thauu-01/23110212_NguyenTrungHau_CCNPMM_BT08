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
const cancelOrderApi      = (id) => instance.put(`/v1/api/orders/${id}/cancel`);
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
  getLoyaltyPointsApi,
};
