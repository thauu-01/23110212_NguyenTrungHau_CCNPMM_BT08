const Coupon = require('../models/coupon');
const User = require('../models/user');

// ─────────────────────────────────────────────
// Apply a coupon code to an order
// ─────────────────────────────────────────────
const applyCouponService = async (code, userId, orderAmount) => {
  try {
    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
    if (!coupon) return { EC: -1, EM: 'Mã giảm giá không tồn tại hoặc đã hết hiệu lực', DT: null };
    if (new Date() > coupon.expiryDate) return { EC: -1, EM: 'Mã giảm giá đã hết hạn', DT: null };
    if (coupon.usedCount >= coupon.usageLimit) return { EC: -1, EM: 'Mã giảm giá đã được sử dụng hết', DT: null };
    if (orderAmount < coupon.minOrderAmount) return { EC: -1, EM: `Đơn hàng tối thiểu $${coupon.minOrderAmount} để áp dụng mã này`, DT: null };

    // Check if private coupon belongs to this user
    if (coupon.userId && String(coupon.userId) !== String(userId)) {
      return { EC: -1, EM: 'Mã giảm giá này không dành cho bạn', DT: null };
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.type === 'percent') {
      discountAmount = (orderAmount * coupon.value) / 100;
      if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, coupon.maxDiscount);
    } else {
      discountAmount = coupon.value;
    }
    discountAmount = Math.min(discountAmount, orderAmount);

    return {
      EC: 0, EM: 'Áp dụng mã giảm giá thành công',
      DT: {
        couponId: coupon._id,
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        discountAmount: Math.round(discountAmount * 100) / 100
      }
    };
  } catch (error) {
    console.error(error);
    return { EC: -1, EM: 'Lỗi khi áp dụng mã giảm giá', DT: null };
  }
};

// ─────────────────────────────────────────────
// Mark coupon as used (call on order creation)
// ─────────────────────────────────────────────
const useCouponService = async (couponId) => {
  try {
    await Coupon.findByIdAndUpdate(couponId, { $inc: { usedCount: 1 } });
    return { EC: 0, EM: 'Coupon used' };
  } catch (error) {
    return { EC: -1, EM: 'Lỗi cập nhật coupon' };
  }
};

// ─────────────────────────────────────────────
// Get coupons available for a user (own + public)
// ─────────────────────────────────────────────
const getUserCouponsService = async (userId) => {
  try {
    const now = new Date();
    const coupons = await Coupon.find({
      isActive: true,
      expiryDate: { $gt: now },
      $expr: { $lt: ['$usedCount', '$usageLimit'] },
      $or: [{ userId: null }, { userId }]
    }).sort({ createdAt: -1 });
    return { EC: 0, EM: 'Success', DT: coupons };
  } catch (error) {
    console.error(error);
    return { EC: -1, EM: 'Lỗi khi lấy danh sách coupon', DT: null };
  }
};

// ─────────────────────────────────────────────
// Admin: create a coupon manually
// ─────────────────────────────────────────────
const createCouponService = async (data) => {
  try {
    const coupon = await Coupon.create(data);
    return { EC: 0, EM: 'Tạo coupon thành công', DT: coupon };
  } catch (error) {
    console.error(error);
    if (error.code === 11000) return { EC: -1, EM: 'Mã coupon đã tồn tại', DT: null };
    return { EC: -1, EM: 'Lỗi khi tạo coupon', DT: null };
  }
};

// ─────────────────────────────────────────────
// Get all coupons (admin)
// ─────────────────────────────────────────────
const getAllCouponsService = async () => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    return { EC: 0, EM: 'Success', DT: coupons };
  } catch (error) {
    return { EC: -1, EM: 'Lỗi khi lấy danh sách', DT: null };
  }
};

// ─────────────────────────────────────────────
// User: check loyalty points balance
// ─────────────────────────────────────────────
const getLoyaltyPointsService = async (userId) => {
  try {
    const user = await User.findById(userId).select('loyaltyPoints name email');
    if (!user) return { EC: -1, EM: 'Không tìm thấy người dùng', DT: null };
    // 100 points = $1 discount
    return {
      EC: 0, EM: 'Success',
      DT: { loyaltyPoints: user.loyaltyPoints, equivalentDollar: user.loyaltyPoints / 100 }
    };
  } catch (error) {
    return { EC: -1, EM: 'Lỗi khi lấy điểm', DT: null };
  }
};

// ─────────────────────────────────────────────
// Calculate discount from points (100 pts = $1)
// ─────────────────────────────────────────────
const calculatePointsDiscount = (points) => {
  return points / 100;
};

module.exports = {
  applyCouponService,
  useCouponService,
  getUserCouponsService,
  createCouponService,
  getAllCouponsService,
  getLoyaltyPointsService,
  calculatePointsDiscount
};
