const {
  applyCouponService,
  getUserCouponsService,
  createCouponService,
  getAllCouponsService,
  getLoyaltyPointsService
} = require('../services/couponService');

const applyCoupon = async (req, res) => {
  const userId = req.user.id;
  const { code, orderAmount } = req.body;
  if (!code || !orderAmount) {
    return res.status(400).json({ EC: -1, EM: 'code và orderAmount là bắt buộc', DT: null });
  }
  const result = await applyCouponService(code, userId, Number(orderAmount));
  return res.status(200).json(result);
};

const getUserCoupons = async (req, res) => {
  const userId = req.user.id;
  const result = await getUserCouponsService(userId);
  return res.status(200).json(result);
};

const createCoupon = async (req, res) => {
  const { code, type, value, minOrderAmount, maxDiscount, usageLimit, expiryDate, userId } = req.body;
  if (!code || !type || !value || !expiryDate) {
    return res.status(400).json({ EC: -1, EM: 'code, type, value và expiryDate là bắt buộc', DT: null });
  }
  const result = await createCouponService({ code, type, value, minOrderAmount, maxDiscount, usageLimit, expiryDate, userId: userId || null });
  return res.status(result.EC === 0 ? 201 : 400).json(result);
};

const getAllCoupons = async (req, res) => {
  const result = await getAllCouponsService();
  return res.status(200).json(result);
};

const getLoyaltyPoints = async (req, res) => {
  const userId = req.user.id;
  const result = await getLoyaltyPointsService(userId);
  return res.status(200).json(result);
};

module.exports = { applyCoupon, getUserCoupons, createCoupon, getAllCoupons, getLoyaltyPoints };
