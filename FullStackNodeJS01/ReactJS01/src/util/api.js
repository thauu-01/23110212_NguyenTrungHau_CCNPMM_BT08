import instance from './axios.customize';

const createUserApi = (name, email, password) => {
  const URL_API = "/v1/api/register";
  const data = {
    name, email, password
  }

  return instance.post(URL_API, data)
}

const loginApi = (email, password) => {
  const URL_API = "/v1/api/login";
  const data = {
    email, password
  }

  return instance.post(URL_API, data)
}

const getUserApi = () => {
  const URL_API = "/v1/api/user";
  return instance.get(URL_API)
}

// Product APIs
const getAllProductsApi = (params) => {
  const URL_API = "/v1/api/products";
  return instance.get(URL_API, { params })
}

const getProductByIdApi = (id) => {
  const URL_API = `/v1/api/products/${id}`;
  return instance.get(URL_API)
}

const searchAndFilterProductsApi = (params) => {
  const URL_API = "/v1/api/products/search";
  return instance.get(URL_API, { params })
}

const getProductsByCategoryApi = (category, params) => {
  const URL_API = `/v1/api/products/category/${category}`;
  return instance.get(URL_API, { params })
}

const getTopProductsApi = () => {
  const URL_API = "/v1/api/products/top";
  return instance.get(URL_API)
}

const getNewProductsApi = () => {
  const URL_API = "/v1/api/products/new";
  return instance.get(URL_API)
}

const getBestSellerProductsApi = () => {
  const URL_API = "/v1/api/products/best-seller";
  return instance.get(URL_API)
}

const getPromotionProductsApi = () => {
  const URL_API = "/v1/api/products/promotion";
  return instance.get(URL_API)
}

// Cart APIs
const getCartApi = () => instance.get("/v1/api/cart");
const addToCartApi = (data) => instance.post("/v1/api/cart", data);
const updateCartItemApi = (productId, quantity) => instance.put(`/v1/api/cart/${productId}`, { quantity });
const removeFromCartApi = (productId) => instance.delete(`/v1/api/cart/${productId}`);
const clearCartApi = () => instance.delete("/v1/api/cart");

// Order APIs
const createOrderApi = (data) => instance.post("/v1/api/orders", data);
const getOrderHistoryApi = () => instance.get("/v1/api/orders");
const getOrderByIdApi = (id) => instance.get(`/v1/api/orders/${id}`);
const cancelOrderApi = (id) => instance.put(`/v1/api/orders/${id}/cancel`);

export {
  createUserApi, 
  loginApi, 
  getUserApi,
  getAllProductsApi,
  getProductByIdApi,
  searchAndFilterProductsApi,
  getProductsByCategoryApi,
  getTopProductsApi,
  getNewProductsApi,
  getBestSellerProductsApi,
  getPromotionProductsApi,
  getCartApi,
  addToCartApi,
  updateCartItemApi,
  removeFromCartApi,
  clearCartApi,
  createOrderApi,
  getOrderHistoryApi,
  getOrderByIdApi,
  cancelOrderApi
}
