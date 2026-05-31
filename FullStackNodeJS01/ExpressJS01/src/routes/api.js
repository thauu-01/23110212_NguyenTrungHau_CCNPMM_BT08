const express = require('express');
const { createUser, handleLogin, getUser, getAccount, updateUser } = require('../controllers/userController');
const { 
  getAllProducts, 
  getProductById, 
  searchAndFilterProducts, 
  getProductsByCategory,
  getNewProducts,
  getBestSellerProducts,
  getPromotionProducts,
  getTopProducts,
  trackProductView,
  getSimilarProducts,
  toggleWishlist,
  getWishlist,
  getViewedProducts,
  checkWishlist
} = require('../controllers/productController');
const { createSeedData } = require('../controllers/seedController');
const auth = require('../middleware/auth');
const delay = require('../middleware/delay');

const routerAPI = express.Router();

const { getCart, addToCart, updateCartItem, removeFromCart, clearCart } = require('../controllers/cartController');
const { createOrder, getOrderHistory, getOrderById, cancelOrder, updateOrderStatus } = require('../controllers/orderController');
const { createReview, getProductReviews, getUserReviews } = require('../controllers/reviewController');
const { applyCoupon, getUserCoupons, createCoupon, getAllCoupons, getLoyaltyPoints } = require('../controllers/couponController');

// All routes go through auth middleware
routerAPI.all("*", auth);
routerAPI.get("/", (req, res) => { return res.status(200).json("Hello world api") });
routerAPI.post("/register", createUser);
routerAPI.post("/login", handleLogin);
routerAPI.get("/user", getUser);
routerAPI.get("/account", delay, getAccount);
routerAPI.put("/user/update", updateUser);

// Cart routes (protected)
routerAPI.get("/cart", getCart);
routerAPI.post("/cart", addToCart);
routerAPI.put("/cart/:productId", updateCartItem);
routerAPI.delete("/cart/:productId", removeFromCart);
routerAPI.delete("/cart", clearCart);

// Order routes (protected)
routerAPI.post("/orders", createOrder);
routerAPI.get("/orders", getOrderHistory);
routerAPI.get("/orders/:id", getOrderById);
routerAPI.put("/orders/:id/cancel", cancelOrder);
routerAPI.put("/orders/:id/status", updateOrderStatus);

// Review routes (protected)
routerAPI.post("/reviews", createReview);
routerAPI.get("/reviews/me", getUserReviews);
routerAPI.get("/reviews/product/:productId", getProductReviews);  // public

// Coupon routes
routerAPI.get("/coupons", getUserCoupons);
routerAPI.get("/coupons/all", getAllCoupons);
routerAPI.post("/coupons", createCoupon);
routerAPI.post("/coupons/apply", applyCoupon);

// Loyalty Points routes
routerAPI.get("/loyalty-points", getLoyaltyPoints);

// Wishlist routes (protected)
routerAPI.post("/products/:id/wishlist", toggleWishlist);
routerAPI.get("/products/:id/wishlist-check", checkWishlist);
routerAPI.get("/wishlist", getWishlist);

// Viewed products (protected)
routerAPI.get("/viewed-products", getViewedProducts);

// Seed route (for development)
routerAPI.post("/seed", createSeedData);

// Product routes (public - auth not required, but middleware still runs)
routerAPI.get("/products", getAllProducts);
routerAPI.get("/products/search", searchAndFilterProducts);
routerAPI.get("/products/top", getTopProducts);
routerAPI.get("/products/category/:category", getProductsByCategory);
routerAPI.get("/products/new", getNewProducts);
routerAPI.get("/products/best-seller", getBestSellerProducts);
routerAPI.get("/products/promotion", getPromotionProducts);
routerAPI.post("/products/:id/view", trackProductView);      // track view (public ok)
routerAPI.get("/products/:id/similar", getSimilarProducts);  // similar (public ok)
routerAPI.get("/products/:id", getProductById);

module.exports = routerAPI;