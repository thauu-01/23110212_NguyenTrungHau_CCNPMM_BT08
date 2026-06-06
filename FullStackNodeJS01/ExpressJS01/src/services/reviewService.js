const Review = require('../models/review');
const Order = require('../models/order');
const Product = require('../models/product');
const User = require('../models/user');
const Coupon = require('../models/coupon');
const { v4: uuidv4 } = require('uuid');

// ─────────────────────────────────────────────
// Helper: generate a short unique coupon code
// ─────────────────────────────────────────────
const generateCouponCode = () => {
  return 'REVIEW-' + Math.random().toString(36).substring(2, 8).toUpperCase();
};

// ─────────────────────────────────────────────
// Create review for a purchased product
// ─────────────────────────────────────────────
const createReviewService = async (userId, orderId, productId, rating, comment) => {
  try {
    // 1) Verify the order belongs to user and is delivered (status=5)
    const order = await Order.findOne({ _id: orderId, userId });
    if (!order) return { EC: -1, EM: 'Đơn hàng không tìm thấy', DT: null };
    if (order.status !== 5) return { EC: -1, EM: 'Chỉ có thể đánh giá sản phẩm đã giao thành công', DT: null };

    // 2) Verify the product is in that order
    const hasProduct = order.items.some(item => String(item.productId) === String(productId));
    if (!hasProduct) return { EC: -1, EM: 'Sản phẩm không có trong đơn hàng', DT: null };

    // 3) Check not reviewed already
    const existing = await Review.findOne({ orderId, productId, userId });
    if (existing) return { EC: -1, EM: 'Bạn đã đánh giá sản phẩm này rồi', DT: null };

    // 4) Decide reward type: alternate points / coupon
    const userReviewCount = await Review.countDocuments({ userId });
    const rewardType = userReviewCount % 2 === 0 ? 'points' : 'coupon';
    const POINTS_REWARD = 50;
    const COUPON_DISCOUNT = 10; // 10%

    // 5) Create the review
    const review = await Review.create({
      productId, orderId, userId,
      rating, comment,
      isRewarded: true,
      rewardType,
      rewardValue: rewardType === 'points' ? POINTS_REWARD : COUPON_DISCOUNT
    });

    // 6) Update product rating & reviewCount
    const allReviews = await Review.find({ productId });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    await Product.findByIdAndUpdate(productId, {
      rating: Math.round(avgRating * 10) / 10,
      reviewCount: allReviews.length
    });

    // 7) Apply reward
    let rewardInfo = {};
    if (rewardType === 'points') {
      await User.findByIdAndUpdate(userId, { $inc: { loyaltyPoints: POINTS_REWARD } });
      rewardInfo = { type: 'points', value: POINTS_REWARD, message: `Bạn được tặng ${POINTS_REWARD} điểm tích lũy!` };
    } else {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + 30); // valid 30 days
      const code = generateCouponCode();
      const coupon = await Coupon.create({
        code,
        type: 'percent',
        value: COUPON_DISCOUNT,
        minOrderAmount: 0,
        maxDiscount: 50,
        usageLimit: 1,
        isActive: true,
        expiryDate,
        userId,
        isSystemGenerated: true
      });
      rewardInfo = { type: 'coupon', value: COUPON_DISCOUNT, code, message: `Bạn được tặng mã giảm giá ${code} (${COUPON_DISCOUNT}%)!` };
    }

    // Trigger Admin Notification for new review
    try {
      const { createAdminNotificationService } = require('./adminNotificationService');
      const user = await User.findById(userId);
      const prod = await Product.findById(productId);
      const userName = user?.name || 'Khách hàng';
      const prodName = prod?.name || 'sản phẩm';
      await createAdminNotificationService(
        'review',
        'Đánh giá mới',
        `${userName} đã đánh giá ${rating}★ cho sản phẩm ${prodName}: "${comment || 'Không có bình luận'}"`,
        review._id
      );
    } catch (err) {
      console.error('Failed to create admin notification for review:', err);
    }

    return { EC: 0, EM: 'Đánh giá thành công', DT: { review, reward: rewardInfo } };
  } catch (error) {
    console.error(error);
    if (error.code === 11000) return { EC: -1, EM: 'Bạn đã đánh giá sản phẩm này rồi', DT: null };
    return { EC: -1, EM: 'Lỗi khi tạo đánh giá', DT: null };
  }
};

// ─────────────────────────────────────────────
// Get reviews for a product (paginated)
// ─────────────────────────────────────────────
const getProductReviewsService = async (productId, page = 1, limit = 5) => {
  try {
    const skip = (page - 1) * limit;
    const total = await Review.countDocuments({ productId });
    const reviews = await Review.find({ productId })
      .populate('userId', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    const ratingStats = await Review.aggregate([
      { $match: { productId: require('mongoose').Types.ObjectId.createFromHexString(String(productId)) } },
      { $group: { _id: '$rating', count: { $sum: 1 } } }
    ]);
    return {
      EC: 0, EM: 'Success',
      DT: { reviews, total, page, limit, totalPages: Math.ceil(total / limit), ratingStats }
    };
  } catch (error) {
    console.error(error);
    return { EC: -1, EM: 'Lỗi khi lấy đánh giá', DT: null };
  }
};

// ─────────────────────────────────────────────
// Get all reviews written by a user
// ─────────────────────────────────────────────
const getUserReviewsService = async (userId) => {
  try {
    const reviews = await Review.find({ userId })
      .populate('productId', 'name images')
      .sort({ createdAt: -1 });
    return { EC: 0, EM: 'Success', DT: reviews };
  } catch (error) {
    console.error(error);
    return { EC: -1, EM: 'Lỗi khi lấy đánh giá', DT: null };
  }
};

module.exports = {
  createReviewService,
  getProductReviewsService,
  getUserReviewsService
};
