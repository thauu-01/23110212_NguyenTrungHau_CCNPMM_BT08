const Product = require('../models/product');
const Order = require('../models/order');
const User = require('../models/user');
const Coupon = require('../models/coupon');
const { updateOrderStatusService, adminApproveCancelService, adminRejectCancelService } = require('../services/orderService');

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
    
    // Emit real-time stock update
    try {
      const io = req.app.get('io');
      if (io) {
        io.emit('product-stock-updated', {
          productId: product._id,
          stock: product.stock
        });
      }
    } catch (e) {
      console.error(e);
    }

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
    if (!status || ![1,2,3,4,5,6,7,8].includes(Number(status))) {
      return res.status(400).json({ EC: -1, EM: 'Trạng thái đơn hàng không hợp lệ', DT: null });
    }
    const result = await updateOrderStatusService(id, Number(status));
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ EC: -1, EM: error.message, DT: null });
  }
};

const adminApproveCancel = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await adminApproveCancelService(id);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ EC: -1, EM: error.message, DT: null });
  }
};

const adminRejectCancel = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectReason } = req.body;
    const result = await adminRejectCancelService(id, rejectReason);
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

// ─── ANALYTICS ADMIN ─────────────────────────────────────────────────────────

/**
 * GET /admin/analytics/revenue
 * Query: period=day|week|month|year, startDate, endDate
 * Returns: revenue over time grouped by period, order counts by status
 */
const adminGetRevenueStats = async (req, res) => {
  try {
    const { period = 'day', startDate, endDate } = req.query;

    const now = new Date();
    let start, end;

    if (startDate && endDate) {
      start = new Date(startDate);
      end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
    } else {
      end = new Date(now);
      end.setHours(23, 59, 59, 999);
      if (period === 'day') {
        start = new Date(now);
        start.setDate(start.getDate() - 29);
        start.setHours(0, 0, 0, 0);
      } else if (period === 'week') {
        start = new Date(now);
        start.setDate(start.getDate() - 83);
        start.setHours(0, 0, 0, 0);
      } else if (period === 'month') {
        start = new Date(now);
        start.setMonth(start.getMonth() - 11);
        start.setDate(1);
        start.setHours(0, 0, 0, 0);
      } else {
        start = new Date(now);
        start.setFullYear(start.getFullYear() - 4);
        start.setMonth(0, 1);
        start.setHours(0, 0, 0, 0);
      }
    }

    let groupId;
    if (period === 'day') {
      groupId = { year: { $year: '$createdAt' }, month: { $month: '$createdAt' }, day: { $dayOfMonth: '$createdAt' } };
    } else if (period === 'week') {
      groupId = { year: { $year: '$createdAt' }, week: { $isoWeek: '$createdAt' } };
    } else if (period === 'month') {
      groupId = { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } };
    } else {
      groupId = { year: { $year: '$createdAt' } };
    }

    const revenueByPeriod = await Order.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end }, status: { $nin: [6] } } },
      { $group: {
        _id: groupId,
        revenue: { $sum: '$totalAmount' },
        orderCount: { $sum: 1 },
        avgOrderValue: { $avg: '$totalAmount' }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1, '_id.week': 1 } }
    ]);

    const ordersByStatus = await Order.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      { $group: { _id: '$status', count: { $sum: 1 }, totalAmount: { $sum: '$totalAmount' } } },
      { $sort: { _id: 1 } }
    ]);

    const totalRevenue = await Order.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end }, status: { $nin: [6] } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } }
    ]);

    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    const todayEnd   = new Date(); todayEnd.setHours(23, 59, 59, 999);
    const todayRevenue = await Order.aggregate([
      { $match: { createdAt: { $gte: todayStart, $lte: todayEnd }, status: { $nin: [6] } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } }
    ]);

    const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
    const monthRevenue = await Order.aggregate([
      { $match: { createdAt: { $gte: monthStart, $lte: todayEnd }, status: { $nin: [6] } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } }
    ]);

    return res.status(200).json({
      EC: 0, EM: 'Success',
      DT: {
        period, start, end,
        revenueByPeriod,
        ordersByStatus,
        summary: {
          totalRevenue:   totalRevenue[0]?.total  || 0,
          totalOrders:    totalRevenue[0]?.count  || 0,
          todayRevenue:   todayRevenue[0]?.total  || 0,
          todayOrders:    todayRevenue[0]?.count  || 0,
          monthRevenue:   monthRevenue[0]?.total  || 0,
          monthOrders:    monthRevenue[0]?.count  || 0,
        }
      }
    });
  } catch (error) {
    return res.status(500).json({ EC: -1, EM: error.message, DT: null });
  }
};

/**
 * GET /admin/analytics/cashflow
 * Query: startDate, endDate
 * Returns: pending (delivering), received (delivered → tiền vào ví), cancelled
 */
const adminGetCashflow = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const now = new Date();
    const start = startDate ? new Date(startDate)
                            : (() => { const d = new Date(now); d.setDate(d.getDate() - 29); d.setHours(0,0,0,0); return d; })();
    const end = endDate
      ? (() => { const d = new Date(endDate); d.setHours(23,59,59,999); return d; })()
      : (() => { const d = new Date(now); d.setHours(23,59,59,999); return d; })();

    const cashflow = await Order.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } }
    ]);

    const delivering = cashflow.find(c => c._id === 4) || { count: 0, amount: 0 };
    const delivered  = cashflow.find(c => c._id === 5) || { count: 0, amount: 0 };
    const cancelled  = cashflow.find(c => c._id === 6) || { count: 0, amount: 0 };
    const processing = cashflow.filter(c => [1,2,3].includes(c._id))
      .reduce((acc, c) => ({ count: acc.count + c.count, amount: acc.amount + c.amount }), { count: 0, amount: 0 });

    const dailyCashflow = await Order.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end }, status: { $in: [4, 5, 6] } } },
      { $group: {
        _id: {
          year:   { $year: '$createdAt' },
          month:  { $month: '$createdAt' },
          day:    { $dayOfMonth: '$createdAt' },
          status: '$status'
        },
        amount: { $sum: '$totalAmount' },
        count:  { $sum: 1 }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    const deliveredOrders = await Order.find({ createdAt: { $gte: start, $lte: end }, status: 5 })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(50);

    const deliveringOrders = await Order.find({ createdAt: { $gte: start, $lte: end }, status: 4 })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({
      EC: 0, EM: 'Success',
      DT: {
        start, end,
        summary: {
          processing: { count: processing.count, amount: processing.amount },
          delivering: { count: delivering.count, amount: delivering.amount },
          received:   { count: delivered.count,  amount: delivered.amount  },
          cancelled:  { count: cancelled.count,  amount: cancelled.amount  },
          totalReceivable: delivering.amount + processing.amount,
        },
        dailyCashflow,
        deliveredOrders,
        deliveringOrders,
      }
    });
  } catch (error) {
    return res.status(500).json({ EC: -1, EM: error.message, DT: null });
  }
};

/**
 * GET /admin/analytics/customers
 * Query: period=day|month|year, startDate, endDate
 */
const adminGetNewCustomers = async (req, res) => {
  try {
    const { period = 'month', startDate, endDate } = req.query;
    const now = new Date();
    let start, end;

    if (startDate && endDate) {
      start = new Date(startDate);
      end   = new Date(endDate); end.setHours(23, 59, 59, 999);
    } else {
      end = new Date(now); end.setHours(23, 59, 59, 999);
      if (period === 'day') {
        start = new Date(now); start.setDate(start.getDate() - 29); start.setHours(0,0,0,0);
      } else if (period === 'month') {
        start = new Date(now); start.setMonth(start.getMonth() - 11); start.setDate(1); start.setHours(0,0,0,0);
      } else {
        start = new Date(now); start.setFullYear(start.getFullYear() - 4); start.setMonth(0,1); start.setHours(0,0,0,0);
      }
    }

    let groupId;
    if (period === 'day') {
      groupId = { year: { $year: '$createdAt' }, month: { $month: '$createdAt' }, day: { $dayOfMonth: '$createdAt' } };
    } else if (period === 'month') {
      groupId = { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } };
    } else {
      groupId = { year: { $year: '$createdAt' } };
    }

    const customersByPeriod = await User.aggregate([
      { $match: { createdAt: { $gte: start, $lte: end } } },
      { $group: { _id: groupId, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    const totalCustomers = await User.countDocuments();
    const newInRange     = await User.countDocuments({ createdAt: { $gte: start, $lte: end } });
    const todayStart     = new Date(); todayStart.setHours(0, 0, 0, 0);
    const newToday       = await User.countDocuments({ createdAt: { $gte: todayStart } });
    const monthStart     = new Date(); monthStart.setDate(1); monthStart.setHours(0,0,0,0);
    const newMonth       = await User.countDocuments({ createdAt: { $gte: monthStart } });

    return res.status(200).json({
      EC: 0, EM: 'Success',
      DT: { period, start, end, customersByPeriod, summary: { totalCustomers, newInRange, newToday, newMonth } }
    });
  } catch (error) {
    return res.status(500).json({ EC: -1, EM: error.message, DT: null });
  }
};

/**
 * GET /admin/analytics/top-products
 * Query: limit=10, startDate, endDate
 */
const adminGetTopProducts = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const limit = parseInt(req.query.limit) || 10;

    let matchStage = { status: { $nin: [6] } };
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end   = new Date(endDate); end.setHours(23,59,59,999);
      matchStage.createdAt = { $gte: start, $lte: end };
    }

    const topByQuantity = await Order.aggregate([
      { $match: matchStage },
      { $unwind: '$items' },
      { $group: {
        _id: '$items.productId',
        name:         { $first: '$items.name' },
        image:        { $first: '$items.image' },
        totalSold:    { $sum: '$items.quantity' },
        totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        orderCount:   { $sum: 1 },
        avgPrice:     { $avg: '$items.price' }
      }},
      { $sort: { totalSold: -1 } },
      { $limit: limit }
    ]);

    const enriched = await Promise.all(topByQuantity.map(async (p) => {
      const prod = await Product.findById(p._id)
        .select('name images price salePrice category brand rating reviewCount stock sold').lean();
      return { ...p, product: prod };
    }));

    return res.status(200).json({
      EC: 0, EM: 'Success',
      DT: { topProducts: enriched, total: enriched.length }
    });
  } catch (error) {
    return res.status(500).json({ EC: -1, EM: error.message, DT: null });
  }
};

module.exports = {
  adminGetAllProducts, adminCreateProduct, adminUpdateProduct, adminDeleteProduct,
  adminGetAllOrders, adminUpdateOrderStatus, adminApproveCancel, adminRejectCancel,
  adminGetAllCoupons, adminCreateCoupon, adminToggleCoupon,
  adminGetAllUsers,
  adminGetRevenueStats, adminGetCashflow, adminGetNewCustomers, adminGetTopProducts,
};
