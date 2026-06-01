const Product = require('../models/product');
const Order = require('../models/order');
const User = require('../models/user');
const Coupon = require('../models/coupon');
const { updateOrderStatusService } = require('../services/orderService');

// ─── PRODUCT ADMIN CRUD ────────────────────────────────────────────────────

const adminGetAllProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const query = search
      ? { $or: [{ name: { $regex: search, $options: 'i' } }, { brand: { $regex: search, $options: 'i' } }] }
      : {};
    const total = await Product.countDocuments(query);
    const products = await Product.find(query).skip(skip).limit(limit).sort({ createdAt: -1 });
    return res.status(200).json({ EC: 0, EM: 'Success', DT: { products, total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    return res.status(500).json({ EC: -1, EM: error.message, DT: null });
  }
};

const adminCreateProduct = async (req, res) => {
  try {
    const { name, description, price, salePrice, category, brand, images, stock, isNew, isBestSeller, isPromotion } = req.body;
    if (!name || !price || !brand || !category) {
      return res.status(400).json({ EC: -1, EM: 'Thiếu thông tin bắt buộc (tên, giá, thương hiệu, danh mục)', DT: null });
    }
    const product = await Product.create({ name, description, price, salePrice, category, brand, images: images || [], stock: stock || 0, isNew: isNew || false, isBestSeller: isBestSeller || false, isPromotion: isPromotion || false });
    return res.status(201).json({ EC: 0, EM: 'Tạo sản phẩm thành công', DT: product });
  } catch (error) {
    return res.status(500).json({ EC: -1, EM: error.message, DT: null });
  }
};

const adminUpdateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    updates.updatedAt = new Date();
    const product = await Product.findByIdAndUpdate(id, updates, { new: true });
    if (!product) return res.status(404).json({ EC: -1, EM: 'Sản phẩm không tồn tại', DT: null });
    return res.status(200).json({ EC: 0, EM: 'Cập nhật sản phẩm thành công', DT: product });
  } catch (error) {
    return res.status(500).json({ EC: -1, EM: error.message, DT: null });
  }
};

const adminDeleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndDelete(id);
    if (!product) return res.status(404).json({ EC: -1, EM: 'Sản phẩm không tồn tại', DT: null });
    return res.status(200).json({ EC: 0, EM: 'Đã xóa sản phẩm thành công', DT: null });
  } catch (error) {
    return res.status(500).json({ EC: -1, EM: error.message, DT: null });
  }
};

// ─── ORDER ADMIN ────────────────────────────────────────────────────────────

const adminGetAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 15;
    const skip = (page - 1) * limit;
    const status = req.query.status ? parseInt(req.query.status) : null;
    const query = status ? { status } : {};
    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    return res.status(200).json({ EC: 0, EM: 'Success', DT: { orders, total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    return res.status(500).json({ EC: -1, EM: error.message, DT: null });
  }
};

const adminUpdateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status || ![1,2,3,4,5,6].includes(Number(status))) {
      return res.status(400).json({ EC: -1, EM: 'Trạng thái đơn hàng không hợp lệ', DT: null });
    }
    const result = await updateOrderStatusService(id, Number(status));
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ EC: -1, EM: error.message, DT: null });
  }
};

// ─── COUPON ADMIN ────────────────────────────────────────────────────────────

const adminGetAllCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().populate('userId', 'name email').sort({ createdAt: -1 });
    return res.status(200).json({ EC: 0, EM: 'Success', DT: coupons });
  } catch (error) {
    return res.status(500).json({ EC: -1, EM: error.message, DT: null });
  }
};

const adminCreateCoupon = async (req, res) => {
  try {
    const { code, type, value, minOrderAmount, maxDiscount, usageLimit, expiryDate, scope, userIds } = req.body;
    if (!code || !type || !value || !expiryDate) {
      return res.status(400).json({ EC: -1, EM: 'Thiếu thông tin bắt buộc (code, type, value, expiryDate)', DT: null });
    }
    // scope: 'all' | 'specific'
    if (scope === 'specific' && userIds && userIds.length > 0) {
      // Create one coupon per specific user
      const created = [];
      for (const uid of userIds) {
        const suffix = Math.random().toString(36).substring(2,5).toUpperCase();
        const coupon = await Coupon.create({
          code: `${code}-${suffix}`,
          type, value,
          minOrderAmount: minOrderAmount || 0,
          maxDiscount: maxDiscount || null,
          usageLimit: usageLimit || 1,
          expiryDate,
          userId: uid,
          isActive: true,
          isSystemGenerated: false
        });
        created.push(coupon);
      }
      return res.status(201).json({ EC: 0, EM: `Đã tạo ${created.length} mã riêng cho từng người dùng`, DT: created });
    } else {
      // Public coupon
      const coupon = await Coupon.create({
        code: code.toUpperCase(),
        type, value,
        minOrderAmount: minOrderAmount || 0,
        maxDiscount: maxDiscount || null,
        usageLimit: usageLimit || 100,
        expiryDate,
        userId: null,
        isActive: true,
        isSystemGenerated: false
      });
      return res.status(201).json({ EC: 0, EM: 'Đã tạo mã khuyến mãi cho tất cả người dùng', DT: coupon });
    }
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ EC: -1, EM: 'Mã khuyến mãi đã tồn tại', DT: null });
    return res.status(500).json({ EC: -1, EM: error.message, DT: null });
  }
};

const adminToggleCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    const coupon = await Coupon.findById(id);
    if (!coupon) return res.status(404).json({ EC: -1, EM: 'Mã không tồn tại', DT: null });
    coupon.isActive = !coupon.isActive;
    await coupon.save();
    return res.status(200).json({ EC: 0, EM: `Mã đã ${coupon.isActive ? 'bật' : 'tắt'}`, DT: coupon });
  } catch (error) {
    return res.status(500).json({ EC: -1, EM: error.message, DT: null });
  }
};

const adminGetAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.status(200).json({ EC: 0, EM: 'Success', DT: users });
  } catch (error) {
    return res.status(500).json({ EC: -1, EM: error.message, DT: null });
  }
};

module.exports = {
  adminGetAllProducts, adminCreateProduct, adminUpdateProduct, adminDeleteProduct,
  adminGetAllOrders, adminUpdateOrderStatus,
  adminGetAllCoupons, adminCreateCoupon, adminToggleCoupon,
  adminGetAllUsers
};
