const Order = require('../models/order');
const Cart = require('../models/cart');
const Product = require('../models/product');
const User = require('../models/user');
const Notification = require('../models/notification');
const { applyCouponService, useCouponService, calculatePointsDiscount } = require('./couponService');

const createOrderService = async (userId, shippingAddress, couponCode = null, usePoints = 0, productIds = null) => {
  try {
    const cart = await Cart.findOne({ userId });
    if (!cart || cart.items.length === 0) {
      return { EC: -1, DT: null, EM: "Cart is empty" };
    }

    let itemsToOrder = cart.items;
    if (productIds && Array.isArray(productIds) && productIds.length > 0) {
      itemsToOrder = cart.items.filter(item => productIds.includes(String(item.productId)));
      if (itemsToOrder.length === 0) {
        return { EC: -1, DT: null, EM: "Không tìm thấy sản phẩm nào được chọn trong giỏ" };
      }
    }

    let totalAmount = itemsToOrder.reduce((total, item) => total + (item.price * item.quantity), 0);
    let discountAmount = 0;
    let couponId = null;
    let pointsUsed = 0;

    // Apply coupon
    if (couponCode) {
      const couponResult = await applyCouponService(couponCode, userId, totalAmount);
      if (couponResult.EC === 0) {
        discountAmount += couponResult.DT.discountAmount;
        couponId = couponResult.DT.couponId;
      } else {
        return { EC: -1, DT: null, EM: couponResult.EM };
      }
    }

    // Apply loyalty points (100 pts = $1)
    if (usePoints > 0) {
      const user = await User.findById(userId);
      if (!user) return { EC: -1, DT: null, EM: "User not found" };
      const availablePoints = user.loyaltyPoints;
      pointsUsed = Math.min(usePoints, availablePoints);
      const pointsDiscount = calculatePointsDiscount(pointsUsed);
      discountAmount += pointsDiscount;
    }

    const finalAmount = Math.max(0, totalAmount - discountAmount);

    const newOrder = await Order.create({
      userId,
      items: itemsToOrder,
      totalAmount: Math.round(finalAmount * 100) / 100,
      originalAmount: Math.round(totalAmount * 100) / 100,
      discountAmount: Math.round(discountAmount * 100) / 100,
      couponCode: couponCode || null,
      pointsUsed,
      shippingAddress,
      paymentMethod: 'COD',
      status: 1
    });

    // Mark coupon as used
    if (couponId) {
      await useCouponService(couponId);
    }

    // Deduct loyalty points
    if (pointsUsed > 0) {
      await User.findByIdAndUpdate(userId, { $inc: { loyaltyPoints: -pointsUsed } });
    }

    // Remove only ordered items from the cart
    if (productIds && Array.isArray(productIds) && productIds.length > 0) {
      cart.items = cart.items.filter(item => !productIds.includes(String(item.productId)));
    } else {
      cart.items = [];
    }
    await cart.save();

    // Create notification
    await Notification.create({
      userId,
      title: "Đặt hàng thành công",
      message: `Đơn hàng #${newOrder._id.toString().substring(newOrder._id.toString().length - 8).toUpperCase()} trị giá $${newOrder.totalAmount.toFixed(2)} đã được đặt thành công.`,
      orderId: newOrder._id
    });

    // Create notification for admin
    try {
      const { createAdminNotificationService } = require('./adminNotificationService');
      const User = require('../models/user');
      const user = await User.findById(userId);
      const userName = user?.name || 'Khách hàng';
      await createAdminNotificationService(
        'order',
        'Đơn hàng mới',
        `${userName} đã đặt đơn hàng mới #${newOrder._id.toString().substring(newOrder._id.toString().length - 8).toUpperCase()} trị giá $${newOrder.totalAmount.toFixed(2)}`,
        newOrder._id
      );
    } catch (err) {
      console.error("Failed to trigger admin notification for new order:", err);
    }

    return { EC: 0, DT: newOrder, EM: "Order placed successfully" };
  } catch (error) {
    console.log(error);
    return { EC: -1, DT: null, EM: "Error creating order" };
  }
};

const getOrderHistoryService = async (userId) => {
  try {
    const orders = await Order.find({ userId }).sort({ createdAt: -1 });
    return { EC: 0, DT: orders, EM: "Success" };
  } catch (error) {
    console.log(error);
    return { EC: -1, DT: null, EM: "Error fetching order history" };
  }
};

const getOrderByIdService = async (userId, orderId) => {
  try {
    const order = await Order.findOne({ _id: orderId, userId });
    if (!order) return { EC: -1, DT: null, EM: "Order not found" };
    return { EC: 0, DT: order, EM: "Success" };
  } catch (error) {
    console.log(error);
    return { EC: -1, DT: null, EM: "Error fetching order" };
  }
};

const cancelOrderService = async (userId, orderId, reason) => {
  try {
    const order = await Order.findOne({ _id: orderId, userId });
    if (!order) return { EC: -1, DT: null, EM: "Không tìm thấy đơn hàng" };
    if (order.status === 5) return { EC: -1, DT: null, EM: "Đơn hàng đã giao thành công, không thể hủy" };
    if (order.status === 6) return { EC: -1, DT: null, EM: "Đơn hàng đã được hủy trước đó" };
    if (order.status === 7) return { EC: -1, DT: null, EM: "Yêu cầu hủy đang chờ phê duyệt" };

    order.status = 7;
    order.cancellationRequested = true;
    order.cancellationReason = reason || "Không có lý do chi tiết";
    await order.save();

    // Create Notification for user
    await Notification.create({
      userId,
      title: "Đang yêu cầu hủy đơn hàng",
      message: `Yêu cầu hủy đơn hàng #${order._id.toString().substring(order._id.toString().length - 8).toUpperCase()} đang chờ phê duyệt.`,
      orderId: order._id
    });

    // Create Notification for admin
    try {
      const { createAdminNotificationService } = require('./adminNotificationService');
      const User = require('../models/user');
      const user = await User.findById(userId);
      const userName = user?.name || 'Khách hàng';
      await createAdminNotificationService(
        'cancellation',
        'Yêu cầu hủy đơn hàng',
        `${userName} yêu cầu hủy đơn hàng #${order._id.toString().substring(order._id.toString().length - 8).toUpperCase()}. Lý do: "${order.cancellationReason}"`,
        order._id
      );
    } catch (err) {
      console.error("Failed to trigger admin notification for cancellation request:", err);
    }

    return { EC: 0, DT: order, EM: "Yêu cầu hủy đơn hàng đã được gửi thành công" };
  } catch (error) {
    console.log(error);
    return { EC: -1, DT: null, EM: "Error cancelling order" };
  }
};

const adminApproveCancelService = async (orderId) => {
  try {
    const order = await Order.findById(orderId);
    if (!order) return { EC: -1, DT: null, EM: "Không tìm thấy đơn hàng" };
    if (order.status !== 7) return { EC: -1, DT: null, EM: "Đơn hàng không ở trạng thái yêu cầu hủy" };

    order.status = 6; // Đã hủy
    order.cancellationRequested = false;

    // Refund points if used
    if (order.pointsUsed > 0) {
      const User = require('../models/user');
      await User.findByIdAndUpdate(order.userId, { $inc: { loyaltyPoints: order.pointsUsed } });
    }
    await order.save();

    // Create Notification for user
    await Notification.create({
      userId: order.userId,
      title: "Đơn hàng đã được hủy",
      message: `Yêu cầu hủy đơn hàng #${order._id.toString().substring(order._id.toString().length - 8).toUpperCase()} đã được phê duyệt thành công.`,
      orderId: order._id
    });

    return { EC: 0, DT: order, EM: "Phê duyệt hủy đơn hàng thành công" };
  } catch (error) {
    console.log(error);
    return { EC: -1, DT: null, EM: "Lỗi duyệt hủy đơn hàng" };
  }
};

const adminRejectCancelService = async (orderId, rejectReason) => {
  try {
    const order = await Order.findById(orderId);
    if (!order) return { EC: -1, DT: null, EM: "Không tìm thấy đơn hàng" };
    if (order.status !== 7) return { EC: -1, DT: null, EM: "Đơn hàng không ở trạng thái yêu cầu hủy" };

    order.status = 8; // Từ chối hủy
    order.cancellationRequested = false;
    order.cancellationRejectReason = rejectReason || "Không có lý do chi tiết";
    await order.save();

    // Create Notification for user
    await Notification.create({
      userId: order.userId,
      title: "Yêu cầu hủy đơn hàng bị từ chối",
      message: `Yêu cầu hủy đơn hàng #${order._id.toString().substring(order._id.toString().length - 8).toUpperCase()} bị từ chối. Lý do: "${order.cancellationRejectReason}"`,
      orderId: order._id
    });

    return { EC: 0, DT: order, EM: "Từ chối hủy đơn hàng thành công" };
  } catch (error) {
    console.log(error);
    return { EC: -1, DT: null, EM: "Lỗi từ chối hủy đơn hàng" };
  }
};

const updateOrderStatusService = async (orderId, status) => {
  try {
    const order = await Order.findById(orderId);
    if (!order) return { EC: -1, DT: null, EM: "Order not found" };

    const prevStatus = order.status;
    order.status = status;
    await order.save();

    // When order delivered (status → 5): update product stats & give reward points
    if (status === 5 && prevStatus !== 5) {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { sold: item.quantity, buyerCount: 1 }
        });
      }
      // Give loyalty points: 1 point per $1 spent
      const earnedPoints = Math.floor(order.totalAmount);
      if (earnedPoints > 0) {
        await User.findByIdAndUpdate(order.userId, { $inc: { loyaltyPoints: earnedPoints } });
      }
    }

    // Create notification for status update
    const statusNames = {
      1: "Đơn mới",
      2: "Đã xác nhận",
      3: "Đang chuẩn bị",
      4: "Đang giao",
      5: "Đã giao",
      6: "Đã hủy",
      7: "Yêu cầu hủy",
      8: "Từ chối hủy"
    };
    const statusName = statusNames[status] || "Cập nhật";
    await Notification.create({
      userId: order.userId,
      title: `Cập nhật trạng thái đơn hàng: ${statusName}`,
      message: `Đơn hàng #${order._id.toString().substring(order._id.toString().length - 8).toUpperCase()} của bạn đã chuyển sang trạng thái: ${statusName}.`,
      orderId: order._id
    });

    return { EC: 0, DT: order, EM: "Order status updated" };
  } catch (error) {
    console.log(error);
    return { EC: -1, DT: null, EM: "Error updating status" };
  }
};

module.exports = {
  createOrderService,
  getOrderHistoryService,
  getOrderByIdService,
  cancelOrderService,
  updateOrderStatusService,
  adminApproveCancelService,
  adminRejectCancelService
};