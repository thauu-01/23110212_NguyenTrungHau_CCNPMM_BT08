const Order = require('../models/order');
const Cart = require('../models/cart');
const createOrderService = async (userId, shippingAddress) => {
  try {
    const cart = await Cart.findOne({ userId });
    if (!cart || cart.items.length === 0) {
      return { EC: -1, DT: null, EM: "Cart is empty" };
    }
    const totalAmount = cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    const newOrder = await Order.create({
      userId,
      items: cart.items,
      totalAmount,
      shippingAddress,
      paymentMethod: 'COD',
      status: 1
    });
    // Clear the cart after placing order
    cart.items = [];
    await cart.save();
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
    const timeDiff = (now - order.createdAt) / (1000 * 60); // minutes
    if (timeDiff <= 30) {
      if (order.status < 3) {
        order.status = 6;
      } else if (order.status === 3) {
        order.cancellationRequested = true;
        // Keep status as 3 for now, shop owner needs to approve
      }
      await order.save();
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
    order.status = status;
    await order.save();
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