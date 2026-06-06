const express = require('express');
const { createUser, handleLogin, getUser, getAccount, updateUser, handleRefreshToken, handleLogout } = require('../controllers/userController');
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
const { getNotifications, markAsRead, markAllAsRead } = require('../controllers/notificationController');
const adminAuth = require('../middleware/adminAuth');
const {
  adminGetAllProducts, adminCreateProduct, adminUpdateProduct, adminDeleteProduct,
  adminGetAllOrders, adminUpdateOrderStatus, adminApproveCancel, adminRejectCancel,
  adminGetAllCoupons, adminCreateCoupon, adminToggleCoupon,
  adminGetAllUsers,
  adminGetRevenueStats, adminGetCashflow, adminGetNewCustomers, adminGetTopProducts,
} = require('../controllers/adminController');
const {
  getAdminNotifications, markAllAdminNotificationsAsRead, getAdminStats
} = require('../controllers/adminNotificationController');
const { getChatHistory, getChatUsers } = require('../controllers/chatController');

// All routes go through auth middleware
routerAPI.all("*", auth);
routerAPI.get("/", (req, res) => { return res.status(200).json("Hello world api") });
routerAPI.get("/chat/history", getChatHistory);
routerAPI.get("/chat/users", getChatUsers);
routerAPI.post("/register", createUser);
routerAPI.post("/login", handleLogin);
routerAPI.post("/refresh", handleRefreshToken);
routerAPI.post("/logout", handleLogout);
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

// Notification routes (protected)
routerAPI.get("/notifications", getNotifications);
routerAPI.put("/notifications/read-all", markAllAsRead);
routerAPI.put("/notifications/:id/read", markAsRead);

// Seed route (for development)
routerAPI.post("/seed", createSeedData);

// ─── ADMIN ROUTES (require role: admin) ─────────────────────────────────────
// Products admin CRUD
routerAPI.get("/admin/products", adminAuth, adminGetAllProducts);
routerAPI.post("/admin/products", adminAuth, adminCreateProduct);
routerAPI.put("/admin/products/:id", adminAuth, adminUpdateProduct);
routerAPI.delete("/admin/products/:id", adminAuth, adminDeleteProduct);

// Orders admin
routerAPI.get("/admin/orders", adminAuth, adminGetAllOrders);
routerAPI.put("/admin/orders/:id/status", adminAuth, adminUpdateOrderStatus);
routerAPI.put("/admin/orders/:id/approve-cancel", adminAuth, adminApproveCancel);
routerAPI.put("/admin/orders/:id/reject-cancel", adminAuth, adminRejectCancel);

// Admin Notifications & Stats
routerAPI.get("/admin/notifications", adminAuth, getAdminNotifications);
routerAPI.put("/admin/notifications/read-all", adminAuth, markAllAdminNotificationsAsRead);
routerAPI.get("/admin/stats", adminAuth, getAdminStats);

// Coupons admin
routerAPI.get("/admin/coupons", adminAuth, adminGetAllCoupons);
routerAPI.post("/admin/coupons", adminAuth, adminCreateCoupon);
routerAPI.put("/admin/coupons/:id/toggle", adminAuth, adminToggleCoupon);

// Users admin
routerAPI.get("/admin/users", adminAuth, adminGetAllUsers);

// Analytics admin
routerAPI.get("/admin/analytics/revenue",      adminAuth, adminGetRevenueStats);
routerAPI.get("/admin/analytics/cashflow",     adminAuth, adminGetCashflow);
routerAPI.get("/admin/analytics/customers",    adminAuth, adminGetNewCustomers);
routerAPI.get("/admin/analytics/top-products", adminAuth, adminGetTopProducts);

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