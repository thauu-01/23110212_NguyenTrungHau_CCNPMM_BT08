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

const cancelOrderService = async (userId, orderId) => {
  try {
    const order = await Order.findOne({ _id: orderId, userId });
    if (!order) return { EC: -1, DT: null, EM: "Order not found" };
    if (order.status >= 4 || order.status === 6) {
      return { EC: -1, DT: null, EM: "Order cannot be cancelled at this stage" };
    }
    const now = new Date();
    const timeDiff = (now - order.createdAt) / (1000 * 60);
    if (timeDiff <= 30) {
      if (order.status < 3) {
        order.status = 6;
        // Refund points if used
        if (order.pointsUsed > 0) {
          await User.findByIdAndUpdate(userId, { $inc: { loyaltyPoints: order.pointsUsed } });
        }
      } else if (order.status === 3) {
        order.cancellationRequested = true;
      }
      await order.save();

      // Create notification
      await Notification.create({
        userId,
        title: order.status === 6 ? "Đơn hàng đã hủy" : "Yêu cầu hủy đơn hàng",
        message: order.status === 6 
          ? `Đơn hàng #${order._id.toString().substring(order._id.toString().length - 8).toUpperCase()} đã được hủy thành công.`
          : `Yêu cầu hủy đơn hàng #${order._id.toString().substring(order._id.toString().length - 8).toUpperCase()} đang được chuẩn bị xử lý.`,
        orderId: order._id
      });

      return { EC: 0, DT: order, EM: "Order cancellation processed" };
    } else {
      return { EC: -1, DT: null, EM: "Cancellation time window (30 mins) has expired" };
    }
  } catch (error) {
    console.log(error);
    return { EC: -1, DT: null, EM: "Error cancelling order" };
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
      6: "Đã hủy"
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
  updateOrderStatusService
};